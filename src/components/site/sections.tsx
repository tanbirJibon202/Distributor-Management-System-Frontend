import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function Section({ children, className, id }: { children: React.ReactNode; className?: string; id?: string }) {
  return (
    <section id={id} className={cn("mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20", className)}>
      {children}
    </section>
  );
}

export function SectionHeading({ eyebrow, title, description, center }: { eyebrow?: string; title: string; description?: string; center?: boolean }) {
  return (
    <div className={cn("max-w-2xl", center && "mx-auto text-center")}>
      {eyebrow && <p className="text-sm font-semibold tracking-wide text-primary">{eyebrow}</p>}
      <h2 className="mt-2 font-heading text-3xl font-extrabold tracking-tight text-balance sm:text-4xl">{title}</h2>
      {description && <p className="mt-4 text-lg text-muted-foreground text-pretty">{description}</p>}
    </div>
  );
}

export function PageHero({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return (
    <div className="relative overflow-hidden border-b bg-gradient-to-b from-accent/60 to-background">
      <div aria-hidden className="absolute inset-0 opacity-[0.35] [background-image:radial-gradient(circle_at_1px_1px,var(--border)_1px,transparent_0)] [background-size:24px_24px]" />
      <div className="relative mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <p className="text-sm font-semibold tracking-wide text-primary">{eyebrow}</p>
        <h1 className="mt-2 max-w-3xl font-heading text-4xl font-extrabold tracking-tight text-balance sm:text-5xl">{title}</h1>
        <p className="mt-5 max-w-2xl text-lg text-muted-foreground text-pretty">{description}</p>
      </div>
    </div>
  );
}

export function CtaBand() {
  return (
    <Section>
      <div className="relative overflow-hidden rounded-3xl bg-primary px-6 py-12 text-primary-foreground sm:px-12 sm:py-16">
        <div aria-hidden className="absolute -top-24 -right-24 size-80 rounded-full bg-primary-foreground/10 blur-2xl" />
        <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="max-w-xl">
            <h2 className="font-heading text-3xl font-extrabold text-balance">See it from every seat.</h2>
            <p className="mt-3 text-primary-foreground/85">
              Sign in as head office, a branch manager or a field SR with one click — each sees a different workspace, built around their job.
            </p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button asChild size="lg" variant="secondary" className="h-11 px-5"><Link href="/login">Try the live demo <ArrowRight /></Link></Button>
            <Button asChild size="lg" variant="ghost" className="h-11 px-5 text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"><Link href="/contact">Talk to us</Link></Button>
          </div>
        </div>
      </div>
    </Section>
  );
}
