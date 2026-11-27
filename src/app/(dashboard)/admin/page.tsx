import type { Metadata } from "next";
import { AdminOverview } from "@/components/dashboard/admin-overview";
import { PageHeader } from "@/components/shared/page-header";
import { requireSession } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Head office dashboard" };

export default async function AdminPage() {
  await requireSession(["SUPER_ADMIN"]);
  return (
    <div className="flex flex-col gap-6">
      <PageHeader eyebrow="Super admin" title="Head office dashboard" description="Revenue, dues, stock and order flow across every branch." />
      <AdminOverview />
    </div>
  );
}
