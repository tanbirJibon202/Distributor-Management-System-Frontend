import type { Metadata } from "next";
import { UsersView } from "@/components/admin/users-view";
import { PageHeader } from "@/components/shared/page-header";
import { requireSession } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Users & roles" };

export default async function UsersPage() {
  await requireSession(["SUPER_ADMIN"]);
  return (
    <div className="flex flex-col gap-6">
      <PageHeader eyebrow="Administration" title="Users & roles" description="Everyone with a DMS account. Promote, move between branches, or deactivate." />
      <UsersView />
    </div>
  );
}
