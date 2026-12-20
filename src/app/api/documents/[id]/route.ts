import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { getDocumentForUser } from '@/lib/documents';
import { jsonError, parseJsonBody } from '@/lib/http';
import { canDelete, canEdit, getAccess } from '@/lib/permissions';
import { prisma } from '@/lib/prisma';
import { sanitizeDocumentHtml } from '@/lib/sanitize';
import { updateDocumentSchema } from '@/lib/schemas';

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return jsonError('Please sign in to continue.', 401);
    }

    const { id } = await context.params;
    const result = await getDocumentForUser(user.id, id);

    if (result.status === 'not_found') {
      return jsonError('This document could not be found.', 404);
    }

    if (result.status === 'forbidden') {
      return jsonError(
        "You don't have access to this document. Ask the owner to share it with you.",
        403
      );
    }

    return NextResponse.json(result.data);
  } catch (error) {
    console.error('GET /api/documents/[id] error:', error);
    return jsonError('Could not load this document. Please try again.', 500);
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return jsonError('Please sign in to continue.', 401);
    }

    let body: unknown;
    try {
      body = await parseJsonBody(request);
    } catch {
      return jsonError('Invalid JSON request body.', 400);
    }

    const parsed = updateDocumentSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(parsed.error.issues[0]?.message ?? 'Invalid document update.', 400);
    }

    const { id } = await context.params;

    const existing = await prisma.document.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!existing) {
      return jsonError('This document could not be found.', 404);
    }

    const access = await getAccess(user.id, id);
    if (!canEdit(access)) {
      return jsonError("You don't have permission to edit this document.", 403);
    }

    const data: { title?: string; content?: string } = {};
    if (parsed.data.title !== undefined) {
      data.title = parsed.data.title;
    }
    if (parsed.data.content !== undefined) {
      data.content = sanitizeDocumentHtml(parsed.data.content);
    }

    const updated = await prisma.document.update({
      where: { id },
      data,
      select: {
        id: true,
        title: true,
        content: true,
        ownerId: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return NextResponse.json({
      id: updated.id,
      title: updated.title,
      content: updated.content,
      ownerId: updated.ownerId,
      createdAt: updated.createdAt.toISOString(),
      updatedAt: updated.updatedAt.toISOString(),
    });
  } catch (error) {
    console.error('PATCH /api/documents/[id] error:', error);
    return jsonError('Save failed. Please try again.', 500);
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return jsonError('Please sign in to continue.', 401);
    }

    const { id } = await context.params;

    const existing = await prisma.document.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!existing) {
      return jsonError('This document could not be found.', 404);
    }

    const access = await getAccess(user.id, id);
    if (!canDelete(access)) {
      return jsonError('Only the document owner can delete this document.', 403);
    }

    await prisma.document.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('DELETE /api/documents/[id] error:', error);
    return jsonError('Could not delete this document. Please try again.', 500);
  }
}
