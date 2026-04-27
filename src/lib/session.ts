import { cookies } from "next/headers";
import type { NextRequest } from "next/server";

import { prisma } from "@/lib/prisma";

export const SESSION_COOKIE = "tendernest_session";

export function createSessionToken() {
  return crypto.randomUUID();
}

export async function ensureSessionByToken(sessionToken: string) {
  return prisma.session.upsert({
    where: { sessionToken },
    update: {},
    create: { sessionToken },
    include: { children: true },
  });
}

export async function getSessionFromRequest(request: NextRequest) {
  const sessionToken = request.cookies.get(SESSION_COOKIE)?.value;

  if (!sessionToken) {
    throw new Error("Missing session cookie");
  }

  return ensureSessionByToken(sessionToken);
}

export async function getSessionFromCookies() {
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get(SESSION_COOKIE)?.value;

  if (!sessionToken) {
    return null;
  }

  return ensureSessionByToken(sessionToken);
}