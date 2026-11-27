import { PageSkeleton } from "@/components/dashboard/dashboard-skeleton";

export default function Loading() {
  return <PageSkeleton cards={0} rows={10} />;
}
