import type { Metadata } from "next";
import { OrderWizard } from "@/components/orders/wizard/order-wizard";
import { PageHeader } from "@/components/shared/page-header";
import { requireSession } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Take an order" };

export default async function NewOrderPage() {
  await requireSession(["FIELD_SR"]);
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Field SR"
        title="Take an order"
        description="Three steps: pick the shop, add products from your branch's stock, then confirm. Your draft is kept if you reload."
      />
      <OrderWizard />
    </div>
  );
}
