import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { getSessionFromRequest } from "@/lib/session";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const session = await getSessionFromRequest(request);
  const { id } = await context.params;

  const conversation = await prisma.conversation.findFirst({
    where: {
      id,
      sessionId: session.id,
    },
    include: {
      messages: { orderBy: { createdAt: "asc" } },
      tags: true,
    },
  });

  if (!conversation) {
    return NextResponse.json({ error: "Conversation not found" }, { status: 404 });
  }

  return NextResponse.json({
    conversation: {
      id: conversation.id,
      title: conversation.title,
      childId: conversation.childId,
      tags: conversation.tags.map((tag) => tag.name),
      messages: conversation.messages.map((message) => ({
        id: message.id,
        role: message.role,
        kind: message.kind,
        content: message.content,
        createdAt: message.createdAt.toISOString(),
      })),
    },
  });
}