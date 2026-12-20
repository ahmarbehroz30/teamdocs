import { notFound } from 'next/navigation';
import { AppHeader } from '@/components/AppHeader';
import { DocEditorClient } from '@/components/DocEditorClient';
import { NoAccessView } from '@/components/NoAccessView';
import { listUsers, requireUser } from '@/lib/auth';
import { getDocumentForUser } from '@/lib/documents';

export const dynamic = 'force-dynamic';

interface DocPageProps {
  params: Promise<{ id: string }>;
}

export default async function DocumentPage({ params }: DocPageProps) {
  const user = await requireUser();
  const { id } = await params;

  const [users, result] = await Promise.all([
    listUsers(),
    getDocumentForUser(user.id, id),
  ]);

  if (result.status === 'not_found') {
    notFound();
  }

  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col">
      <AppHeader currentUser={user} users={users} />
      {result.status === 'forbidden' ? (
        <NoAccessView />
      ) : (
        <DocEditorClient
          key={`${result.data.doc.id}:${user.id}`}
          initialDetail={result.data}
          currentUser={user}
          users={users}
        />
      )}
    </div>
  );
}
