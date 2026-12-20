export interface SkeletonProps {
  variant?: 'rows' | 'editor';
  count?: number;
}

export function Skeleton({ variant = 'rows', count = 3 }: SkeletonProps) {
  if (variant === 'editor') {
    return (
      <div
        aria-label="Loading document"
        role="status"
        className="mx-auto w-full max-w-[816px] px-4 py-8 sm:px-6"
      >
        <div className="teamdocs-sheet px-8 py-12 sm:px-[72px] sm:py-[68px]">
          <div className="h-9 w-2/3 rounded-[4px] bg-[#E8ECF2] mb-10 animate-pulse motion-reduce:animate-none" />
          <div className="space-y-3.5 max-w-[68ch]">
            <div className="h-4 w-full rounded-[4px] bg-[#ECEFF4] animate-pulse motion-reduce:animate-none" />
            <div className="h-4 w-11/12 rounded-[4px] bg-[#ECEFF4] animate-pulse motion-reduce:animate-none" />
            <div className="h-4 w-4/5 rounded-[4px] bg-[#ECEFF4] animate-pulse motion-reduce:animate-none" />
            <div className="pt-4 h-6 w-2/5 rounded-[4px] bg-[#E8ECF2] animate-pulse motion-reduce:animate-none" />
            <div className="h-4 w-full rounded-[4px] bg-[#ECEFF4] animate-pulse motion-reduce:animate-none" />
            <div className="h-4 w-5/6 rounded-[4px] bg-[#ECEFF4] animate-pulse motion-reduce:animate-none" />
            <div className="h-4 w-3/4 rounded-[4px] bg-[#ECEFF4] animate-pulse motion-reduce:animate-none" />
          </div>
        </div>
        <span className="sr-only">Loading document…</span>
      </div>
    );
  }

  return (
    <div
      aria-label="Loading documents"
      role="status"
      className="divide-y divide-line border-t border-b border-line bg-surface rounded-[4px]"
    >
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="flex items-center justify-between gap-4 px-4 py-3.5">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <div className="h-5 w-5 rounded-[4px] bg-[#E8ECF2] shrink-0 animate-pulse motion-reduce:animate-none" />
            <div className="min-w-0 flex-1 space-y-2">
              <div className="h-4 w-48 max-w-[60%] rounded-[4px] bg-[#E8ECF2] animate-pulse motion-reduce:animate-none" />
              <div className="h-3.5 w-80 max-w-[85%] rounded-[4px] bg-[#F0F2F6] animate-pulse motion-reduce:animate-none" />
            </div>
          </div>
          <div className="hidden sm:flex items-center gap-4 shrink-0">
            <div className="h-5 w-16 rounded-full bg-[#ECEFF4] animate-pulse motion-reduce:animate-none" />
            <div className="h-3.5 w-16 rounded-[4px] bg-[#F0F2F6] animate-pulse motion-reduce:animate-none" />
          </div>
        </div>
      ))}
      <span className="sr-only">Loading documents…</span>
    </div>
  );
}
