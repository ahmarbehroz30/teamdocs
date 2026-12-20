import { AppHeader } from '@/components/AppHeader';
import { DashboardClient } from '@/components/DashboardClient';
import { listUsers, requireUser } from '@/lib/auth';
import { listDocumentsForUser } from '@/lib/documents';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const user = await requireUser();
  const [users, initialData] = await Promise.all([
    listUsers(),
    listDocumentsForUser(user.id),
  ]);

  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col">
      <AppHeader currentUser={user} users={users} />
      <DashboardClient key={user.id} initialData={initialData} />
    </div>
  );
}
