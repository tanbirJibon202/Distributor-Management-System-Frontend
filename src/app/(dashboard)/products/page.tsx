import type { Metadata } from "next";
import { ProductsView } from "@/components/products/products-view";
import { PageHeader } from "@/components/shared/page-header";
import { requireSession } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Products" };

export default async function ProductsPage() {
  const { role } = await requireSession();
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={role === "SUPER_ADMIN" ? "Product catalogue" : "Catalogue"}
        description={
          role === "SUPER_ADMIN"
            ? "One catalogue shared by every branch. Prices set here are what new orders are charged."
            : "Everything the distributor sells, with current prices. Stock levels are on the Inventory page."
        }
      />
      <ProductsView />
    </div>
  );
}
