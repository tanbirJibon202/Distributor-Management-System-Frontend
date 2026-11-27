import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="flex flex-col gap-6" aria-busy aria-label="Loading form">
      <div className="flex flex-col gap-2"><Skeleton className="h-7 w-52" /><Skeleton className="h-4 w-96 max-w-full" /></div>
      <Skeleton className="h-[420px] max-w-2xl rounded-xl" />
    </div>
  );
}
