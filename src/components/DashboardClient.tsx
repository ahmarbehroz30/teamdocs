'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Search, Upload, Users, X } from 'lucide-react';
import type { DocSummary, DocumentListResult } from '@/lib/types';
import { Button } from './Button';
import { DocRow } from './DocRow';
import { EmptyState } from './EmptyState';
import { ImportModal } from './ImportModal';
import { Modal } from './Modal';
import { useToast } from './ToastProvider';

export interface DashboardClientProps {
  initialData: DocumentListResult;
}

export function DashboardClient({ initialData }: DashboardClientProps) {
  const router = useRouter();
  const { notify } = useToast();

  const [owned, setOwned] = useState<DocSummary[]>(initialData.owned);
  const [shared, setShared] = useState<DocSummary[]>(initialData.shared);
  const [syncedData, setSyncedData] = useState(initialData);
  if (syncedData !== initialData) {
    // Server sent fresh lists: replace local copies so they cannot go stale.
    setSyncedData(initialData);
    setOwned(initialData.owned);
    setShared(initialData.shared);
  }
  const [query, setQuery] = useState('');
  const [creating, setCreating] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<DocSummary | null>(null);
  const [deleting, setDeleting] = useState(false);

  const normalizedQuery = query.trim().toLowerCase();

  const filteredOwned = useMemo(() => {
    if (!normalizedQuery) return owned;
    return owned.filter((doc) => doc.title.toLowerCase().includes(normalizedQuery));
  }, [owned, normalizedQuery]);

  const filteredShared = useMemo(() => {
    if (!normalizedQuery) return shared;
    return shared.filter((doc) => doc.title.toLowerCase().includes(normalizedQuery));
  }, [shared, normalizedQuery]);

  const handleCreate = async () => {
    if (creating) return;
    setCreating(true);
    try {
      const response = await fetch('/api/documents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });

      const payload = (await response.json().catch(() => ({}))) as {
        id?: string;
        error?: string;
      };

      if (!response.ok || !payload.id) {
        notify(payload.error ?? 'Could not create a new document.', 'danger');
        setCreating(false);
        return;
      }

      router.push(`/docs/${encodeURIComponent(payload.id)}`);
    } catch {
      notify('Could not create a new document. Check your connection and try again.', 'danger');
      setCreating(false);
    }
  };

  const handleImport = async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);

    let response: Response;
    try {
      response = await fetch('/api/documents/import', { method: 'POST', body: formData });
    } catch {
      throw new Error('Could not upload the file. Check your connection and try again.');
    }

    const payload = (await response.json().catch(() => ({}))) as { id?: string; error?: string };
    if (!response.ok || !payload.id) {
      throw new Error(payload.error ?? 'Could not import this file. Please try again.');
    }

    router.push(`/docs/${encodeURIComponent(payload.id)}`);
  };

  const handleConfirmDelete = async () => {
    if (!pendingDelete || deleting) return;
    setDeleting(true);

    try {
      const response = await fetch(`/api/documents/${encodeURIComponent(pendingDelete.id)}`, {
        method: 'DELETE',
      });

      const payload = (await response.json().catch(() => ({}))) as { error?: string };

      if (!response.ok) {
        notify(payload.error ?? 'Could not delete this document.', 'danger');
        return;
      }

      const deletedTitle = pendingDelete.title.trim() || 'Untitled document';
      setOwned((prev) => prev.filter((doc) => doc.id !== pendingDelete.id));
      notify(`Deleted “${deletedTitle}”.`, 'default');
      setPendingDelete(null);
    } catch {
      notify('Could not delete this document. Check your connection and try again.', 'danger');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <main className="mx-auto w-full max-w-[960px] px-4 sm:px-6 py-8 sm:py-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <h1 className="text-[24px] font-semibold tracking-[-0.02em] text-ink">
          Documents
        </h1>

        <div className="flex items-center gap-2.5 flex-wrap">
          <Button variant="secondary" onClick={() => setImportOpen(true)}>
            <Upload className="h-4 w-4 text-ink-muted" strokeWidth={1.8} aria-hidden="true" />
            <span>Import file</span>
          </Button>
          <Button variant="primary" onClick={() => void handleCreate()} disabled={creating}>
            <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            <span>{creating ? 'Creating…' : 'New document'}</span>
          </Button>
        </div>
      </div>

      <div className="relative mb-8 max-w-[360px]">
        <label htmlFor="doc-search" className="sr-only">
          Search documents by title
        </label>
        <Search
          className="h-4 w-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
          aria-hidden="true"
        />
        <input
          id="doc-search"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search by title"
          className="w-full h-10 pl-9 pr-8 rounded-[6px] border border-line bg-surface text-sm text-ink placeholder:text-[#8E98A8] hover:border-[#CDD4DF] focus-visible:border-accent transition-colors"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="Clear search"
            className="h-6 w-6 inline-flex items-center justify-center rounded-[4px] text-ink-muted hover:text-ink hover:bg-[#EBEEF3] absolute right-1.5 top-1/2 -translate-y-1/2 cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      <div className="space-y-9">
        <section aria-labelledby="my-docs-heading">
          <div className="flex items-baseline justify-between mb-2.5">
            <h2 id="my-docs-heading" className="text-[15px] font-semibold text-ink">
              My documents
            </h2>
            {owned.length > 0 && (
              <span className="text-[13px] text-ink-muted tabular-nums">
                {filteredOwned.length}
                {normalizedQuery ? ` of ${owned.length}` : ''}
              </span>
            )}
          </div>

          {filteredOwned.length > 0 ? (
            <div className="bg-surface border-t border-b border-line divide-y divide-line rounded-[4px]">
              {filteredOwned.map((doc) => (
                <DocRow
                  key={doc.id}
                  doc={doc}
                  section="owned"
                  href={`/docs/${encodeURIComponent(doc.id)}`}
                  onDelete={setPendingDelete}
                />
              ))}
            </div>
          ) : normalizedQuery && owned.length > 0 ? (
            <div className="bg-surface border-t border-b border-line rounded-[4px]">
              <EmptyState
                compact
                message={`No documents in your list match “${query.trim()}”.`}
              />
            </div>
          ) : (
            <div className="bg-surface border-t border-b border-line rounded-[4px]">
              <EmptyState
                compact
                message="No documents yet. Create one or import a .txt, .md or .docx file."
                action={
                  <>
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => void handleCreate()}
                      disabled={creating}
                    >
                      New document
                    </Button>
                    <Button variant="secondary" size="sm" onClick={() => setImportOpen(true)}>
                      Import file
                    </Button>
                  </>
                }
              />
            </div>
          )}
        </section>

        <section aria-labelledby="shared-docs-heading">
          <div className="flex items-baseline justify-between mb-2.5">
            <h2 id="shared-docs-heading" className="text-[15px] font-semibold text-ink">
              Shared with me
            </h2>
            {shared.length > 0 && (
              <span className="text-[13px] text-ink-muted tabular-nums">
                {filteredShared.length}
                {normalizedQuery ? ` of ${shared.length}` : ''}
              </span>
            )}
          </div>

          {filteredShared.length > 0 ? (
            <div className="bg-surface border-t border-b border-line divide-y divide-line rounded-[4px]">
              {filteredShared.map((doc) => (
                <DocRow
                  key={doc.id}
                  doc={doc}
                  section="shared"
                  href={`/docs/${encodeURIComponent(doc.id)}`}
                />
              ))}
            </div>
          ) : normalizedQuery && shared.length > 0 ? (
            <div className="bg-surface border-t border-b border-line rounded-[4px]">
              <EmptyState
                compact
                icon={<Users className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />}
                message={`No shared documents match “${query.trim()}”.`}
              />
            </div>
          ) : (
            <div className="bg-surface border-t border-b border-line rounded-[4px]">
              <EmptyState
                compact
                icon={<Users className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />}
                message="Nothing shared with you yet. Documents others share will show up here."
              />
            </div>
          )}
        </section>
      </div>

      <ImportModal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        onImport={handleImport}
      />

      <Modal
        open={Boolean(pendingDelete)}
        onClose={() => {
          if (!deleting) setPendingDelete(null);
        }}
        title="Delete document"
        description={`This will permanently remove “${pendingDelete?.title.trim() || 'Untitled document'}” and revoke access for anyone it is shared with.`}
        maxWidthClass="max-w-[420px]"
      >
        <div className="flex items-center justify-end gap-2.5 pt-1">
          <Button
            variant="secondary"
            disabled={deleting}
            onClick={() => setPendingDelete(null)}
          >
            Cancel
          </Button>
          <Button
            variant="danger"
            disabled={deleting}
            onClick={() => void handleConfirmDelete()}
          >
            {deleting ? 'Deleting…' : 'Delete document'}
          </Button>
        </div>
      </Modal>
    </main>
  );
}
