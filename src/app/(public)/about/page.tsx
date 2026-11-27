import { Code2, Database, Layers, Lock } from "lucide-react";
import type { Metadata } from "next";
import { CtaBand, PageHero, Section, SectionHeading } from "@/components/site/sections";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "About",
  description: "Why DMS exists: the way FMCG and pharmaceutical distribution actually works in Bangladesh, and the engineering principles behind the system.",
  openGraph: { title: "About DMS", url: "/about" },
};

const PRINCIPLES = [
  { icon: Lock, title: "The server decides money", body: "Prices, totals and credit are computed on the server. No client — not even ours — can dictate what an order costs." },
  { icon: Database, title: "Correct under concurrency", body: "Stock and credit are checked and changed in one statement, so simultaneous orders can't oversell or overspend." },
  { icon: Layers, title: "Every role, its own tool", body: "An SR, a manager and head office need different screens. Permissions are enforced at the route, in the interface, and again at the API." },
  { icon: Code2, title: "Nothing faked", body: "Every screen reads live data from the API. Payments go through the real bKash sandbox and are verified server-side." },
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="About"
        title="Built for how distribution actually works here."
        description="A field sales representative walks a route, takes orders from shops on credit, and the distributor collects the money later. DMS is the system of record for that — not an online shop with a cart bolted on."
      />
      <Section>
        <div className="grid gap-12 lg:grid-cols-2">
          <div className="flex flex-col gap-5 text-muted-foreground">
            <SectionHeading title="The problem" />
            <p>
              Most FMCG and pharmaceutical distributors in Bangladesh still run on order pads, phone calls and spreadsheets. An SR promises a delivery without knowing
              whether the branch has the stock. A shop keeps ordering long after it should have hit its credit limit. Head office learns what was sold — and what is
              owed — days later.
            </p>
            <p>
              DMS puts the whole cycle in one place: the catalogue, the stock in each branch, every shop&apos;s credit limit, and the orders moving between them. The SR
              sees the truth at the shop counter; the manager sees what needs approving; head office sees the whole network.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {PRINCIPLES.map((p) => (
              <Card key={p.title} className="gap-3 p-5">
                <p.icon className="size-5 text-primary" aria-hidden />
                <h3 className="font-semibold">{p.title}</h3>
                <p className="text-sm text-muted-foreground">{p.body}</p>
              </Card>
            ))}
          </div>
        </div>
      </Section>
      <div className="border-y bg-muted/30">
        <Section className="py-14">
          <SectionHeading eyebrow="Under the hood" title="The stack" />
          <dl className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ["Frontend", "Next.js App Router, TypeScript, Tailwind CSS, shadcn/ui, TanStack Query, Zustand"],
              ["Backend", "Node.js, Express 5, TypeScript, Zod validation"],
              ["Data", "PostgreSQL with Prisma, Redis for caching, OTPs and rate limits"],
              ["Integrations", "bKash tokenized checkout, Cloudinary images, SMTP email, PDF invoices"],
            ].map(([k, v]) => (
              <div key={k}><dt className="font-semibold">{k}</dt><dd className="mt-1 text-sm text-muted-foreground">{v}</dd></div>
            ))}
          </dl>
        </Section>
      </div>
      <CtaBand />
    </>
  );
}
