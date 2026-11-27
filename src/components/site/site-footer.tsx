import Link from "next/link";
import { Logo } from "@/components/shared/logo";

const COLUMNS = [
  { title: "Product", links: [["Features", "/features"], ["How it works", "/how-it-works"], ["Sign in", "/login"]] },
  { title: "Company", links: [["About", "/about"], ["Contact", "/contact"]] },
  { title: "Staff", links: [["Activate account", "/activate"], ["Reset password", "/forgot-password"]] },
] as const;

export function SiteFooter() {
  return (
    <footer className="border-t bg-muted/30">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div className="flex flex-col gap-3">
          <Logo />
          <p className="max-w-xs text-sm text-muted-foreground">
            Credit-based ordering, branch inventory and bKash collections for FMCG and pharmaceutical distributors.
          </p>
        </div>
        {COLUMNS.map((col) => (
          <div key={col.title}>
            <h2 className="text-sm font-semibold">{col.title}</h2>
            <ul className="mt-3 flex flex-col gap-2 text-sm">
              {col.links.map(([label, href]) => (
                <li key={href}><Link href={href} className="text-muted-foreground hover:text-foreground">{label}</Link></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t">
        <p className="mx-auto max-w-6xl px-4 py-5 text-xs text-muted-foreground sm:px-6">
          DMS — Distributor Management System. A full-stack project: Next.js frontend on an Express, PostgreSQL and Prisma API.
        </p>
      </div>
    </footer>
  );
}
