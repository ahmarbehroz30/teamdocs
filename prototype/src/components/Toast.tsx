import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import type { ToastItem } from '../lib/types';

export interface ToastProps {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}

export function Toast({ toasts, onDismiss }: ToastProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      aria-atomic="false"
      className="fixed bottom-5 right-5 z-[60] flex flex-col gap-2 max-w-[360px] w-[calc(100vw-2.5rem)] pointer-events-none"
    >
      {toasts.map((toast) => {
        const isSuccess = toast.tone === 'success';
        const isDanger = toast.tone === 'danger';

        return (
          <div
            key={toast.id}
            role={isDanger ? 'alert' : 'status'}
            className={[
              'pointer-events-auto flex items-center gap-2.5 px-3.5 py-2.5 rounded-[8px] border text-sm font-medium td-toast-enter',
              isDanger
                ? 'bg-danger-soft text-danger border-[#ECC8C6]'
                : isSuccess
                  ? 'bg-surface text-ink border-line'
                  : 'bg-surface text-ink border-line',
            ].join(' ')}
            style={{ boxShadow: 'var(--shadow-menu)' }}
          >
            {isDanger ? (
              <AlertCircle className="h-4 w-4 shrink-0 text-danger" aria-hidden="true" />
            ) : isSuccess ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-success" aria-hidden="true" />
            ) : (
              <Info className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
            )}
            <span className="flex-1 min-w-0 leading-5">{toast.message}</span>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
              className="h-6 w-6 -mr-1 inline-flex items-center justify-center rounded-[4px] text-ink-muted hover:text-ink hover:bg-black/5 cursor-pointer shrink-0 transition-colors"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
