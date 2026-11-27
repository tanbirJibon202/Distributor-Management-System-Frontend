import type { Metadata } from "next";
import { RetailerFormDialog } from "@/components/retailers/retailer-form-dialog";
import { RetailersView } from "@/components/retailers/retailers-view";
import { PageHeader } from "@/components/shared/page-header";
import { requireSession } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Retailers" };

export default async function RetailersPage() {
  const { role } = await requireSession();
  const manages = role !== "FIELD_SR";
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={manages ? "Retailers" : "Shops & credit"}
        description={
          manages
            ? "The shops your SRs sell to, with what each owes against its credit limit."
            : "Check a shop's remaining credit before you take its order — the system blocks orders over the limit."
        }
        actions={manages && <RetailerFormDialog />}
      />
      <RetailersView />
    </div>
  );
}
