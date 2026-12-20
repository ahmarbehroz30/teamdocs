'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { AlertCircle, ArrowRight, Loader2 } from 'lucide-react';
import type { User } from '@/lib/types';
import { Avatar } from './Avatar';
import { TeamDocsLogo } from './TeamDocsLogo';

export interface LoginClientProps {
  users: User[];
}

export function LoginClient({ users }: LoginClientProps) {
  const router = useRouter();
  const [signingInId, setSigningInId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSelectUser = async (userId: string) => {
    if (signingInId) return;
    setError(null);
    setSigningInId(userId);

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId }),
      });

      const payload = (await response.json().catch(() => ({}))) as { error?: string };

      if (!response.ok) {
        setError(payload.error ?? 'Could not sign in. Please try again.');
        setSigningInId(null);
        return;
      }

      router.push('/');
      router.refresh();
    } catch {
      setError('Could not sign in. Check your connection and try again.');
      setSigningInId(null);
    }
  };

  return (
    <main className="min-h-screen bg-canvas flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-[420px]">
        <div className="flex items-center justify-center gap-2.5 mb-8">
          <TeamDocsLogo />
          <span className="text-[20px] font-semibold tracking-[-0.02em] text-ink">
            TeamDocs
          </span>
        </div>

        <section
          aria-labelledby="login-heading"
          className="bg-surface rounded-[12px] border border-line overflow-hidden"
          style={{ boxShadow: 'var(--shadow-sheet)' }}
        >
          <div className="px-6 pt-6 pb-4">
            <h1 id="login-heading" className="text-[20px] font-semibold text-ink tracking-[-0.015em]">
              Choose an account
            </h1>
            <p className="mt-1 text-sm text-ink-muted leading-5">
              Select a workspace profile to explore documents and sharing permissions.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="mx-6 mb-4 flex items-start gap-2 rounded-[6px] bg-danger-soft text-danger px-3 py-2 text-[13px] leading-5"
            >
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          {users.length === 0 ? (
            <div className="px-6 pb-6 border-t border-line pt-4">
              <p className="text-sm text-ink-muted leading-5">
                No accounts found in the database yet. Run{' '}
                <code className="text-xs bg-[#F0F2F6] px-1.5 py-0.5 rounded-[4px]">
                  npx prisma db seed
                </code>{' '}
                to create the starter users.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-line border-t border-line">
              {users.map((user) => {
                const isBusy = signingInId === user.id;
                return (
                  <li key={user.id}>
                    <button
                      type="button"
                      disabled={signingInId !== null}
                      onClick={() => void handleSelectUser(user.id)}
                      className="group w-full flex items-center justify-between gap-3 px-6 py-4 text-left hover:bg-[#F6F8FB] disabled:opacity-60 transition-colors duration-150 cursor-pointer disabled:cursor-wait focus-visible:outline-offset-[-2px]"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <Avatar userId={user.id} name={user.name} size="lg" />
                        <div className="min-w-0">
                          <p className="text-[15px] font-semibold text-ink truncate leading-5">
                            {user.name}
                          </p>
                          <p className="text-[13px] text-ink-muted truncate leading-5">
                            {user.email}
                          </p>
                        </div>
                      </div>
                      {isBusy ? (
                        <Loader2
                          className="h-4 w-4 text-accent animate-spin shrink-0"
                          aria-hidden="true"
                        />
                      ) : (
                        <ArrowRight
                          className="h-4 w-4 text-ink-muted group-hover:text-accent transition-colors shrink-0"
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <p className="mt-5 text-center text-xs text-ink-muted">
          Mocked account switcher for local review.
        </p>
      </div>
    </main>
  );
}
