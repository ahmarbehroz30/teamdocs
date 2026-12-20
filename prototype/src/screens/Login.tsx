import { ArrowRight } from 'lucide-react';
import type { User } from '../lib/types';
import { Avatar } from '../components/Avatar';
import { TeamDocsLogo } from '../components/TopBar';

export interface LoginProps {
  users: User[];
  loading: boolean;
  onSelectUser: (userId: string) => void;
}

export function Login({ users, loading, onSelectUser }: LoginProps) {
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

          {loading ? (
            <div className="px-6 pb-6 space-y-2.5">
              {[0, 1, 2].map((index) => (
                <div
                  key={index}
                  className="flex items-center gap-3 p-3 rounded-[8px] border border-line"
                >
                  <div className="h-9 w-9 rounded-full bg-[#ECEFF4] animate-pulse shrink-0" />
                  <div className="space-y-1.5 flex-1">
                    <div className="h-4 w-24 rounded-[4px] bg-[#E8ECF2] animate-pulse" />
                    <div className="h-3 w-40 rounded-[4px] bg-[#F0F2F6] animate-pulse" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <ul className="divide-y divide-line border-t border-line">
              {users.map((user) => (
                <li key={user.id}>
                  <button
                    type="button"
                    onClick={() => onSelectUser(user.id)}
                    className="group w-full flex items-center justify-between gap-3 px-6 py-4 text-left hover:bg-[#F6F8FB] transition-colors duration-150 cursor-pointer focus-visible:outline-offset-[-2px]"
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
                    <ArrowRight
                      className="h-4 w-4 text-ink-muted group-hover:text-accent transition-colors shrink-0"
                      aria-hidden="true"
                    />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <p className="mt-5 text-center text-xs text-ink-muted">
          Prototype workspace using local sample data.
        </p>
      </div>
    </main>
  );
}
