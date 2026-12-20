import { FileQuestion } from 'lucide-react';
import { Button } from '../components/Button';

export interface NotFoundProps {
  onBack: () => void;
}

export function NotFound({ onBack }: NotFoundProps) {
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
        <Button variant="primary" onClick={onBack}>
          Back to documents
        </Button>
      </div>
    </main>
  );
}
