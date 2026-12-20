import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { listDocumentsForUser } from '@/lib/documents';
import { jsonError, parseJsonBody } from '@/lib/http';
import { prisma } from '@/lib/prisma';
import { sanitizeDocumentHtml } from '@/lib/sanitize';
import { createDocumentSchema } from '@/lib/schemas';
import { DEFAULT_DOCUMENT_TITLE } from '@/lib/utils';

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return jsonError('Please sign in to continue.', 401);
    }

    const result = await listDocumentsForUser(user.id);
    return NextResponse.json(result);
  } catch (error) {
    console.error('GET /api/documents error:', error);
    return jsonError('Could not load documents. Please try again.', 500);
  }
}

export async function POST(request: Request) {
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

    const parsed = createDocumentSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(parsed.error.issues[0]?.message ?? 'Invalid document data.', 400);
    }

    const sanitizedContent =
      parsed.data.content !== undefined ? sanitizeDocumentHtml(parsed.data.content) : '';

    const doc = await prisma.document.create({
      data: {
        title: parsed.data.title ?? DEFAULT_DOCUMENT_TITLE,
        content: sanitizedContent,
        ownerId: user.id,
      },
      select: {
        id: true,
        title: true,
        content: true,
        ownerId: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return NextResponse.json(
      {
        id: doc.id,
        title: doc.title,
        content: doc.content,
        ownerId: doc.ownerId,
        createdAt: doc.createdAt.toISOString(),
        updatedAt: doc.updatedAt.toISOString(),
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('POST /api/documents error:', error);
    return jsonError('Could not create a new document. Please try again.', 500);
  }
}
