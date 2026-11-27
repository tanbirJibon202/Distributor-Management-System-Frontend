import type { Metadata } from "next";
import { ManagerOverview } from "@/components/dashboard/manager-overview";
import { PageHeader } from "@/components/shared/page-header";
import { requireSession } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Branch dashboard" };

export default async function ManagerPage() {
  await requireSession(["BRANCH_MANAGER"]);
  return (
    <div className="flex flex-col gap-6">
      <PageHeader eyebrow="Branch manager" title="Branch dashboard" description="What needs your approval, what is running low, and how the branch is selling." />
      <ManagerOverview />
    </div>
  );
}
