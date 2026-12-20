import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { prisma } from './prisma';
import type { User } from './types';

export const SESSION_COOKIE_NAME = 'userId';

export async function getCurrentUser(): Promise<User | null> {
  const cookieStore = await cookies();
  const userId = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (!userId) {
    return null;
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      email: true,
      name: true,
    },
  });

  return user ?? null;
}

export async function requireUser(): Promise<User> {
  const user = await getCurrentUser();
  if (!user) {
    redirect('/login');
  }
  return user;
}

export async function listUsers(): Promise<User[]> {
  return prisma.user.findMany({
    orderBy: { createdAt: 'asc' },
    select: {
      id: true,
      email: true,
      name: true,
    },
  });
}

export function buildSessionCookieOptions(request?: Request) {
  const isHttps =
    process.env.VERCEL === '1' ||
    request?.headers.get('x-forwarded-proto') === 'https' ||
    request?.url.startsWith('https://') === true;

  return {
    httpOnly: true,
    sameSite: 'lax' as const,
    path: '/',
    secure: isHttps,
    maxAge: 60 * 60 * 24 * 30,
  };
}
