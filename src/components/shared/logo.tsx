import Link from "next/link";
import { cn } from "@/lib/utils";

/** The DMS mark: three stacked route lines converging on a depot. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={cn("size-8", className)}>
      <rect width="32" height="32" rx="9" className="fill-primary" />
      <path d="M8 10.5h9.5a5.5 5.5 0 0 1 0 11H8" className="stroke-primary-foreground" strokeWidth="2.6" fill="none" strokeLinecap="round" />
      <path d="M8 16h8" className="stroke-primary-foreground/70" strokeWidth="2.6" strokeLinecap="round" />
      <circle cx="23.5" cy="16" r="2.2" className="fill-primary-foreground" />
    </svg>
  );
}

export function Logo({ href = "/", className, compact }: { href?: string; className?: string; compact?: boolean }) {
  return (
    <Link href={href} className={cn("flex items-center gap-2.5 rounded-lg focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none", className)} aria-label="DMS home">
      <LogoMark />
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className="font-heading text-base font-extrabold tracking-tight">DMS</span>
          <span className="text-[10px] font-medium tracking-wide text-muted-foreground uppercase">Distributor Suite</span>
        </span>
      )}
    </Link>
  );
}
