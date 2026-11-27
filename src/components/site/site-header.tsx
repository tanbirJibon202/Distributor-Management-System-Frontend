import { LayoutDashboard, LogIn } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { Logo } from "@/components/shared/logo";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ROLE_HOME } from "@/lib/auth/constants";
import { getSession } from "@/lib/auth/session";
import { MobileNav } from "./mobile-nav";

export const SITE_NAV = [
  { href: "/features", label: "Features" },
  { href: "/how-it-works", label: "How it works" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

/**
 * The only part of the public header that depends on the visitor. It reads a
 * cookie, so it streams in behind Suspense while the rest of the page —
 * navigation, hero, everything — is served from the static shell.
 */
async function AccountButton() {
  const session = await getSession();
  return session ? (
    <Button asChild size="sm"><Link href={ROLE_HOME[session.role]}><LayoutDashboard /> Dashboard</Link></Button>
  ) : (
    <Button asChild size="sm"><Link href="/login"><LogIn /> Sign in</Link></Button>
  );
}

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/65">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-4 sm:px-6">
        <Logo />
        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          {SITE_NAV.map((item) => (
            <Link key={item.href} href={item.href} className="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1.5">
          <ThemeToggle />
          <Suspense fallback={<Skeleton className="h-7 w-24" />}>
            <AccountButton />
          </Suspense>
          <MobileNav items={SITE_NAV} />
        </div>
      </div>
    </header>
  );
}
