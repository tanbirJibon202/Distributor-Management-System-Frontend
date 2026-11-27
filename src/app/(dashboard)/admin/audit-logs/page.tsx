import type { Metadata } from "next";
import { AuditView } from "@/components/admin/audit-view";
import { PageHeader } from "@/components/shared/page-header";
import { requireSession } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Audit log" };

export default async function AuditLogsPage() {
  await requireSession(["SUPER_ADMIN"]);
  return (
    <div className="flex flex-col gap-6">
      <PageHeader eyebrow="Reports" title="Audit log" description="Every order, payment, refund, role change and stock adjustment — who did it, when, and from which IP." />
      <AuditView />
    </div>
  );
}
