'use client';

import { useEffect } from 'react';
import { Printer } from 'lucide-react';

/** Opens the browser print dialog once the page has rendered, and offers a manual button. */
export function PrintTrigger() {
  useEffect(() => {
    const timer = window.setTimeout(() => window.print(), 300);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div className="print-hide sticky top-0 z-10 bg-surface border-b border-line">
      <div className="mx-auto max-w-[816px] px-4 h-14 flex items-center justify-between gap-3">
        <p className="text-sm text-ink-muted">
          In the print dialog, choose <span className="font-medium text-ink">Save as PDF</span> as the destination.
        </p>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex h-8 items-center gap-1.5 rounded-[6px] bg-accent px-3 text-[13px] font-medium text-white hover:bg-accent-hover cursor-pointer transition-colors"
        >
          <Printer className="h-3.5 w-3.5" aria-hidden="true" />
          Print again
        </button>
      </div>
    </div>
  );
}
