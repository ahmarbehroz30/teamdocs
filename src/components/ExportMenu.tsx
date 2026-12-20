'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { ChevronDown, Download, FileText, Printer } from 'lucide-react';
import { Button } from './Button';

export interface ExportMenuProps {
  docId: string;
}

const ITEM_CLASS =
  'flex w-full items-start gap-3 rounded-[6px] px-2.5 py-2 text-left hover:bg-[#F2F5F8] focus-visible:bg-[#F2F5F8] cursor-pointer transition-colors';

export function ExportMenu({ docId }: ExportMenuProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();
  const id = encodeURIComponent(docId);

  useEffect(() => {
    if (!open) return;
    const handlePointer = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener('mousedown', handlePointer);
    document.addEventListener('keydown', handleKey);
    rootRef.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus();
    return () => {
      document.removeEventListener('mousedown', handlePointer);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  const handleMenuKeyDown = (event: React.KeyboardEvent) => {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    const items = Array.from(
      rootRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? []
    );
    const index = items.indexOf(document.activeElement as HTMLElement);
    const next = event.key === 'ArrowDown' ? index + 1 : index - 1;
    items[(next + items.length) % items.length]?.focus();
  };

  return (
    <div ref={rootRef} className="relative">
      <Button
        ref={triggerRef}
        variant="secondary"
        size="sm"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => setOpen((value) => !value)}
      >
        <Download className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
        <span>Export</span>
        <ChevronDown className="h-3 w-3 text-ink-muted" aria-hidden="true" />
      </Button>

      {open && (
        <div
          id={menuId}
          role="menu"
          aria-label="Export document"
          onKeyDown={handleMenuKeyDown}
          className="td-menu-enter absolute right-0 top-full z-30 mt-1.5 w-[272px] rounded-[12px] border border-line bg-surface p-1.5"
          style={{ boxShadow: 'var(--shadow-menu)' }}
        >
          <a
            role="menuitem"
            href={`/docs/${id}/print`}
            target="_blank"
            rel="noopener"
            onClick={() => setOpen(false)}
            className={ITEM_CLASS}
          >
            <Printer className="mt-0.5 h-4 w-4 shrink-0 text-ink-muted" strokeWidth={1.8} aria-hidden="true" />
            <span>
              <span className="block text-sm font-medium text-ink">Download as PDF</span>
              <span className="block text-xs leading-4 text-ink-muted">
                Opens a print view. Choose “Save as PDF” in the print dialog.
              </span>
            </span>
          </a>
          <a
            role="menuitem"
            href={`/api/documents/${id}/export?format=md`}
            download
            onClick={() => setOpen(false)}
            className={ITEM_CLASS}
          >
            <FileText className="mt-0.5 h-4 w-4 shrink-0 text-ink-muted" strokeWidth={1.8} aria-hidden="true" />
            <span>
              <span className="block text-sm font-medium text-ink">Download as Markdown</span>
              <span className="block text-xs leading-4 text-ink-muted">A .md file named after the title.</span>
            </span>
          </a>
        </div>
      )}
    </div>
  );
}
