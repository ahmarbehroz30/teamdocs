import { LoginClient } from '@/components/LoginClient';
import { listUsers } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export default async function LoginPage() {
  const users = await listUsers();
  return <LoginClient users={users} />;
}
