import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { jsonError, parseJsonBody } from '@/lib/http';
import { prisma } from '@/lib/prisma';
import { createShareSchema } from '@/lib/schemas';
import { requireOwner, SHARE_INCLUDE, toShareDto } from '@/lib/shares';

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
  try {
    const user = await getCurrentUser();
    if (!user) return jsonError('Please sign in to continue.', 401);

    const { id } = await context.params;
    const guard = await requireOwner(user.id, id);
    if (!guard.ok) return guard.response;

    const shares = await prisma.documentShare.findMany({
      where: { documentId: id },
      orderBy: { createdAt: 'asc' },
      include: SHARE_INCLUDE,
    });
    return NextResponse.json({ shares: shares.map(toShareDto) });
  } catch (error) {
    console.error('GET /api/documents/[id]/shares error:', error);
    return jsonError('Could not load sharing settings. Please try again.', 500);
  }
}

export async function POST(request: Request, context: RouteContext) {
  try {
    const user = await getCurrentUser();
    if (!user) return jsonError('Please sign in to continue.', 401);

    const { id } = await context.params;
    const guard = await requireOwner(user.id, id);
    if (!guard.ok) return guard.response;

    let body: unknown;
    try {
      body = await parseJsonBody(request);
    } catch {
      return jsonError('Invalid JSON request body.', 400);
    }

    const parsed = createShareSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(parsed.error.issues[0]?.message ?? 'Invalid share request.', 400);
    }

    const target = await prisma.user.findFirst({
      where: { email: { equals: parsed.data.email, mode: 'insensitive' } },
      select: { id: true },
    });
    if (!target) return jsonError('No user with that email', 404);
    if (target.id === user.id) {
      return jsonError("You already own this document, so you can't share it with yourself.", 400);
    }

    const share = await prisma.documentShare.upsert({
      where: { documentId_userId: { documentId: id, userId: target.id } },
      create: { documentId: id, userId: target.id, role: parsed.data.role },
      update: { role: parsed.data.role },
      include: SHARE_INCLUDE,
    });
    return NextResponse.json({ share: toShareDto(share) });
  } catch (error) {
    console.error('POST /api/documents/[id]/shares error:', error);
    return jsonError('Could not share this document. Please try again.', 500);
  }
}
