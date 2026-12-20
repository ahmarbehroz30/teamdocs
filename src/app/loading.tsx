import { Skeleton } from '@/components/Skeleton';

export default function DashboardLoading() {
  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col">
      <div className="h-14 bg-surface border-b border-line px-4 sm:px-6 flex items-center justify-between">
        <div className="h-6 w-28 rounded-[6px] bg-[#E8ECF2] animate-pulse motion-reduce:animate-none" />
        <div className="h-8 w-28 rounded-[6px] bg-[#ECEFF4] animate-pulse motion-reduce:animate-none" />
      </div>
      <main className="mx-auto w-full max-w-[960px] px-4 sm:px-6 py-8 sm:py-10">
        <div className="flex items-center justify-between gap-4 mb-6">
          <div className="h-8 w-36 rounded-[6px] bg-[#E8ECF2] animate-pulse motion-reduce:animate-none" />
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-28 rounded-[6px] bg-[#ECEFF4] animate-pulse motion-reduce:animate-none" />
            <div className="h-9 w-32 rounded-[6px] bg-[#E8ECF2] animate-pulse motion-reduce:animate-none" />
          </div>
        </div>
        <div className="h-9 w-full max-w-[360px] rounded-[6px] bg-[#ECEFF4] mb-8 animate-pulse motion-reduce:animate-none" />
        <div className="space-y-9">
          <section>
            <div className="h-5 w-32 rounded-[4px] bg-[#E8ECF2] mb-2.5 animate-pulse motion-reduce:animate-none" />
            <Skeleton variant="rows" count={2} />
          </section>
          <section>
            <div className="h-5 w-36 rounded-[4px] bg-[#E8ECF2] mb-2.5 animate-pulse motion-reduce:animate-none" />
            <Skeleton variant="rows" count={1} />
          </section>
        </div>
      </main>
    </div>
  );
}
