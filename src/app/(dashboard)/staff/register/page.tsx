import type { Metadata } from "next";
import { PageHeader } from "@/components/shared/page-header";
import { RegisterStaffForm } from "@/components/staff/register-staff-form";
import { requireSession } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Register staff" };

export default async function RegisterStaffPage() {
  const { role } = await requireSession(["SUPER_ADMIN", "BRANCH_MANAGER"]);
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={role === "BRANCH_MANAGER" ? "Register a field SR" : "Register staff"}
        description="There is no public sign-up: staff accounts are created here and confirmed by the person through a code sent to their email."
      />
      <RegisterStaffForm />
    </div>
  );
}
