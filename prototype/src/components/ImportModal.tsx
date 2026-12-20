import { useEffect, useRef, useState, type DragEvent } from 'react';
import { AlertCircle, Upload } from 'lucide-react';
import { validateImportFile } from '../lib/utils';
import { Button } from './Button';
import { Modal } from './Modal';

export interface ImportModalProps {
  open: boolean;
  onClose: () => void;
  onImport: (file: File) => Promise<void>;
}

export function ImportModal({ open, onClose, onImport }: ImportModalProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [importing, setImporting] = useState(false);
  const [selectedName, setSelectedName] = useState<string | null>(null);

  useEffect(() => {
    if (!open) {
      setDragging(false);
      setError(null);
      setImporting(false);
      setSelectedName(null);
      if (inputRef.current) {
        inputRef.current.value = '';
      }
    }
  }, [open]);

  const handleFile = async (file: File) => {
    setError(null);
    const check = validateImportFile(file);
    if (!check.valid) {
      setError(
        check.error ??
          "That file type isn't supported. Upload a .txt, .md or .docx file under 2 MB."
      );
      setSelectedName(null);
      if (inputRef.current) {
        inputRef.current.value = '';
      }
      return;
    }

    setSelectedName(file.name);
    setImporting(true);
    try {
      await onImport(file);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "That file type isn't supported. Upload a .txt, .md or .docx file under 2 MB.";
      setError(message);
      setImporting(false);
      setSelectedName(null);
      if (inputRef.current) {
        inputRef.current.value = '';
      }
    }
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setDragging(false);
    if (importing) return;

    const file = event.dataTransfer.files?.[0];
    if (file) {
      void handleFile(file);
    }
  };

  return (
    <Modal
      open={open}
      onClose={() => {
        if (!importing) onClose();
      }}
      title="Import file"
      description="Create a new document from an existing file on your computer."
      maxWidthClass="max-w-[460px]"
    >
      <div
        onDragOver={(event) => {
          event.preventDefault();
          if (!importing) setDragging(true);
        }}
        onDragLeave={(event) => {
          event.preventDefault();
          setDragging(false);
        }}
        onDrop={handleDrop}
        className={[
          'rounded-[8px] border border-dashed px-6 py-10 text-center transition-colors duration-150',
          dragging
            ? 'border-accent bg-accent-soft/60'
            : error
              ? 'border-[#D99A96] bg-[#FDF7F7]'
              : 'border-[#C5CDD9] bg-[#F8FAFC]',
        ].join(' ')}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".txt,.md,.docx"
          aria-label="Choose a file to import"
          className="sr-only"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) {
              void handleFile(file);
            }
          }}
        />

        <div className="mx-auto mb-3 h-10 w-10 rounded-[8px] bg-surface border border-line flex items-center justify-center text-accent">
          <Upload className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
        </div>

        {importing ? (
          <div className="space-y-1">
            <p className="text-sm font-medium text-ink">Importing {selectedName}…</p>
            <p className="text-xs text-ink-muted">Converting content into a new document.</p>
          </div>
        ) : (
          <>
            <p className="text-sm font-medium text-ink">
              Drag a file here, or choose one from your computer
            </p>
            <p className="mt-1 text-[13px] text-ink-muted">
              Supported: .txt, .md, .docx, up to 2 MB
            </p>
            <div className="mt-4">
              <Button
                variant="secondary"
                onClick={() => inputRef.current?.click()}
              >
                Choose file
              </Button>
            </div>
          </>
        )}
      </div>

      {error && (
        <p
          role="alert"
          className="mt-3 flex items-start gap-2 rounded-[6px] bg-danger-soft text-danger px-3 py-2 text-[13px] leading-5"
        >
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}

      <div className="mt-5 flex justify-end">
        <Button variant="secondary" disabled={importing} onClick={onClose}>
          Cancel
        </Button>
      </div>
    </Modal>
  );
}
