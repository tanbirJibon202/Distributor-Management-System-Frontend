import { CheckCircle2 } from "lucide-react";
import { Logo } from "@/components/shared/logo";
import { ThemeToggle } from "@/components/shared/theme-toggle";

const points = [
  "Orders on credit with live limit checks",
  "Stock reserved per branch the moment an order is taken",
  "Collections settled through bKash, verified server-side",
];

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-svh lg:grid-cols-[1fr_minmax(0,560px)] xl:grid-cols-[1fr_minmax(0,620px)]">
      <aside className="relative hidden overflow-hidden bg-primary text-primary-foreground lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div aria-hidden className="absolute inset-0 opacity-[0.12] [background-image:radial-gradient(circle_at_1px_1px,currentColor_1px,transparent_0)] [background-size:22px_22px]" />
        <div aria-hidden className="absolute -right-40 -bottom-40 size-[520px] rounded-full bg-primary-foreground/10 blur-3xl" />
        <Logo className="relative [&_span]:text-primary-foreground [&_rect]:fill-primary-foreground [&_path]:stroke-primary [&_circle]:fill-primary" />
        <div className="relative max-w-md">
          <h2 className="font-heading text-4xl leading-tight font-extrabold text-balance">
            From the shop counter to the ledger, in one system.
          </h2>
          <ul className="mt-8 flex flex-col gap-4">
            {points.map((p) => (
              <li key={p} className="flex items-start gap-3 text-primary-foreground/90">
                <CheckCircle2 className="mt-0.5 size-5 shrink-0" aria-hidden />
                {p}
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-sm text-primary-foreground/70">Built for FMCG & pharmaceutical distributors in Bangladesh.</p>
      </aside>
      <div className="flex flex-col">
        <header className="flex h-16 items-center justify-between px-4 sm:px-8">
          <Logo className="lg:invisible" />
          <ThemeToggle />
        </header>
        <main id="main" className="flex flex-1 items-start justify-center px-4 pt-4 pb-12 sm:items-center sm:px-8">
          <div className="w-full max-w-md">{children}</div>
        </main>
      </div>
    </div>
  );
}
