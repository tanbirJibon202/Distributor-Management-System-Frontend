import type { Metadata } from "next";
import { InventoryView } from "@/components/inventory/inventory-view";
import { PageHeader } from "@/components/shared/page-header";
import { requireSession } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Inventory" };

const COPY = {
  SUPER_ADMIN: ["Inventory", "Stock on hand in every branch. Filter by branch, or show only what is running low."],
  BRANCH_MANAGER: ["Branch stock", "What your branch holds. Pending orders have already been deducted; cancelling one puts the stock back."],
  FIELD_SR: ["Branch stock", "What your branch can sell right now. Check here before promising a shop a delivery."],
} as const;

export default async function InventoryPage() {
  const { role } = await requireSession();
  const [title, description] = COPY[role];
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={title} description={description} />
      <InventoryView />
    </div>
  );
}
