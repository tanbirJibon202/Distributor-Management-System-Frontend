import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="flex flex-col gap-6" aria-busy aria-label="Loading order form">
      <div className="flex flex-col gap-2"><Skeleton className="h-4 w-20" /><Skeleton className="h-7 w-48" /><Skeleton className="h-4 w-96 max-w-full" /></div>
      <div className="grid grid-cols-3 gap-2">{Array.from({ length: 3 }, (_, i) => <Skeleton key={i} className="h-12" />)}</div>
      <Skeleton className="h-[420px] rounded-xl" />
    </div>
  );
}
