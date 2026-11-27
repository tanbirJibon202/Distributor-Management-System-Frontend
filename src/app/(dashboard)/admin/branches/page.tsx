import type { Metadata } from "next";
import { BranchesView } from "@/components/admin/branches-view";
import { PageHeader } from "@/components/shared/page-header";
import { requireSession } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Branches" };

export default async function BranchesPage() {
  await requireSession(["SUPER_ADMIN"]);
  return (
    <div className="flex flex-col gap-6">
      <PageHeader eyebrow="Administration" title="Branches" description="Warehouses, depots and sales branches. Stock, managers and SRs all belong to one." />
      <BranchesView />
    </div>
  );
}
