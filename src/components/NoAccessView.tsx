import Link from 'next/link';
import { Lock } from 'lucide-react';

export interface NoAccessViewProps {
  message?: string;
}

export function NoAccessView({ message }: NoAccessViewProps) {
  return (
    <main className="mx-auto max-w-[460px] px-4 py-24 text-center">
      <div className="mx-auto mb-4 h-11 w-11 rounded-[10px] bg-warn-soft text-warn flex items-center justify-center">
        <Lock className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
      </div>
      <h1 className="text-[20px] font-semibold text-ink tracking-[-0.015em]">
        Access required
      </h1>
      <p className="mt-2 text-sm text-ink-muted leading-6">
        {message ?? "You don't have access to this document. Ask the owner to share it with you."}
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
