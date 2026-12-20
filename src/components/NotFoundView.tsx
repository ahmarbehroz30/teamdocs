import Link from 'next/link';
import { FileQuestion } from 'lucide-react';

export function NotFoundView() {
  return (
    <main className="mx-auto max-w-[460px] px-4 py-24 text-center">
      <div className="mx-auto mb-4 h-11 w-11 rounded-[10px] bg-[#ECEFF4] text-ink-muted flex items-center justify-center">
        <FileQuestion className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
      </div>
      <h1 className="text-[20px] font-semibold text-ink tracking-[-0.015em]">
        Page not found
      </h1>
      <p className="mt-2 text-sm text-ink-muted leading-6">
        We couldn’t find that document. It may have been deleted or the link may be incorrect.
      </p>
      <div className="mt-6">
        <Link
          href="/"
          className="inline-flex items-center justify-center h-9 px-3.5 rounded-[6px] bg-accent text-white hover:bg-accent-hover text-sm font-medium transition-colors duration-150"
        >
          Back to documents
        </Link>
      </div>
    </main>
  );
}
