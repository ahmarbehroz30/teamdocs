'use client';

import { useState, type FormEvent } from 'react';
import { AlertCircle } from 'lucide-react';
import type { Share, ShareRole, User } from '@/lib/types';
import { Avatar } from './Avatar';
import { Badge } from './Badge';
import { Button } from './Button';
import { Modal } from './Modal';

export interface ShareModalProps {
  open: boolean;
  onClose: () => void;
  docTitle: string;
  owner: User;
  suggestions: User[];
  shares: Share[];
  onAddShare: (email: string, role: ShareRole) => Promise<void>;
  onUpdateShare: (userId: string, role: ShareRole) => Promise<void>;
  onRemoveShare: (userId: string) => Promise<void>;
}

export function ShareModal({ open, ...props }: ShareModalProps) {
  if (!open) return null;
  return <ShareModalBody {...props} />;
}

function ShareModalBody({
  onClose,
  docTitle,
  owner,
  suggestions,
  shares,
  onAddShare,
  onUpdateShare,
  onRemoveShare,
}: Omit<ShareModalProps, 'open'>) {
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<ShareRole>('EDITOR');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [busyUserId, setBusyUserId] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    const trimmed = email.trim();
    if (!trimmed) {
      setError('Enter an email address to share this document.');
      return;
    }

    setSubmitting(true);
    try {
      await onAddShare(trimmed, role);
      setEmail('');
      setSuccess(`Shared with ${trimmed} (${role === 'EDITOR' ? 'can edit' : 'view only'}).`);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Could not share this document. Please try again.';
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleRoleChange = async (userId: string, nextRole: ShareRole) => {
    setError(null);
    setSuccess(null);
    setBusyUserId(userId);
    try {
      await onUpdateShare(userId, nextRole);
      setSuccess('Access updated.');
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Could not update permissions. Please try again.';
      setError(message);
    } finally {
      setBusyUserId(null);
    }
  };

  const handleRemove = async (userId: string) => {
    setError(null);
    setSuccess(null);
    setBusyUserId(userId);
    try {
      await onRemoveShare(userId);
      setSuccess('Access removed.');
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Could not remove access. Please try again.';
      setError(message);
    } finally {
      setBusyUserId(null);
    }
  };

  return (
    <Modal
      open={true}
      onClose={onClose}
      title={`Share “${docTitle.trim() || 'Untitled document'}”`}
      description="Invite teammates by email and choose what they can do."
      maxWidthClass="max-w-[500px]"
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-3">
        <div className="flex flex-col sm:flex-row gap-2">
          <div className="flex-1 min-w-0">
            <label htmlFor="share-email-input" className="sr-only">
              Email address
            </label>
            <input
              id="share-email-input"
              type="email"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                if (error) setError(null);
                if (success) setSuccess(null);
              }}
              placeholder="teammate@ajaia.local"
              autoComplete="off"
              list="share-email-suggestions"
              className={[
                'w-full h-9 px-3 rounded-[6px] border text-sm text-ink placeholder:text-[#8E98A8] bg-surface transition-colors',
                error ? 'border-danger' : 'border-line hover:border-[#CDD4DF]',
              ].join(' ')}
            />
            <datalist id="share-email-suggestions">
              {suggestions.map((user) => (
                <option key={user.id} value={user.email}>
                  {user.name}
                </option>
              ))}
            </datalist>
          </div>

          <div className="flex gap-2 shrink-0">
            <label htmlFor="share-role-select" className="sr-only">
              Access level
            </label>
            <select
              id="share-role-select"
              value={role}
              onChange={(event) => setRole(event.target.value as ShareRole)}
              className="h-9 px-2.5 pr-7 rounded-[6px] border border-line bg-surface text-sm text-ink hover:border-[#CDD4DF] transition-colors cursor-pointer"
            >
              <option value="EDITOR">Can edit</option>
              <option value="VIEWER">View only</option>
            </select>

            <Button type="submit" variant="primary" disabled={submitting}>
              {submitting ? 'Sharing…' : 'Share'}
            </Button>
          </div>
        </div>

        {success && !error && (
          <p
            role="status"
            className="rounded-[6px] bg-success-soft text-success px-3 py-2 text-[13px] leading-5"
          >
            {success}
          </p>
        )}

        {error && (
          <p
            role="alert"
            className="flex items-start gap-2 rounded-[6px] bg-danger-soft text-danger px-3 py-2 text-[13px] leading-5"
          >
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{error}</span>
          </p>
        )}
      </form>

      <div className="mt-6">
        <p className="text-[13px] font-semibold text-ink mb-2">People with access</p>
        <ul className="divide-y divide-line border-t border-b border-line">
          <li className="flex items-center justify-between gap-3 py-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <Avatar userId={owner.id} name={owner.name} size="sm" />
              <div className="min-w-0">
                <p className="text-sm font-medium text-ink truncate leading-5">
                  {owner.name} (you)
                </p>
                <p className="text-xs text-ink-muted truncate leading-4">{owner.email}</p>
              </div>
            </div>
            <Badge role="OWNER" />
          </li>

          {shares.map((share) => {
            const isBusy = busyUserId === share.userId;
            return (
              <li key={share.id} className="flex items-center justify-between gap-3 py-2.5">
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <Avatar userId={share.userId} name={share.name} size="sm" />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-ink truncate leading-5">
                      {share.name}
                    </p>
                    <p className="text-xs text-ink-muted truncate leading-4">{share.email}</p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <label htmlFor={`share-role-${share.id}`} className="sr-only">
                    Access level for {share.name}
                  </label>
                  <select
                    id={`share-role-${share.id}`}
                    value={share.role}
                    disabled={isBusy}
                    onChange={(event) =>
                      handleRoleChange(share.userId, event.target.value as ShareRole)
                    }
                    className="h-8 px-2.5 pr-6 rounded-[6px] border border-line bg-surface text-[13px] text-ink hover:border-[#CDD4DF] disabled:opacity-50 cursor-pointer transition-colors"
                  >
                    <option value="EDITOR">Can edit</option>
                    <option value="VIEWER">View only</option>
                  </select>

                  <Button
                    variant="ghost"
                    size="sm"
                    disabled={isBusy}
                    onClick={() => handleRemove(share.userId)}
                    aria-label={`Remove ${share.name}`}
                    className="text-ink-muted hover:text-danger hover:bg-danger-soft"
                  >
                    Remove
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
        {shares.length === 0 && (
          <p className="mt-3 text-[13px] text-ink-muted">
            Only you can open this document right now.
          </p>
        )}
      </div>

      <div className="mt-5 flex justify-end">
        <Button variant="secondary" onClick={onClose}>
          Done
        </Button>
      </div>
    </Modal>
  );
}
