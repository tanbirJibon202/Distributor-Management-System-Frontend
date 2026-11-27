import { Skeleton } from "@/components/ui/skeleton";

/** Shell-shaped placeholder: sidebar, top bar and a content area. */
export function DashboardSkeleton() {
  return (
    <div className="flex min-h-svh w-full" aria-busy aria-label="Loading your workspace">
      <div className="hidden w-64 shrink-0 flex-col border-r bg-sidebar lg:flex">
        <div className="flex h-16 items-center gap-2.5 border-b px-4">
          <Skeleton className="size-8 rounded-lg" />
          <Skeleton className="h-4 w-24" />
        </div>
        <div className="flex flex-col gap-2 p-4">
          {Array.from({ length: 8 }, (_, i) => (
            <Skeleton key={i} className="h-8 w-full" />
          ))}
        </div>
      </div>
      <div className="flex flex-1 flex-col">
        <div className="flex h-16 items-center justify-end gap-2 border-b px-6">
          <Skeleton className="size-8 rounded-full" />
          <Skeleton className="h-8 w-32" />
        </div>
        <div className="p-6 lg:p-8">
          <PageSkeleton />
        </div>
      </div>
    </div>
  );
}

/** Page-body placeholder used by the dashboard routes' loading.tsx files. */
export function PageSkeleton({ cards = 4, rows = 7 }: { cards?: number; rows?: number }) {
  return (
    <div className="flex flex-col gap-6" aria-busy aria-label="Loading">
      <div className="flex flex-col gap-2">
        <Skeleton className="h-7 w-56" />
        <Skeleton className="h-4 w-80 max-w-full" />
      </div>
      {cards > 0 && (
        <div className="grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: cards }, (_, i) => (
            <Skeleton key={i} className="h-[108px] rounded-xl" />
          ))}
        </div>
      )}
      <div className="rounded-xl border">
        <div className="flex gap-3 border-b p-4">
          <Skeleton className="h-9 w-64" />
          <Skeleton className="h-9 w-32" />
        </div>
        {Array.from({ length: rows }, (_, i) => (
          <div key={i} className="flex items-center gap-4 border-b px-4 py-3.5 last:border-0">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-4 flex-1" />
            <Skeleton className="hidden h-4 w-24 sm:block" />
            <Skeleton className="h-5 w-20 rounded-full" />
          </div>
        ))}
      </div>
    </div>
  );
}
