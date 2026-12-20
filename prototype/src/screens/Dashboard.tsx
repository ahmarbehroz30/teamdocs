import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, Plus, Search, Upload, Users, X } from 'lucide-react';
import {
  createDocument,
  deleteDocument,
  importFile,
  listDocuments,
} from '../lib/api';
import type { DocSummary, DocumentListResult, ToastTone, User } from '../lib/types';
import { Button } from '../components/Button';
import { DocRow } from '../components/DocRow';
import { EmptyState } from '../components/EmptyState';
import { ImportModal } from '../components/ImportModal';
import { Modal } from '../components/Modal';
import { Skeleton } from '../components/Skeleton';

export interface DashboardProps {
  currentUser: User;
  onOpenDoc: (id: string) => void;
  onNotify: (message: string, tone?: ToastTone) => void;
}

export function Dashboard({ currentUser, onOpenDoc, onNotify }: DashboardProps) {
  const [data, setData] = useState<DocumentListResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [creating, setCreating] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<DocSummary | null>(null);
  const [deleting, setDeleting] = useState(false);
  const reqIdRef = useRef(0);

  const loadDocs = useCallback(async () => {
    const reqId = ++reqIdRef.current;
    setLoading(true);
    setError(null);
    try {
      const result = await listDocuments(currentUser.id);
      if (reqId === reqIdRef.current) {
        setData(result);
      }
    } catch (err) {
      if (reqId === reqIdRef.current) {
        setError(
          err instanceof Error
            ? err.message
            : 'We could not load your documents. Please try again.'
        );
      }
    } finally {
      if (reqId === reqIdRef.current) {
        setLoading(false);
      }
    }
  }, [currentUser.id]);

  useEffect(() => {
    void loadDocs();
  }, [loadDocs]);

  const normalizedQuery = query.trim().toLowerCase();

  const filteredOwned = useMemo(() => {
    const list = data?.owned ?? [];
    if (!normalizedQuery) return list;
    return list.filter((doc) => doc.title.toLowerCase().includes(normalizedQuery));
  }, [data, normalizedQuery]);

  const filteredShared = useMemo(() => {
    const list = data?.shared ?? [];
    if (!normalizedQuery) return list;
    return list.filter((doc) => doc.title.toLowerCase().includes(normalizedQuery));
  }, [data, normalizedQuery]);

  const handleCreate = async () => {
    if (creating) return;
    setCreating(true);
    try {
      const doc = await createDocument(currentUser.id);
      onOpenDoc(doc.id);
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : 'Could not create a new document.',
        'danger'
      );
      setCreating(false);
    }
  };

  const handleImport = async (file: File) => {
    const doc = await importFile(currentUser.id, file);
    setImportOpen(false);
    onNotify(`Imported “${doc.title}”.`, 'success');
    onOpenDoc(doc.id);
  };

  const handleConfirmDelete = async () => {
    if (!pendingDelete || deleting) return;
    setDeleting(true);
    try {
      await deleteDocument(currentUser.id, pendingDelete.id);
      setData((prev) =>
        prev
          ? {
              ...prev,
              owned: prev.owned.filter((d) => d.id !== pendingDelete.id),
            }
          : prev
      );
      onNotify(`Deleted “${pendingDelete.title.trim() || 'Untitled document'}”.`, 'default');
      setPendingDelete(null);
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : 'Could not delete this document.',
        'danger'
      );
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
          <Button variant="primary" onClick={handleCreate} disabled={creating}>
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
          className="w-full h-9 pl-9 pr-8 rounded-[6px] border border-line bg-surface text-sm text-ink placeholder:text-[#8E98A8] hover:border-[#CDD4DF] transition-colors"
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

      {error && (
        <div
          role="alert"
          className="mb-8 flex items-center justify-between gap-4 rounded-[8px] border border-[#ECC8C6] bg-danger-soft px-4 py-3 text-sm text-danger"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
          <Button variant="secondary" size="sm" onClick={() => void loadDocs()}>
            Retry
          </Button>
        </div>
      )}

      <div className="space-y-9">
        <section aria-labelledby="my-docs-heading">
          <div className="flex items-baseline justify-between mb-2.5">
            <h2 id="my-docs-heading" className="text-[15px] font-semibold text-ink">
              My documents
            </h2>
            {!loading && data && data.owned.length > 0 && (
              <span className="text-[13px] text-ink-muted tabular-nums">
                {filteredOwned.length}
                {normalizedQuery ? ` of ${data.owned.length}` : ''}
              </span>
            )}
          </div>

          {loading ? (
            <Skeleton variant="rows" count={2} />
          ) : filteredOwned.length > 0 ? (
            <div className="bg-surface border-t border-b border-line divide-y divide-line rounded-[4px]">
              {filteredOwned.map((doc) => (
                <DocRow
                  key={doc.id}
                  doc={doc}
                  section="owned"
                  onOpen={onOpenDoc}
                  onDelete={setPendingDelete}
                />
              ))}
            </div>
          ) : normalizedQuery && (data?.owned.length ?? 0) > 0 ? (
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
                    <Button variant="primary" size="sm" onClick={handleCreate} disabled={creating}>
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
            {!loading && data && data.shared.length > 0 && (
              <span className="text-[13px] text-ink-muted tabular-nums">
                {filteredShared.length}
                {normalizedQuery ? ` of ${data.shared.length}` : ''}
              </span>
            )}
          </div>

          {loading ? (
            <Skeleton variant="rows" count={1} />
          ) : filteredShared.length > 0 ? (
            <div className="bg-surface border-t border-b border-line divide-y divide-line rounded-[4px]">
              {filteredShared.map((doc) => (
                <DocRow key={doc.id} doc={doc} section="shared" onOpen={onOpenDoc} />
              ))}
            </div>
          ) : normalizedQuery && (data?.shared.length ?? 0) > 0 ? (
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
