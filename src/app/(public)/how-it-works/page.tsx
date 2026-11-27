import type { Metadata } from "next";
import { CtaBand, PageHero, Section, SectionHeading } from "@/components/site/sections";

export const metadata: Metadata = {
  title: "How it works",
  description: "Follow one order through DMS: taken on credit by a field SR, approved by the branch, dispatched, delivered, and collected through bKash.",
  openGraph: { title: "How an order flows through DMS", url: "/how-it-works" },
};

const STEPS = [
  { who: "Field SR", title: "Take the order at the shop", body: "The SR picks the shop and sees its remaining credit, then adds products from their branch's stock. If the order would exceed the shop's limit, it can't be placed." },
  { who: "System", title: "Reserve stock and credit", body: "In one database transaction, the branch's stock is decremented and the shop's due balance increases — or neither happens. Prices are read from the catalogue, not the phone." },
  { who: "Branch manager", title: "Approve or cancel", body: "The order waits in the manager's approval queue. Approving sends it to the warehouse; cancelling returns the stock and the credit." },
  { who: "Branch manager", title: "Dispatch and deliver", body: "As the order leaves and arrives, the manager moves it along. The SR is emailed at each step, so nobody chases status by phone." },
  { who: "Field SR", title: "Collect through bKash", body: "When the shop pays, the SR opens the order and starts a bKash checkout. After the payer approves, DMS confirms the transaction with bKash itself before crediting the order and reducing the shop's dues." },
  { who: "Head office", title: "See it all reconciled", body: "Collected revenue, outstanding dues and the audit trail update with every step — across every branch." },
];

const FAQ = [
  ["Do shops need to sign in?", "No. Retailers are records with a phone number, route and credit limit. Only staff have accounts."],
  ["Can an SR change prices?", "No. The SR chooses products and quantities; the server prices them. A discount can be proposed and is reviewed when the manager approves."],
  ["What if two SRs order for the same shop at once?", "Credit is checked and reserved in a single statement, so the second order sees the first one's reservation and is refused if it would go over."],
  ["What happens if bKash times out?", "The payment stays pending and is reconciled with bKash later. A timeout is never treated as a failure — that would drop real money."],
  ["Can a paid order be cancelled?", "Refund it first. Refunds go back through bKash with a written reason, then the order can be cancelled."],
  ["How are new staff added?", "A super admin or the branch's manager registers them. The new staff member confirms with a code emailed to them, which creates the account."],
];

export default function HowItWorksPage() {
  return (
    <>
      <PageHero eyebrow="How it works" title="One order, start to finish." description="Here is what happens — and who does it — from the moment an SR walks into a shop to the moment the money is in the account." />
      <Section>
        <ol className="relative flex flex-col gap-8 border-l-2 border-primary/20 pl-8 sm:pl-10">
          {STEPS.map((s, i) => (
            <li key={s.title} className="relative">
              <span className="absolute top-0 -left-[45px] grid size-8 place-items-center rounded-full bg-primary font-heading text-sm font-bold text-primary-foreground ring-4 ring-background sm:-left-[53px]">{i + 1}</span>
              <p className="text-xs font-semibold tracking-wider text-primary uppercase">{s.who}</p>
              <h2 className="mt-1 font-heading text-xl font-bold">{s.title}</h2>
              <p className="mt-2 max-w-2xl text-muted-foreground">{s.body}</p>
            </li>
          ))}
        </ol>
      </Section>
      <div className="bg-muted/30">
        <Section>
          <SectionHeading eyebrow="FAQ" title="Questions distributors ask" />
          <div className="mt-10 grid gap-4 md:grid-cols-2">
            {FAQ.map(([q, a]) => (
              <details key={q} className="group rounded-xl border bg-card p-5 open:shadow-sm">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold outline-none focus-visible:text-primary">
                  {q}
                  <span aria-hidden className="text-xl leading-none text-muted-foreground transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{a}</p>
              </details>
            ))}
          </div>
        </Section>
      </div>
      <CtaBand />
    </>
  );
}
