'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { Editor as TiptapEditor } from '@tiptap/react';
import { ArrowLeft, Check, Eye, Loader2, RotateCw, Share2 } from 'lucide-react';
import { canEdit as canEditAccess, canShare as canShareAccess } from '@/lib/permission-rules';
import type { Doc, DocDetail, SaveStatus, Share, ShareRole, User } from '@/lib/types';
import { MAX_TITLE_LENGTH, normalizeTitle } from '@/lib/utils';
import { Badge } from './Badge';
import { Button } from './Button';
import { Editor, EMPTY_TOOLBAR_STATE } from './Editor';
import { ExportMenu } from './ExportMenu';
import { ShareModal } from './ShareModal';
import { Toolbar, type ToolbarState } from './Toolbar';
import { useToast } from './ToastProvider';

export interface DocEditorClientProps {
  initialDetail: DocDetail;
  currentUser: User;
  users: User[];
}

const AUTOSAVE_DELAY_MS = 1000;
const BACK_SAVE_WAIT_MS = 4000;

export function DocEditorClient({ initialDetail, currentUser, users }: DocEditorClientProps) {
  const router = useRouter();
  const { notify } = useToast();

  const [detail, setDetail] = useState<DocDetail>(initialDetail);
  const [title, setTitle] = useState<string>(initialDetail.doc.title);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('saved');
  const [shareOpen, setShareOpen] = useState(false);
  const [wordCount, setWordCount] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const [toolbarState, setToolbarState] = useState<ToolbarState>(EMPTY_TOOLBAR_STATE);

  const editorRef = useRef<TiptapEditor | null>(null);
  const titleRef = useRef<HTMLTextAreaElement>(null);
  const contentRef = useRef<string>(initialDetail.doc.content);
  const titleValueRef = useRef<string>(initialDetail.doc.title);
  const lastSavedRef = useRef<{ title: string; content: string }>({
    title: initialDetail.doc.title,
    content: initialDetail.doc.content,
  });
  const autosaveTimerRef = useRef<number | null>(null);
  const savingRef = useRef(false);
  const queuedSaveRef = useRef(false);
  const isDirtyRef = useRef(false);
  const saveFailedRef = useRef(false);
  const leavingRef = useRef(false);

  const canEdit = canEditAccess(detail.access);
  const isOwner = canShareAccess(detail.access);
  const canEditRef = useRef(canEdit);
  useEffect(() => {
    canEditRef.current = canEdit;
  }, [canEdit]);

  const docId = detail.doc.id;

  const clearAutosaveTimer = useCallback(() => {
    if (autosaveTimerRef.current !== null) {
      window.clearTimeout(autosaveTimerRef.current);
      autosaveTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      clearAutosaveTimer();
    };
  }, [clearAutosaveTimer]);

  useLayoutEffect(() => {
    const el = titleRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  }, [title, docId]);

  const syncDirtyFlag = useCallback(() => {
    const normalizedTitle = normalizeTitle(titleValueRef.current);
    isDirtyRef.current =
      normalizedTitle !== lastSavedRef.current.title ||
      contentRef.current !== lastSavedRef.current.content;
  }, []);

  const performSave = useCallback(
    async (options?: { force?: boolean; showToastOnSuccess?: boolean }) => {
      if (!canEditRef.current) return;
      clearAutosaveTimer();

      if (savingRef.current) {
        queuedSaveRef.current = true;
        return;
      }

      let forceSave = options?.force ?? false;
      let showToast = options?.showToastOnSuccess ?? false;

      do {
        queuedSaveRef.current = false;

        const nextTitle = normalizeTitle(titleValueRef.current);
        const nextContent = contentRef.current;
        const isDirty =
          nextTitle !== lastSavedRef.current.title ||
          nextContent !== lastSavedRef.current.content;

        if (!isDirty && !forceSave) {
          isDirtyRef.current = false;
          setSaveStatus('saved');
          return;
        }

        forceSave = false;
        savingRef.current = true;
        saveFailedRef.current = false;
        setSaveStatus('saving');

        try {
          const response = await fetch(`/api/documents/${encodeURIComponent(docId)}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              title: nextTitle,
              content: nextContent,
            }),
          });

          const payload = (await response.json().catch(() => ({}))) as Partial<Doc> & {
            error?: string;
          };

          if (
            !response.ok ||
            typeof payload.title !== 'string' ||
            typeof payload.content !== 'string'
          ) {
            throw new Error(payload.error ?? 'Save failed. Please try again.');
          }

          lastSavedRef.current = {
            title: payload.title,
            content: payload.content,
          };
          if (titleValueRef.current.trim() === '') {
            titleValueRef.current = payload.title;
            setTitle(payload.title);
          }

          setDetail((prev) => ({
            ...prev,
            doc: {
              ...prev.doc,
              title: payload.title as string,
              content: payload.content as string,
              updatedAt: payload.updatedAt ?? prev.doc.updatedAt,
            },
          }));

          syncDirtyFlag();
          setSaveStatus('saved');

          if (showToast) {
            notify('Document saved.', 'success');
          }
          showToast = false;
        } catch (err) {
          saveFailedRef.current = true;
          syncDirtyFlag();
          setSaveStatus('error');
          notify(
            err instanceof Error ? err.message : 'Save failed. Please try again.',
            'danger'
          );
          queuedSaveRef.current = false;
        } finally {
          savingRef.current = false;
        }
      } while (queuedSaveRef.current && canEditRef.current);
    },
    [clearAutosaveTimer, docId, notify, syncDirtyFlag]
  );

  const scheduleAutosave = useCallback(() => {
    if (!canEditRef.current) return;
    syncDirtyFlag();
    if (isDirtyRef.current && !savingRef.current) setSaveStatus('unsaved');
    clearAutosaveTimer();
    autosaveTimerRef.current = window.setTimeout(() => {
      void performSave();
    }, AUTOSAVE_DELAY_MS);
  }, [clearAutosaveTimer, performSave, syncDirtyFlag]);

  // Warn before unloading tab when unsaved changes exist or a save is in flight.
  useEffect(() => {
    if (!canEdit) return;

    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      if (isDirtyRef.current || savingRef.current) {
        event.preventDefault();
        event.returnValue = '';
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [canEdit]);

  // Ctrl+S / Cmd+S manual save.
  useEffect(() => {
    if (!canEdit) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 's') {
        event.preventDefault();
        void performSave({ force: true, showToastOnSuccess: true });
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [canEdit, performSave]);

  const handleTitleChange = (nextTitle: string) => {
    const cleaned = nextTitle.replace(/\n/g, ' ').slice(0, MAX_TITLE_LENGTH);
    setTitle(cleaned);
    titleValueRef.current = cleaned;
    if (canEditRef.current) {
      scheduleAutosave();
    }
  };

  const handleTitleCommit = () => {
    if (!canEditRef.current) return;
    const normalized = normalizeTitle(titleValueRef.current);
    if (normalized !== titleValueRef.current) {
      setTitle(normalized);
      titleValueRef.current = normalized;
    }
    syncDirtyFlag();
    if (isDirtyRef.current) {
      void performSave();
    }
  };

  const handleEditorUpdate = useCallback(
    (html: string) => {
      if (html === contentRef.current) return;
      contentRef.current = html;
      if (canEditRef.current) {
        scheduleAutosave();
      }
    },
    [scheduleAutosave]
  );

  // Keep the old object when nothing changed, otherwise every editor transaction
  // re-renders this component and the loop never settles.
  const handleToolbarStateChange = useCallback((next: ToolbarState) => {
    setToolbarState((prev) =>
      (Object.keys(next) as (keyof ToolbarState)[]).every((key) => prev[key] === next[key])
        ? prev
        : next
    );
  }, []);

  const handleEditorReady = useCallback((editor: TiptapEditor | null) => {
    editorRef.current = editor;
  }, []);

  const handleBack = async () => {
    if (leavingRef.current) return;
    leavingRef.current = true;
    setLeaving(true);

    if (canEditRef.current) {
      saveFailedRef.current = false;
      syncDirtyFlag();
      if (isDirtyRef.current && !savingRef.current) void performSave();
      const deadline = Date.now() + BACK_SAVE_WAIT_MS;
      while (savingRef.current && Date.now() < deadline) {
        await new Promise((resolve) => window.setTimeout(resolve, 50));
      }
      if (saveFailedRef.current) {
        // performSave already showed the error toast; stay so nothing is lost.
        leavingRef.current = false;
        setLeaving(false);
        return;
      }
    }
    router.push('/');
  };

  const callShareApi = async (path: string, init?: RequestInit): Promise<{ share?: Share }> => {
    const response = await fetch(`/api/documents/${encodeURIComponent(detail.doc.id)}/shares${path}`, {
      ...init,
      headers: { 'Content-Type': 'application/json' },
    });
    const payload = (await response.json().catch(() => ({}))) as { share?: Share; error?: string };
    if (!response.ok) {
      throw new Error(payload.error ?? 'Something went wrong. Please try again.');
    }
    return payload;
  };

  const upsertShareLocally = (share: Share) => {
    setDetail((prev) => ({
      ...prev,
      shares: prev.shares.some((item) => item.userId === share.userId)
        ? prev.shares.map((item) => (item.userId === share.userId ? share : item))
        : [...prev.shares, share],
    }));
  };

  const handleAddShare = async (email: string, role: ShareRole) => {
    const { share } = await callShareApi('', {
      method: 'POST',
      body: JSON.stringify({ email, role }),
    });
    if (share) upsertShareLocally(share);
  };

  const handleUpdateShare = async (userId: string, role: ShareRole) => {
    const { share } = await callShareApi(`/${encodeURIComponent(userId)}`, {
      method: 'PATCH',
      body: JSON.stringify({ role }),
    });
    if (share) upsertShareLocally(share);
  };

  const handleRemoveShare = async (userId: string) => {
    await callShareApi(`/${encodeURIComponent(userId)}`, { method: 'DELETE' });
    setDetail((prev) => ({ ...prev, shares: prev.shares.filter((item) => item.userId !== userId) }));
  };

  const accessSummary =
    detail.access === 'OWNER'
      ? 'Owned by you'
      : detail.access === 'EDITOR'
        ? `Shared by ${detail.owner.name}, can edit`
        : `Shared by ${detail.owner.name}, view only`;

  const editorKey = `${detail.doc.id}:${currentUser.id}`;

  return (
    <div className="min-h-[calc(100vh-56px)] flex flex-col">
      {/* Document sub-header */}
      <div className="sticky top-14 z-30 h-14 bg-surface border-b border-line px-3 sm:px-6 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => void handleBack()}
            disabled={leaving}
            aria-label="Back to documents"
            title="Back to documents"
          >
            {leaving ? (
              <Loader2 className="h-4 w-4 animate-spin text-ink" aria-hidden="true" />
            ) : (
              <ArrowLeft className="h-4 w-4 text-ink" strokeWidth={1.9} />
            )}
          </Button>

          <span className="h-5 w-px bg-line shrink-0 hidden sm:inline-block" aria-hidden="true" />

          <div className="flex items-center gap-2.5 min-w-0 flex-wrap">
            <span className="text-[13px] text-ink-muted whitespace-nowrap truncate">
              {accessSummary}
            </span>

            {detail.access === 'VIEWER' ? (
              <Badge role="VIEWER" label="View only" />
            ) : saveStatus === 'saving' ? (
              <span
                role="status"
                aria-live="polite"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted bg-[#F0F2F6] px-2.5 py-0.5 rounded-full whitespace-nowrap shrink-0"
              >
                <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
                <span>Saving…</span>
              </span>
            ) : saveStatus === 'unsaved' ? (
              <span
                role="status"
                aria-live="polite"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-warn bg-warn-soft px-2.5 py-0.5 rounded-full whitespace-nowrap shrink-0"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-warn" aria-hidden="true" />
                <span>Unsaved changes</span>
              </span>
            ) : saveStatus === 'error' ? (
              <button
                type="button"
                onClick={() => void performSave({ force: true, showToastOnSuccess: true })}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-danger bg-danger-soft px-2.5 py-0.5 rounded-full whitespace-nowrap shrink-0 hover:bg-[#F6D7D5] transition-colors cursor-pointer"
              >
                <RotateCw className="h-3 w-3" aria-hidden="true" />
                <span>Save failed. Retry</span>
              </button>
            ) : (
              <span
                role="status"
                aria-live="polite"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-success bg-success-soft px-2.5 py-0.5 rounded-full whitespace-nowrap shrink-0"
              >
                <Check className="h-3 w-3" strokeWidth={2.3} aria-hidden="true" />
                <span>Saved</span>
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <ExportMenu docId={docId} />
          {canEdit && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => void performSave({ force: true, showToastOnSuccess: true })}
              disabled={saveStatus === 'saving'}
              title="Save (Ctrl+S)"
            >
              Save
            </Button>
          )}
          {isOwner && (
            <Button variant="primary" size="sm" onClick={() => setShareOpen(true)}>
              <Share2 className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
              <span>Share</span>
            </Button>
          )}
        </div>
      </div>

      {detail.access === 'VIEWER' && (
        <div
          role="note"
          className="bg-warn-soft border-b border-[#EBD7B5] px-3 sm:px-6 py-2.5"
        >
          <p className="mx-auto max-w-[816px] flex items-center gap-2 text-[13px] text-warn font-medium">
            <Eye className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              You can read this document but not change it. Ask {detail.owner.name} for edit access.
            </span>
          </p>
        </div>
      )}

      {/* Formatting toolbar (editors & owners only) */}
      {canEdit && (
        <Toolbar
          state={toolbarState}
          onToggleBold={() => editorRef.current?.chain().focus().toggleBold().run()}
          onToggleItalic={() => editorRef.current?.chain().focus().toggleItalic().run()}
          onToggleUnderline={() => editorRef.current?.chain().focus().toggleUnderline().run()}
          onSetParagraph={() => editorRef.current?.chain().focus().setParagraph().run()}
          onToggleH1={() => editorRef.current?.chain().focus().toggleHeading({ level: 1 }).run()}
          onToggleH2={() => editorRef.current?.chain().focus().toggleHeading({ level: 2 }).run()}
          onToggleBulletList={() => editorRef.current?.chain().focus().toggleBulletList().run()}
          onToggleOrderedList={() => editorRef.current?.chain().focus().toggleOrderedList().run()}
          onUndo={() => editorRef.current?.chain().focus().undo().run()}
          onRedo={() => editorRef.current?.chain().focus().redo().run()}
        />
      )}

      {/* Document sheet */}
      <main className="flex-1 px-4 sm:px-6 py-7 sm:py-10">
        <article className="teamdocs-sheet mx-auto w-full max-w-[816px] px-7 py-10 sm:px-[72px] sm:py-[72px]">
          <div className="mb-6">
            <label htmlFor="doc-title-input" className="sr-only">
              Document title
            </label>
            <textarea
              ref={titleRef}
              id="doc-title-input"
              rows={1}
              maxLength={MAX_TITLE_LENGTH}
              value={title}
              disabled={!canEdit}
              placeholder="Untitled document"
              onChange={(event) => handleTitleChange(event.target.value)}
              onBlur={handleTitleCommit}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault();
                  handleTitleCommit();
                  editorRef.current?.commands.focus('start');
                }
              }}
              className="teamdocs-title-input"
            />
          </div>

          <Editor
            docKey={editorKey}
            initialContent={detail.doc.content}
            editable={canEdit}
            onUpdate={handleEditorUpdate}
            onToolbarStateChange={handleToolbarStateChange}
            onEditorReady={handleEditorReady}
            onWordCountChange={setWordCount}
          />
        </article>
        <p
          className="mx-auto mt-3 w-full max-w-[816px] text-right text-xs text-ink-muted tabular-nums"
          aria-live="off"
        >
          {wordCount.toLocaleString('en-US')} {wordCount === 1 ? 'word' : 'words'}
        </p>
      </main>

      {isOwner && (
        <ShareModal
          open={shareOpen}
          onClose={() => setShareOpen(false)}
          docTitle={title}
          owner={detail.owner}
          suggestions={users.filter((user) => user.id !== detail.owner.id)}
          shares={detail.shares}
          onAddShare={handleAddShare}
          onUpdateShare={handleUpdateShare}
          onRemoveShare={handleRemoveShare}
        />
      )}
    </div>
  );
}
