import type { Metadata } from "next";
import { SrOverview } from "@/components/dashboard/sr-overview";
import { PageHeader } from "@/components/shared/page-header";
import { requireSession } from "@/lib/auth/session";

export const metadata: Metadata = { title: "My dashboard" };

export default async function SrPage() {
  await requireSession(["FIELD_SR"]);
  return (
    <div className="flex flex-col gap-6">
      <PageHeader eyebrow="Field SR" title="My dashboard" description="Your orders, sales and collections at a glance." />
      <SrOverview />
    </div>
  );
}
