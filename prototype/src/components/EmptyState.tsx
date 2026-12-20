import type { ReactNode } from 'react';
import { FileText } from 'lucide-react';

export interface EmptyStateProps {
  message: string;
  title?: string;
  icon?: ReactNode;
  action?: ReactNode;
  compact?: boolean;
}

export function EmptyState({
  message,
  title,
  icon,
  action,
  compact = false,
}: EmptyStateProps) {
  return (
    <div
      className={[
        'flex flex-col items-center justify-center text-center px-6',
        compact ? 'py-10' : 'py-16',
      ].join(' ')}
    >
      <div className="mb-3 h-10 w-10 rounded-[8px] bg-[#ECEFF4] text-ink-muted flex items-center justify-center">
        {icon ?? <FileText className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />}
      </div>
      {title && <p className="text-sm font-semibold text-ink mb-1">{title}</p>}
      <p className="text-sm text-ink-muted max-w-[42ch] leading-relaxed">{message}</p>
      {action && <div className="mt-4 flex items-center gap-2.5">{action}</div>}
    </div>
  );
}
