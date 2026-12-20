'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { AlertCircle } from 'lucide-react';
import { Button } from '@/components/Button';

export default function DocumentError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Document page error:', error);
  }, [error]);

  return (
    <main className="min-h-screen bg-canvas flex items-center justify-center px-4 py-16">
      <div className="max-w-[460px] text-center">
        <div className="mx-auto mb-4 h-11 w-11 rounded-[10px] bg-danger-soft text-danger flex items-center justify-center">
          <AlertCircle className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
        </div>
        <h1 className="text-[20px] font-semibold text-ink tracking-[-0.015em]">
          Unable to open document
        </h1>
        <p className="mt-2 text-sm text-ink-muted leading-6">
          Something went wrong while loading this document. Try again or return to your list.
        </p>
        <div className="mt-6 flex items-center justify-center gap-2.5">
          <Link
            href="/"
            className="inline-flex items-center justify-center h-9 px-3.5 rounded-[6px] bg-surface text-ink border border-line hover:bg-[#F7F9FB] text-sm font-medium transition-colors duration-150"
          >
            Back to documents
          </Link>
          <Button variant="primary" onClick={reset}>
            Retry
          </Button>
        </div>
      </div>
    </main>
  );
}
