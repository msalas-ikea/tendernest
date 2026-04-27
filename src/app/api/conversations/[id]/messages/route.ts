import { MessageKind, MessageRole } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";

import { generateClarifyingQuestions, generateGuidance } from "@/lib/llmClient";
import { prisma } from "@/lib/prisma";
import {
  buildSensitiveTopicResponse,
  isSensitiveTopic,
  needsClarifyingQuestions,
} from "@/lib/safety";
import { getSessionFromRequest } from "@/lib/session";
import { deriveConversationTitle, extractTopicTags } from "@/lib/topics";

function parseTraits(input: string | null) {
  return (input ?? "")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const session = await getSessionFromRequest(request);
  const { id } = await context.params;
  const body = (await request.json()) as { text?: string; childId?: string | null };
  const text = body.text?.trim();

  if (!text) {
    return NextResponse.json({ error: "Message text is required" }, { status: 400 });
  }

  const conversation = await prisma.conversation.findFirst({
    where: { id, sessionId: session.id },
    include: {
      messages: { orderBy: { createdAt: "asc" } },
      child: true,
      tags: true,
    },
  });

  if (!conversation) {
    return NextResponse.json({ error: "Conversation not found" }, { status: 404 });
  }

  const child = body.childId
    ? await prisma.child.findFirst({ where: { id: body.childId, sessionId: session.id } })
    : conversation.child;

  let assistantContent = "";
  let assistantKind = MessageKind.GUIDANCE;
  const hasGuidanceMessage = conversation.messages.some((message) => message.kind === MessageKind.GUIDANCE);
  const hasClarifyingMessage = conversation.messages.some((message) => message.kind === MessageKind.CLARIFYING);

  if (isSensitiveTopic(text)) {
    assistantContent = buildSensitiveTopicResponse();
    assistantKind = MessageKind.SAFE_REFERRAL;
  } else if (
    !hasGuidanceMessage &&
    !hasClarifyingMessage &&
    needsClarifyingQuestions(text, typeof child?.age === "number")
  ) {
    assistantContent = await generateClarifyingQuestions({
      message: text,
      child: child
        ? {
            name: child.name,
            age: child.age,
            personalityTraits: parseTraits(child.personalityTraits),
          }
        : null,
    });
    assistantKind = MessageKind.CLARIFYING;
  } else {
    assistantContent = await generateGuidance({
      message: text,
      child: child
        ? {
            name: child.name,
            age: child.age,
            personalityTraits: parseTraits(child.personalityTraits),
          }
        : null,
      history: conversation.messages.map((message) => ({
        role: message.role === MessageRole.USER ? "user" : "assistant",
        content: message.content,
      })),
    });
  }

  const title = conversation.title === "New conversation" ? deriveConversationTitle(text, child?.name) : conversation.title;
  const tags = extractTopicTags(`${text}\n${assistantContent}`);

  await prisma.$transaction(async (transaction) => {
    await transaction.message.create({
      data: {
        conversationId: conversation.id,
        role: MessageRole.USER,
        kind: MessageKind.USER_INPUT,
        content: text,
      },
    });

    await transaction.message.create({
      data: {
        conversationId: conversation.id,
        role: MessageRole.ASSISTANT,
        kind: assistantKind,
        content: assistantContent,
      },
    });

    await transaction.conversation.update({
      where: { id: conversation.id },
      data: {
        title,
        childId: child?.id ?? null,
      },
    });

    await transaction.topicTag.deleteMany({ where: { conversationId: conversation.id } });

    if (tags.length > 0) {
      await transaction.topicTag.createMany({
        data: tags.map((name) => ({
          conversationId: conversation.id,
          name,
        })),
      });
    }
  });

  const updated = await prisma.conversation.findUniqueOrThrow({
    where: { id: conversation.id },
    include: {
      messages: { orderBy: { createdAt: "asc" } },
      tags: true,
    },
  });

  return NextResponse.json({
    conversation: {
      id: updated.id,
      title: updated.title,
      childId: updated.childId,
      tags: updated.tags.map((tag) => tag.name),
      messages: updated.messages.map((message) => ({
        id: message.id,
        role: message.role,
        kind: message.kind,
        content: message.content,
        createdAt: message.createdAt.toISOString(),
      })),
    },
  });
}