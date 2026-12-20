import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { jsonError, parseJsonBody } from '@/lib/http';
import { prisma } from '@/lib/prisma';
import { updateShareSchema } from '@/lib/schemas';
import { requireOwner, SHARE_INCLUDE, toShareDto } from '@/lib/shares';

interface RouteContext {
  params: Promise<{ id: string; userId: string }>;
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const user = await getCurrentUser();
    if (!user) return jsonError('Please sign in to continue.', 401);

    const { id, userId } = await context.params;
    const guard = await requireOwner(user.id, id);
    if (!guard.ok) return guard.response;

    let body: unknown;
    try {
      body = await parseJsonBody(request);
    } catch {
      return jsonError('Invalid JSON request body.', 400);
    }

    const parsed = updateShareSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(parsed.error.issues[0]?.message ?? 'Invalid share update.', 400);
    }

    const existing = await prisma.documentShare.findUnique({
      where: { documentId_userId: { documentId: id, userId } },
      select: { id: true },
    });
    if (!existing) return jsonError('That person does not have access to this document.', 404);

    const share = await prisma.documentShare.update({
      where: { documentId_userId: { documentId: id, userId } },
      data: { role: parsed.data.role },
      include: SHARE_INCLUDE,
    });
    return NextResponse.json({ share: toShareDto(share) });
  } catch (error) {
    console.error('PATCH /api/documents/[id]/shares/[userId] error:', error);
    return jsonError('Could not update access. Please try again.', 500);
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const user = await getCurrentUser();
    if (!user) return jsonError('Please sign in to continue.', 401);

    const { id, userId } = await context.params;
    const guard = await requireOwner(user.id, id);
    if (!guard.ok) return guard.response;

    const removed = await prisma.documentShare.deleteMany({
      where: { documentId: id, userId },
    });
    if (removed.count === 0) {
      return jsonError('That person does not have access to this document.', 404);
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('DELETE /api/documents/[id]/shares/[userId] error:', error);
    return jsonError('Could not remove access. Please try again.', 500);
  }
}
