import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { getSessionFromRequest } from "@/lib/session";

function toConversationListItem(conversation: {
  id: string;
  title: string;
  updatedAt: Date;
  tags: Array<{ name: string }>;
}) {
  return {
    id: conversation.id,
    title: conversation.title,
    updatedAt: conversation.updatedAt.toISOString(),
    tags: conversation.tags.map((tag) => tag.name),
  };
}

export async function GET(request: NextRequest) {
  const session = await getSessionFromRequest(request);
  const conversations = await prisma.conversation.findMany({
    where: { sessionId: session.id },
    include: { tags: true },
    orderBy: { updatedAt: "desc" },
  });

  return NextResponse.json({
    conversations: conversations.map(toConversationListItem),
  });
}

export async function POST(request: NextRequest) {
  const session = await getSessionFromRequest(request);
  const body = (await request.json().catch(() => ({}))) as { childId?: string | null };

  const conversation = await prisma.conversation.create({
    data: {
      sessionId: session.id,
      childId: body.childId || null,
      title: "New conversation",
    },
    include: { tags: true },
  });

  return NextResponse.json({ conversation: toConversationListItem(conversation) });
}