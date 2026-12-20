import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { NoAccessView } from '@/components/NoAccessView';
import { PrintTrigger } from '@/components/PrintTrigger';
import { getCurrentUser, requireUser } from '@/lib/auth';
import { exportFileName } from '@/lib/export';
import { canView, getAccess } from '@/lib/permissions';
import { prisma } from '@/lib/prisma';
import { sanitizeDocumentHtml } from '@/lib/sanitize';

export const dynamic = 'force-dynamic';

interface PrintPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PrintPageProps): Promise<Metadata> {
  // The tab title becomes the default PDF file name, so only reveal it to people who can view.
  const [user, { id }] = await Promise.all([getCurrentUser(), params]);
  if (!user || !canView(await getAccess(user.id, id))) return { title: 'Document' };
  const doc = await prisma.document.findUnique({ where: { id }, select: { title: true } });
  return { title: doc ? exportFileName(doc.title) : 'Document' };
}

export default async function PrintPage({ params }: PrintPageProps) {
  const user = await requireUser();
  const { id } = await params;

  const doc = await prisma.document.findUnique({
    where: { id },
    select: { title: true, content: true },
  });
  if (!doc) notFound();

  const access = await getAccess(user.id, id);
  if (!canView(access)) {
    return (
      <div className="min-h-screen bg-canvas text-ink">
        <NoAccessView />
      </div>
    );
  }

  return (
    <div className="print-root min-h-screen bg-canvas text-ink">
      <PrintTrigger />
      <article className="print-sheet mx-auto w-full max-w-[816px] bg-surface px-[72px] py-[72px] my-8">
        <h1 className="print-title">{doc.title}</h1>
        <div
          className="teamdocs-prose"
          dangerouslySetInnerHTML={{ __html: sanitizeDocumentHtml(doc.content) }}
        />
      </article>
    </div>
  );
}
