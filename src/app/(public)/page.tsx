import { ArrowRight, BadgeCheck, Boxes, Briefcase, CreditCard, FileText, Route, ScrollText, ShieldCheck, Store } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { CtaBand, Section, SectionHeading } from "@/components/site/sections";
import { HeroPreview } from "@/components/site/hero-preview";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = {
  title: { absolute: "DMS — Distributor Management System for FMCG & pharma" },
  description:
    "Take orders on credit from the shop counter, reserve branch stock instantly, approve and dispatch, and collect through bKash — one system for head office, branch managers and field SRs.",
  openGraph: { title: "DMS — run distribution from route to ledger", url: "/" },
};

const ROLES = [
  {
    icon: Route,
    title: "Field sales rep",
    body: "Walks the route with a phone. Picks the shop, sees its remaining credit, adds what's in branch stock, and places the order in three steps. Collects dues through bKash on the spot.",
  },
  {
    icon: Briefcase,
    title: "Branch manager",
    body: "Approves or cancels incoming orders, dispatches and delivers, keeps branch stock right, onboards shops and registers new SRs — confined to their own branch.",
  },
  {
    icon: ShieldCheck,
    title: "Head office",
    body: "Sees every branch at once: collected revenue, outstanding dues, low stock and order flow. Manages the catalogue, people, branches, and the audit trail.",
  },
];

const FEATURES = [
  { icon: CreditCard, title: "Credit limits that hold", body: "Credit is reserved in the same database statement that checks it, so two SRs racing for one shop can't push it over its limit." },
  { icon: Boxes, title: "Stock reserved per branch", body: "Placing an order deducts the branch's stock immediately; cancelling puts it back exactly once." },
  { icon: BadgeCheck, title: "bKash, verified", body: "The browser redirect is never trusted. The server executes and queries the payment with bKash before a taka is credited." },
  { icon: FileText, title: "Invoices on demand", body: "Download any invoice as a PDF, or email it straight to the shop from the order page." },
  { icon: Store, title: "Shops, not accounts", body: "Retailers are business records with a phone, route and credit limit — they never need a login." },
  { icon: ScrollText, title: "Everything audited", body: "Orders, refunds, role changes and stock adjustments are logged with who, when and from which IP." },
];

export default function HomePage() {
  return (
    <>
      <div className="relative overflow-hidden">
        <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(60%_50%_at_70%_0%,color-mix(in_oklch,var(--primary),transparent_85%),transparent)]" />
        <div className="mx-auto grid max-w-6xl items-center gap-14 px-4 pt-14 pb-20 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:pt-20 lg:pb-28">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1 text-xs font-medium text-muted-foreground">
              <span className="size-1.5 rounded-full bg-success" /> Built for FMCG & pharma distributors in Bangladesh
            </p>
            <h1 className="mt-5 font-heading text-4xl leading-[1.08] font-extrabold tracking-tight text-balance sm:text-5xl lg:text-6xl">
              Run distribution from <span className="text-primary">route to ledger</span>.
            </h1>
            <p className="mt-6 max-w-xl text-lg text-muted-foreground text-pretty">
              Your SRs take orders on credit at the shop counter. Stock is reserved at their branch, credit limits are enforced live,
              managers approve and dispatch, and collections settle through bKash — all in one system.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg" className="h-11 px-5"><Link href="/login">Try the live demo <ArrowRight /></Link></Button>
              <Button asChild size="lg" variant="outline" className="h-11 px-5"><Link href="/how-it-works">See how an order flows</Link></Button>
            </div>
            <dl className="mt-10 grid max-w-md grid-cols-3 gap-6">
              {[["3", "roles, one ledger"], ["5", "order stages"], ["0", "spreadsheets"]].map(([n, l]) => (
                <div key={l}><dt className="sr-only">{l}</dt><dd><span className="block font-heading text-3xl font-extrabold">{n}</span><span className="text-sm text-muted-foreground">{l}</span></dd></div>
              ))}
            </dl>
          </div>
          <HeroPreview />
        </div>
      </div>

      <div className="border-y bg-muted/30">
        <Section>
          <SectionHeading eyebrow="Three roles" title="One system, three very different jobs." description="Each role signs in to a workspace built around what they actually do — not one menu with most items greyed out." />
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {ROLES.map((r) => (
              <Card key={r.title} className="gap-4 p-6">
                <span className="grid size-11 place-items-center rounded-xl bg-primary/10 text-primary"><r.icon className="size-5" aria-hidden /></span>
                <h3 className="font-heading text-lg font-bold">{r.title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{r.body}</p>
              </Card>
            ))}
          </div>
        </Section>
      </div>

      <Section>
        <SectionHeading eyebrow="Why DMS" title="The hard parts of distribution, handled correctly." description="Selling on credit only works if the numbers can be trusted. These are the places most systems get wrong." />
        <div className="mt-12 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <div key={f.title} className="flex gap-4">
              <span className="grid size-10 shrink-0 place-items-center rounded-lg border bg-card text-primary"><f.icon className="size-5" aria-hidden /></span>
              <div>
                <h3 className="font-semibold">{f.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{f.body}</p>
              </div>
            </div>
          ))}
        </div>
        <Button asChild variant="link" className="mt-8 px-0"><Link href="/features">Explore every feature <ArrowRight /></Link></Button>
      </Section>

      <CtaBand />
    </>
  );
}
