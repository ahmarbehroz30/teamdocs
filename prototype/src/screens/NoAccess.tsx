import { Lock } from 'lucide-react';
import { Button } from '../components/Button';

export interface NoAccessProps {
  message?: string;
  onBack: () => void;
}

export function NoAccess({ message, onBack }: NoAccessProps) {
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
        <Button variant="primary" onClick={onBack}>
          Back to documents
        </Button>
      </div>
    </main>
  );
}
