import { Clock, Mail, MapPin } from "lucide-react";
import type { Metadata } from "next";
import { ContactForm } from "@/components/site/contact-form";
import { PageHero, Section } from "@/components/site/sections";
import { CONTACT_EMAIL } from "@/lib/env";

export const metadata: Metadata = {
  title: "Contact",
  description: "Ask about running your distribution business on DMS — credit ordering, branch stock and bKash collections.",
  openGraph: { title: "Contact DMS", url: "/contact" },
};

export default function ContactPage() {
  return (
    <>
      <PageHero eyebrow="Contact" title="Tell us how you distribute today." description="Whether you run one depot or twenty branches, we'd like to hear how your SRs take orders and how you keep track of what shops owe." />
      <Section>
        <div className="grid gap-10 lg:grid-cols-[1fr_340px]">
          <ContactForm to={CONTACT_EMAIL} />
          <aside className="flex flex-col gap-6">
            {[
              { icon: Mail, title: "Email", body: <a href={`mailto:${CONTACT_EMAIL}`} className="text-primary hover:underline">{CONTACT_EMAIL}</a> },
              { icon: MapPin, title: "Based in", body: "Dhaka, Bangladesh" },
              { icon: Clock, title: "Replies", body: "Within one working day, Sunday to Thursday." },
            ].map((x) => (
              <div key={x.title} className="flex gap-4">
                <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary"><x.icon className="size-5" aria-hidden /></span>
                <div><h2 className="font-semibold">{x.title}</h2><p className="mt-0.5 text-sm text-muted-foreground">{x.body}</p></div>
              </div>
            ))}
            <div className="rounded-xl border bg-muted/40 p-5 text-sm">
              <p className="font-semibold">Want to look around first?</p>
              <p className="mt-1 text-muted-foreground">The <a href="/login" className="text-primary hover:underline">live demo</a> has one-click sign-in for all three roles.</p>
            </div>
          </aside>
        </div>
      </Section>
    </>
  );
}
