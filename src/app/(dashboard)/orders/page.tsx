import { FilePlus2 } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { OrdersView } from "@/components/orders/orders-view";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { requireSession } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Orders" };

const COPY = {
  SUPER_ADMIN: { title: "All orders", description: "Every order across all branches. Approve, dispatch and deliver, or cancel to release stock and credit." },
  BRANCH_MANAGER: { title: "Orders & approvals", description: "Orders from your branch's SRs. Pending orders already hold stock and credit until you approve or cancel them." },
  FIELD_SR: { title: "My orders", description: "Orders you have taken. Collect outstanding payments through bKash from an order's page." },
} as const;

export default async function OrdersPage() {
  // A Server Component: the heading and the SR-only button are decided here
  // from the cookie, and only the interactive table ships as client code.
  const { role } = await requireSession();
  const copy = COPY[role];
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={copy.title}
        description={copy.description}
        actions={
          role === "FIELD_SR" && (
            <Button asChild><Link href="/sr/new-order"><FilePlus2 /> Take an order</Link></Button>
          )
        }
      />
      <OrdersView />
    </div>
  );
}
