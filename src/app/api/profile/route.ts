import { NextRequest, NextResponse } from "next/server";

import { normalizeAvatar, normalizeTraits } from "@/lib/childProfiles";
import { getSessionFromRequest } from "@/lib/session";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const session = await getSessionFromRequest(request);

  return NextResponse.json({
    completedOnboarding: session.onboardingCompleted,
    children: session.children.map((child) => ({
      id: child.id,
      avatar: normalizeAvatar(child.avatar),
      name: child.name,
      age: child.age,
      personalityTraits: normalizeTraits(child.personalityTraits),
    })),
  });
}

export async function PUT(request: NextRequest) {
  const session = await getSessionFromRequest(request);
  const body = (await request.json()) as {
    completedOnboarding?: boolean;
    children?: Array<{
      avatar?: string;
      name?: string;
      age?: string;
      personalityTraits?: string[];
    }>;
  };

  const children = (body.children ?? []).filter(
    (child) => child.name?.trim() || child.age?.trim() || normalizeTraits(child.personalityTraits).length > 0,
  );

  await prisma.$transaction(async (transaction) => {
    await transaction.child.deleteMany({ where: { sessionId: session.id } });

    if (children.length > 0) {
      await transaction.child.createMany({
        data: children.map((child) => ({
          sessionId: session.id,
          avatar: normalizeAvatar(child.avatar),
          name: child.name?.trim() || null,
          age: child.age?.trim() ? Number.parseInt(child.age, 10) : null,
          personalityTraits: normalizeTraits(child.personalityTraits).join(", "),
        })),
      });
    }

    await transaction.session.update({
      where: { id: session.id },
      data: { onboardingCompleted: Boolean(body.completedOnboarding) },
    });
  });

  const updated = await prisma.session.findUniqueOrThrow({
    where: { id: session.id },
    include: { children: true },
  });

  return NextResponse.json({
    completedOnboarding: updated.onboardingCompleted,
    children: updated.children.map((child) => ({
      id: child.id,
      avatar: child.avatar,
      name: child.name,
      age: child.age,
      personalityTraits: normalizeTraits(child.personalityTraits),
    })),
  });
}