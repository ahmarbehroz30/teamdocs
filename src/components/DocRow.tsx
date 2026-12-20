'use client';

import Link from 'next/link';
import { FileText, Trash2 } from 'lucide-react';
import type { DocSummary } from '@/lib/types';
import { formatRelativeTime } from '@/lib/utils';
import { Avatar } from './Avatar';
import { Badge } from './Badge';

export interface DocRowProps {
  doc: DocSummary;
  section: 'owned' | 'shared';
  href: string;
  onDelete?: (doc: DocSummary) => void;
}

export function DocRow({ doc, section, href, onDelete }: DocRowProps) {
  const displayTitle = doc.title.trim() || 'Untitled document';
  const shareLabel = doc.shareCount === 0 ? null : `Shared with ${doc.shareCount}`;

  return (
    <div className="group relative flex items-center gap-3 hover:bg-[#F6F8FB] focus-within:bg-[#F6F8FB] transition-colors duration-150 before:absolute before:left-0 before:top-2 before:bottom-2 before:w-[3px] before:rounded-full before:bg-accent before:opacity-0 hover:before:opacity-100 focus-within:before:opacity-100 before:transition-opacity">
      <Link
        href={href}
        className="flex flex-1 min-w-0 items-center justify-between gap-4 px-4 py-3.5 text-left focus-visible:outline-offset-[-2px]"
      >
        <div className="flex items-start gap-3 min-w-0 flex-1">
          <FileText
            className="h-[18px] w-[18px] mt-0.5 text-ink-muted shrink-0"
            strokeWidth={1.6}
            aria-hidden="true"
          />
          <div className="min-w-0 flex-1">
            <p className="text-[14px] font-semibold text-ink truncate leading-5 group-hover:text-accent transition-colors">
              {displayTitle}
            </p>
            <p className="text-[13px] text-ink-muted truncate leading-5 mt-0.5">
              {doc.preview || 'No content yet'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3.5 sm:gap-5 shrink-0">
          {section === 'shared' ? (
            <div className="hidden md:flex items-center gap-2 min-w-[104px]">
              <Avatar userId={doc.owner.id} name={doc.owner.name} size="xs" />
              <span className="text-[13px] text-ink-muted truncate">{doc.owner.name}</span>
            </div>
          ) : (
            <span className="hidden md:inline-block text-[13px] text-ink-muted min-w-[92px] text-right tabular-nums whitespace-nowrap">
              {shareLabel ?? ''}
            </span>
          )}

          <div className="hidden sm:flex items-center justify-end min-w-[74px]">
            <Badge role={doc.role} />
          </div>

          <span
            suppressHydrationWarning
            className="text-[13px] text-ink-muted tabular-nums whitespace-nowrap min-w-[76px] text-right"
          >
            {formatRelativeTime(doc.updatedAt)}
          </span>
        </div>
      </Link>

      {section === 'owned' && onDelete && (
        <div className="pr-3 shrink-0">
          <button
            type="button"
            onClick={() => onDelete(doc)}
            aria-label={`Delete ${displayTitle}`}
            title="Delete document"
            className="h-8 w-8 inline-flex items-center justify-center rounded-[6px] text-ink-muted opacity-70 hover:opacity-100 hover:bg-danger-soft hover:text-danger focus-visible:opacity-100 transition-colors duration-150 cursor-pointer"
          >
            <Trash2 className="h-4 w-4" strokeWidth={1.7} />
          </button>
        </div>
      )}
    </div>
  );
}
