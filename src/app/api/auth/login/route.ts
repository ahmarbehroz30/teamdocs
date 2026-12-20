import { NextResponse } from 'next/server';
import { buildSessionCookieOptions, SESSION_COOKIE_NAME } from '@/lib/auth';
import { jsonError, parseJsonBody } from '@/lib/http';
import { prisma } from '@/lib/prisma';
import { loginSchema } from '@/lib/schemas';

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await parseJsonBody(request);
  } catch {
    return jsonError('Invalid JSON request body.', 400);
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message ?? 'Invalid account selection.', 400);
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: parsed.data.userId },
      select: { id: true, name: true, email: true },
    });

    if (!user) {
      return jsonError('Selected account was not found.', 404);
    }

    const response = NextResponse.json({ user });
    response.cookies.set(SESSION_COOKIE_NAME, user.id, buildSessionCookieOptions(request));
    return response;
  } catch (error) {
    console.error('POST /api/auth/login error:', error);
    return jsonError('Could not sign in right now. Please try again.', 500);
  }
}
