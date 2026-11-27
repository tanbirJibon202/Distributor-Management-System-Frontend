import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="flex flex-col gap-6" aria-busy aria-label="Loading products">
      <div className="flex flex-col gap-2"><Skeleton className="h-7 w-52" /><Skeleton className="h-4 w-96 max-w-full" /></div>
      <Skeleton className="h-16 rounded-xl" />
      <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }, (_, i) => <Skeleton key={i} className="aspect-[3/4] rounded-xl" />)}
      </div>
    </div>
  );
}
