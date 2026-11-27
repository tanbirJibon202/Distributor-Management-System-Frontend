import { BadgeCheck, BarChart3, Boxes, Building2, ClipboardCheck, CreditCard, FileText, KeyRound, Mail, PackageSearch, ScrollText, Smartphone, Undo2, Users } from "lucide-react";
import type { Metadata } from "next";
import { CtaBand, PageHero, Section } from "@/components/site/sections";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Features",
  description: "Credit-limited ordering, per-branch stock, bKash collections with server-side verification, PDF invoices, role-based workspaces and a full audit trail.",
  openGraph: { title: "DMS features", url: "/features" },
};

const GROUPS = [
  {
    title: "Ordering on credit",
    items: [
      { icon: Smartphone, title: "Three-step order wizard", body: "Shop → products → review. Works one-handed on a phone and keeps the draft if the connection drops." },
      { icon: CreditCard, title: "Live credit limits", body: "Every shop has a limit shared across branches. The wizard shows what's left; the server refuses anything over it." },
      { icon: PackageSearch, title: "Server-side pricing", body: "The SR sends products and quantities, never prices. Unit price and totals come from the catalogue at the moment of ordering." },
    ],
  },
  {
    title: "Fulfilment & stock",
    items: [
      { icon: ClipboardCheck, title: "Approval workflow", body: "Pending → approved → dispatched → delivered, with only valid transitions offered. Cancelling releases stock and credit exactly once." },
      { icon: Boxes, title: "Per-branch inventory", body: "Stock is held per branch and reserved when an order is placed. Managers adjust it with a reason, and every change is audited." },
      { icon: Building2, title: "Branches & depots", body: "Central warehouses, depots and sales branches share one catalogue and one shop list, each with its own stock." },
    ],
  },
  {
    title: "Getting paid",
    items: [
      { icon: BadgeCheck, title: "bKash tokenized checkout", body: "Collect an order's balance through bKash. The callback is only a hint — the server confirms with bKash before crediting." },
      { icon: Undo2, title: "Audited refunds", body: "Managers can reverse a settled payment through the gateway with a written reason; the shop's due balance moves back automatically." },
      { icon: FileText, title: "PDF invoices", body: "Every order has an invoice you can download or email to the shop in one click." },
    ],
  },
  {
    title: "Control & oversight",
    items: [
      { icon: BarChart3, title: "Role dashboards", body: "Head office sees revenue, dues and low stock across the network; managers see their queue; SRs see their own sales." },
      { icon: Users, title: "Staff by invitation", body: "No public sign-up. Admins and managers register staff, who confirm their email with a one-time code." },
      { icon: ScrollText, title: "Audit log", body: "Who did what, when, and from where — orders, payments, refunds, role changes and stock adjustments." },
      { icon: KeyRound, title: "Session security", body: "Short-lived access tokens, an httpOnly refresh cookie, and sign-out that revokes every device." },
      { icon: Mail, title: "Notifications", body: "SRs are emailed when a manager approves, dispatches or cancels their order; staff are told when their role changes." },
    ],
  },
];

export default function FeaturesPage() {
  return (
    <>
      <PageHero eyebrow="Features" title="Everything between the shop counter and the ledger." description="DMS covers the full order-to-cash cycle of a distributor that sells on credit — and is strict about the parts where money and stock change hands." />
      {GROUPS.map((g, gi) => (
        <div key={g.title} className={gi % 2 ? "bg-muted/30" : undefined}>
          <Section className="py-14 sm:py-16">
            <h2 className="font-heading text-2xl font-bold">{g.title}</h2>
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {g.items.map((f) => (
                <Card key={f.title} className="gap-3 p-6">
                  <span className="grid size-10 place-items-center rounded-lg bg-primary/10 text-primary"><f.icon className="size-5" aria-hidden /></span>
                  <h3 className="font-semibold">{f.title}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">{f.body}</p>
                </Card>
              ))}
            </div>
          </Section>
        </div>
      ))}
      <CtaBand />
    </>
  );
}
