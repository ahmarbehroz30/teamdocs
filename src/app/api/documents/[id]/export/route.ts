import { getCurrentUser } from '@/lib/auth';
import { exportFileName, htmlToMarkdown } from '@/lib/export';
import { jsonError } from '@/lib/http';
import { canView, getAccess } from '@/lib/permissions';
import { prisma } from '@/lib/prisma';

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(request: Request, context: RouteContext) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return jsonError('Please sign in to continue.', 401);
    }

    const format = new URL(request.url).searchParams.get('format');
    if (format !== 'md') {
      return jsonError('Unsupported export format. Use format=md.', 400);
    }

    const { id } = await context.params;
    const doc = await prisma.document.findUnique({
      where: { id },
      select: { title: true, content: true },
    });
    if (!doc) {
      return jsonError('This document could not be found.', 404);
    }

    const access = await getAccess(user.id, id);
    if (!canView(access)) {
      return jsonError("You don't have access to this document.", 403);
    }

    const name = exportFileName(doc.title);
    const body = `# ${doc.title.trim() || name}\n\n${htmlToMarkdown(doc.content)}`;
    return new Response(body, {
      headers: {
        'Content-Type': 'text/markdown; charset=utf-8',
        'Content-Disposition': `attachment; filename="document.md"; filename*=UTF-8''${encodeURIComponent(name)}.md`,
        'Cache-Control': 'private, no-store',
      },
    });
  } catch (error) {
    console.error('GET /api/documents/[id]/export error:', error);
    return jsonError('Could not export this document. Please try again.', 500);
  }
}
