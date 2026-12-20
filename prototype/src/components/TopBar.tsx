import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, LogOut } from 'lucide-react';
import type { User } from '../lib/types';
import { Avatar } from './Avatar';

export interface TopBarProps {
  currentUser: User;
  users: User[];
  onSwitchUser: (userId: string) => void;
  onSignOut: () => void;
  onLogoClick: () => void;
}

export function TeamDocsLogo() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect width="24" height="24" rx="5" fill="#0E6B73" />
      <path d="M6.5 7.5H17.5M6.5 11.75H14.5M6.5 16H12" stroke="#FFFFFF" strokeWidth="1.9" strokeLinecap="round" />
    </svg>
  );
}

export function TopBar({
  currentUser,
  users,
  onSwitchUser,
  onSignOut,
  onLogoClick,
}: TopBarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!menuOpen) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        buttonRef.current?.focus();
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-30 h-14 bg-surface border-b border-line px-4 sm:px-6 flex items-center justify-between gap-4">
      <button
        type="button"
        onClick={onLogoClick}
        className="inline-flex items-center gap-2.5 rounded-[6px] py-1 px-1 -ml-1 text-ink hover:opacity-85 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
        aria-label="TeamDocs home"
      >
        <TeamDocsLogo />
        <span className="text-[16px] font-semibold tracking-[-0.015em]">TeamDocs</span>
      </button>

      <div className="relative shrink-0" ref={menuRef}>
        <button
          ref={buttonRef}
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-haspopup="menu"
          aria-label={`Account menu for ${currentUser.name}`}
          className="inline-flex items-center gap-2.5 h-9 pl-1.5 pr-2.5 rounded-[6px] hover:bg-[#F3F5F8] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Avatar userId={currentUser.id} name={currentUser.name} size="sm" />
          <span className="text-sm font-medium text-ink">{currentUser.name}</span>
          <ChevronDown
            className={[
              'h-3.5 w-3.5 text-ink-muted transition-transform duration-150',
              menuOpen ? 'rotate-180' : '',
            ].join(' ')}
            aria-hidden="true"
          />
        </button>

        {menuOpen && (
          <div
            role="menu"
            aria-label="Switch account"
            className="absolute right-0 mt-1.5 w-64 rounded-[12px] bg-surface border border-line py-1.5 td-menu-enter z-40"
            style={{ boxShadow: 'var(--shadow-menu)' }}
          >
            <div className="px-3.5 py-2 border-b border-line">
              <p className="text-xs font-medium text-ink-muted">Switch account</p>
            </div>
            <div className="py-1">
              {users.map((user) => {
                const isActive = user.id === currentUser.id;
                return (
                  <button
                    key={user.id}
                    type="button"
                    role="menuitemradio"
                    aria-checked={isActive}
                    onClick={() => {
                      setMenuOpen(false);
                      if (!isActive) {
                        onSwitchUser(user.id);
                      }
                    }}
                    className={[
                      'w-full flex items-center gap-2.5 px-3.5 py-2 text-left transition-colors cursor-pointer',
                      isActive ? 'bg-[#F3F5F8]' : 'hover:bg-[#F7F9FB]',
                    ].join(' ')}
                  >
                    <Avatar userId={user.id} name={user.name} size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-ink truncate leading-5">{user.name}</p>
                      <p className="text-xs text-ink-muted truncate leading-4">{user.email}</p>
                    </div>
                    {isActive && (
                      <Check className="h-4 w-4 text-accent shrink-0" aria-hidden="true" />
                    )}
                  </button>
                );
              })}
            </div>
            <div className="border-t border-line pt-1">
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setMenuOpen(false);
                  onSignOut();
                }}
                className="w-full flex items-center gap-2.5 px-3.5 py-2 text-sm text-ink-muted hover:text-ink hover:bg-[#F7F9FB] transition-colors cursor-pointer"
              >
                <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Sign out</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
