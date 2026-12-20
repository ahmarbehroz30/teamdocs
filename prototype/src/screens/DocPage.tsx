import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { Editor as TiptapEditor } from '@tiptap/react';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Loader2,
  RotateCw,
  Share2,
} from 'lucide-react';
import {
  addShare,
  getDocument,
  removeShare,
  updateDocument,
  updateShare,
} from '../lib/api';
import {
  ApiError,
  type DocDetail,
  type SaveStatus,
  type ShareRole,
  type ToastTone,
  type User,
} from '../lib/types';
import { Badge } from '../components/Badge';
import { Button } from '../components/Button';
import { Editor, EMPTY_TOOLBAR_STATE } from '../components/Editor';
import { ShareModal } from '../components/ShareModal';
import { Skeleton } from '../components/Skeleton';
import { Toolbar, type ToolbarState } from '../components/Toolbar';
import { NoAccess } from './NoAccess';
import { NotFound } from './NotFound';

export interface DocPageProps {
  docId: string;
  currentUser: User;
  onBack: () => void;
  onNotify: (message: string, tone?: ToastTone) => void;
}

const AUTOSAVE_DELAY_MS = 1000;

export function DocPage({ docId, currentUser, onBack, onNotify }: DocPageProps) {
  const [detail, setDetail] = useState<DocDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorStatus, setErrorStatus] = useState<number | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('saved');
  const [shareOpen, setShareOpen] = useState(false);
  const [toolbarState, setToolbarState] = useState<ToolbarState>(EMPTY_TOOLBAR_STATE);

  const editorRef = useRef<TiptapEditor | null>(null);
  const titleRef = useRef<HTMLTextAreaElement>(null);
  const contentRef = useRef<string>('<p></p>');
  const titleValueRef = useRef<string>('');
  const lastSavedRef = useRef<{ title: string; content: string }>({ title: '', content: '<p></p>' });
  const autosaveTimerRef = useRef<number | null>(null);
  const savingRef = useRef(false);
  const queuedSaveRef = useRef(false);
  const loadSeqRef = useRef(0);
  const canEditRef = useRef(false);

  const canEdit = detail !== null && detail.role !== 'viewer';
  const isOwner = detail?.role === 'owner';
  canEditRef.current = canEdit;

  const clearAutosaveTimer = useCallback(() => {
    if (autosaveTimerRef.current !== null) {
      window.clearTimeout(autosaveTimerRef.current);
      autosaveTimerRef.current = null;
    }
  }, []);

  const loadDocument = useCallback(async () => {
    const seq = ++loadSeqRef.current;
    clearAutosaveTimer();
    setLoading(true);
    setErrorStatus(null);
    setErrorMessage(null);
    setShareOpen(false);
    setDetail(null);

    try {
      const result = await getDocument(currentUser.id, docId);
      if (seq !== loadSeqRef.current) return;

      setDetail(result);
      setTitle(result.doc.title);
      titleValueRef.current = result.doc.title;
      contentRef.current = result.doc.content;
      lastSavedRef.current = { title: result.doc.title, content: result.doc.content };
      setSaveStatus('saved');
    } catch (err) {
      if (seq !== loadSeqRef.current) return;
      if (err instanceof ApiError) {
        setErrorStatus(err.status);
        setErrorMessage(err.message);
      } else {
        setErrorStatus(500);
        setErrorMessage('We could not open this document. Please try again.');
      }
    } finally {
      if (seq === loadSeqRef.current) {
        setLoading(false);
      }
    }
  }, [currentUser.id, docId, clearAutosaveTimer]);

  useEffect(() => {
    void loadDocument();
    return () => {
      clearAutosaveTimer();
    };
  }, [loadDocument, clearAutosaveTimer]);

  useLayoutEffect(() => {
    const el = titleRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  }, [title, loading, detail?.doc.id]);

  const performSave = useCallback(
    async (options?: { force?: boolean; showToastOnSuccess?: boolean }) => {
      if (!canEditRef.current) return;
      clearAutosaveTimer();

      const nextTitle = titleValueRef.current;
      const nextContent = contentRef.current;
      const isDirty =
        nextTitle !== lastSavedRef.current.title ||
        nextContent !== lastSavedRef.current.content;

      if (!isDirty && !options?.force) {
        setSaveStatus('saved');
        return;
      }

      if (savingRef.current) {
        queuedSaveRef.current = true;
        return;
      }

      savingRef.current = true;
      setSaveStatus('saving');

      try {
        const updated = await updateDocument(currentUser.id, docId, {
          title: nextTitle,
          content: nextContent,
        });
        lastSavedRef.current = { title: updated.title, content: updated.content };
        setDetail((prev) =>
          prev
            ? {
                ...prev,
                doc: {
                  ...prev.doc,
                  title: updated.title,
                  content: updated.content,
                  updatedAt: updated.updatedAt,
                },
              }
            : prev
        );
        setSaveStatus('saved');
        if (options?.showToastOnSuccess) {
          onNotify('Document saved.', 'success');
        }
      } catch (err) {
        setSaveStatus('error');
        onNotify(
          err instanceof Error ? err.message : 'Save failed. Please try again.',
          'danger'
        );
      } finally {
        savingRef.current = false;
        if (queuedSaveRef.current) {
          queuedSaveRef.current = false;
          void performSave();
        }
      }
    },
    [clearAutosaveTimer, currentUser.id, docId, onNotify]
  );

  const scheduleAutosave = useCallback(() => {
    if (!canEditRef.current) return;
    clearAutosaveTimer();
    autosaveTimerRef.current = window.setTimeout(() => {
      void performSave();
    }, AUTOSAVE_DELAY_MS);
  }, [clearAutosaveTimer, performSave]);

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
    setTitle(nextTitle);
    titleValueRef.current = nextTitle;
    if (canEditRef.current) {
      scheduleAutosave();
    }
  };

  const handleEditorUpdate = useCallback(
    (html: string) => {
      contentRef.current = html;
      if (canEditRef.current) {
        scheduleAutosave();
      }
    },
    [scheduleAutosave]
  );

  const handleEditorReady = useCallback((editor: TiptapEditor | null) => {
    editorRef.current = editor;
  }, []);

  const handleBack = async () => {
    if (canEditRef.current) {
      const isDirty =
        titleValueRef.current !== lastSavedRef.current.title ||
        contentRef.current !== lastSavedRef.current.content;
      if (isDirty) {
        await performSave();
      }
    }
    onBack();
  };

  const handleAddShare = async (email: string, role: ShareRole) => {
    const share = await addShare(currentUser.id, docId, email, role);
    setDetail((prev) => {
      if (!prev) return prev;
      const existing = prev.shares.find((s) => s.id === share.id);
      const nextShares = existing
        ? prev.shares.map((s) => (s.id === share.id ? share : s))
        : [...prev.shares, share];
      return { ...prev, shares: nextShares };
    });
    onNotify(
      `Shared with ${share.name} (${role === 'editor' ? 'can edit' : 'view only'}).`,
      'success'
    );
  };

  const handleUpdateShare = async (shareId: string, role: ShareRole) => {
    const updated = await updateShare(currentUser.id, docId, shareId, role);
    setDetail((prev) =>
      prev
        ? {
            ...prev,
            shares: prev.shares.map((s) => (s.id === shareId ? updated : s)),
          }
        : prev
    );
    onNotify(
      `Updated ${updated.name} to ${role === 'editor' ? 'can edit' : 'view only'}.`,
      'success'
    );
  };

  const handleRemoveShare = async (shareId: string) => {
    const target = detail?.shares.find((s) => s.id === shareId);
    await removeShare(currentUser.id, docId, shareId);
    setDetail((prev) =>
      prev
        ? {
            ...prev,
            shares: prev.shares.filter((s) => s.id !== shareId),
          }
        : prev
    );
    if (target) {
      onNotify(`Removed ${target.name} from this document.`, 'default');
    }
  };

  if (loading) {
    return (
      <div>
        <div className="h-14 bg-surface border-b border-line px-4 sm:px-6 flex items-center gap-3">
          <div className="h-8 w-8 rounded-[6px] bg-[#ECEFF4] animate-pulse" />
          <div className="h-4 w-28 rounded-[4px] bg-[#E8ECF2] animate-pulse" />
        </div>
        <Skeleton variant="editor" />
      </div>
    );
  }

  if (errorStatus === 403) {
    return <NoAccess message={errorMessage ?? undefined} onBack={onBack} />;
  }

  if (errorStatus === 404) {
    return <NotFound onBack={onBack} />;
  }

  if (errorStatus !== null || !detail) {
    return (
      <main className="mx-auto max-w-[520px] px-4 py-20 text-center">
        <div className="mx-auto mb-4 h-11 w-11 rounded-[10px] bg-danger-soft text-danger flex items-center justify-center">
          <AlertCircle className="h-5 w-5" aria-hidden="true" />
        </div>
        <h1 className="text-[20px] font-semibold text-ink">Unable to open document</h1>
        <p className="mt-2 text-sm text-ink-muted leading-6">
          {errorMessage ?? 'Something went wrong while loading this document.'}
        </p>
        <div className="mt-6 flex items-center justify-center gap-2.5">
          <Button variant="secondary" onClick={onBack}>
            Back to documents
          </Button>
          <Button variant="primary" onClick={() => void loadDocument()}>
            Retry
          </Button>
        </div>
      </main>
    );
  }

  const accessSummary =
    detail.role === 'owner'
      ? 'Owned by you'
      : detail.role === 'editor'
        ? `Shared by ${detail.owner.name}, can edit`
        : `Shared by ${detail.owner.name}, view only`;

  const editorKey = `${detail.doc.id}:${currentUser.id}`;

  return (
    <div className="min-h-[calc(100vh-56px)] flex flex-col">
      {/* Document sub-header */}
      <div className="sticky top-14 z-20 h-14 bg-surface border-b border-line px-3 sm:px-6 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => void handleBack()}
            aria-label="Back to documents"
            title="Back to documents"
          >
            <ArrowLeft className="h-4 w-4 text-ink" strokeWidth={1.9} />
          </Button>

          <span className="h-5 w-px bg-line shrink-0 hidden sm:inline-block" aria-hidden="true" />

          <div className="flex items-center gap-2.5 min-w-0 flex-wrap">
            <span className="text-[13px] text-ink-muted whitespace-nowrap truncate">
              {accessSummary}
            </span>

            {detail.role === 'viewer' ? (
              <Badge role="viewer" label="View only" />
            ) : saveStatus === 'saving' ? (
              <span
                role="status"
                aria-live="polite"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted bg-[#F0F2F6] px-2.5 py-0.5 rounded-full whitespace-nowrap shrink-0"
              >
                <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
                <span>Saving…</span>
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
            <Button
              variant="primary"
              size="sm"
              onClick={() => setShareOpen(true)}
            >
              <Share2 className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
              <span>Share</span>
            </Button>
          )}
        </div>
      </div>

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
              value={title}
              disabled={!canEdit}
              placeholder="Untitled document"
              onChange={(event) => handleTitleChange(event.target.value.replace(/\n/g, ' '))}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault();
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
            onToolbarStateChange={setToolbarState}
            onEditorReady={handleEditorReady}
          />
        </article>
      </main>

      {isOwner && (
        <ShareModal
          open={shareOpen}
          onClose={() => setShareOpen(false)}
          docTitle={title}
          owner={detail.owner}
          shares={detail.shares}
          onAddShare={handleAddShare}
          onUpdateShare={handleUpdateShare}
          onRemoveShare={handleRemoveShare}
        />
      )}
    </div>
  );
}
