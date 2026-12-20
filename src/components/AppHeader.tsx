'use client';

import { useRouter } from 'next/navigation';
import type { User } from '@/lib/types';
import { TopBar } from './TopBar';
import { useToast } from './ToastProvider';

export interface AppHeaderProps {
  currentUser: User;
  users: User[];
}

export function AppHeader({ currentUser, users }: AppHeaderProps) {
  const router = useRouter();
  const { notify } = useToast();

  const handleSwitchUser = async (userId: string) => {
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId }),
      });

      const payload = (await response.json().catch(() => ({}))) as {
        user?: User;
        error?: string;
      };

      if (!response.ok) {
        notify(payload.error ?? 'Could not switch accounts. Please try again.', 'danger');
        return;
      }

      if (payload.user) {
        notify(`Switched account to ${payload.user.name}.`, 'default');
      }
      router.refresh();
    } catch {
      notify('Could not switch accounts. Please try again.', 'danger');
    }
  };

  const handleSignOut = async () => {
    try {
      const response = await fetch('/api/auth/logout', { method: 'POST' });
      if (!response.ok) {
        notify('Could not sign out. Please try again.', 'danger');
        return;
      }
      router.push('/login');
      router.refresh();
    } catch {
      notify('Could not sign out. Please try again.', 'danger');
    }
  };

  return (
    <TopBar
      currentUser={currentUser}
      users={users}
      onSwitchUser={(userId) => void handleSwitchUser(userId)}
      onSignOut={() => void handleSignOut()}
    />
  );
}
