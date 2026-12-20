import { Skeleton } from '@/components/Skeleton';

export default function DocumentLoading() {
  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col">
      <div className="h-14 bg-surface border-b border-line px-4 sm:px-6 flex items-center justify-between">
        <div className="h-6 w-28 rounded-[6px] bg-[#E8ECF2] animate-pulse motion-reduce:animate-none" />
        <div className="h-8 w-28 rounded-[6px] bg-[#ECEFF4] animate-pulse motion-reduce:animate-none" />
      </div>
      <div className="h-14 bg-surface border-b border-line px-4 sm:px-6 flex items-center gap-3">
        <div className="h-8 w-8 rounded-[6px] bg-[#ECEFF4] animate-pulse motion-reduce:animate-none" />
        <div className="h-4 w-36 rounded-[4px] bg-[#E8ECF2] animate-pulse motion-reduce:animate-none" />
      </div>
      <Skeleton variant="editor" />
    </div>
  );
}
