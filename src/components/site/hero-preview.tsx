import { Check, Clock, MapPin } from "lucide-react";

/**
 * A static product vignette for the landing page: the order card an SR sees
 * when credit is nearly used up. Built from the same tokens as the app, so it
 * stays accurate in both themes, and marked decorative for screen readers.
 */
export function HeroPreview() {
  return (
    <div aria-hidden className="relative mx-auto w-full max-w-md select-none lg:max-w-none">
      <div className="absolute -inset-6 rounded-[2rem] bg-gradient-to-tr from-primary/25 via-info/15 to-transparent blur-2xl" />
      <div className="relative rounded-2xl border bg-card p-5 shadow-xl">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-muted-foreground">New order · Step 3 of 3</p>
            <p className="font-heading font-bold">Rahim General Store</p>
            <p className="flex items-center gap-1 text-xs text-muted-foreground"><MapPin className="size-3" />Mohammadpur · Abdur Rahim</p>
          </div>
          <span className="rounded-full bg-warning/15 px-2 py-0.5 text-xs font-medium text-warning">96% credit used</span>
        </div>
        <div className="mt-4 h-2 overflow-hidden rounded-full bg-muted"><div className="h-full w-[96%] rounded-full bg-destructive" /></div>
        <ul className="mt-4 divide-y rounded-xl border text-sm">
          {[["Lifebuoy Soap 100g", "24 × ৳32", "৳768.00"], ["Fresh Salt 1kg", "10 × ৳40", "৳400.00"], ["Ispahani Tea 400g", "2 × ৳280", "৳560.00"]].map(([n, q, t]) => (
            <li key={n} className="flex items-center justify-between px-3 py-2.5">
              <span><span className="block font-medium">{n}</span><span className="text-xs text-muted-foreground">{q}</span></span>
              <span className="font-medium tabular-nums">{t}</span>
            </li>
          ))}
        </ul>
        <div className="mt-4 rounded-xl border border-destructive/30 bg-destructive/5 p-3 text-xs text-destructive">
          Order is ৳228.00 over the shop&apos;s remaining credit of ৳1,500.00. Reduce quantities or collect a payment first.
        </div>
      </div>
      <div className="absolute -bottom-6 -left-4 hidden w-56 rounded-xl border bg-card p-3 shadow-lg sm:block">
        <p className="flex items-center gap-1.5 text-xs font-medium text-success"><Check className="size-3.5" />bKash payment verified</p>
        <p className="mt-1 font-heading text-lg font-bold tabular-nums">৳3,500.00</p>
        <p className="text-xs text-muted-foreground">INV-2026-0142 · TrxID 9KQ2X7</p>
      </div>
      <div className="absolute -top-5 -right-3 hidden w-48 rounded-xl border bg-card p-3 shadow-lg sm:block">
        <p className="flex items-center gap-1.5 text-xs font-medium text-warning"><Clock className="size-3.5" />Awaiting approval</p>
        <p className="mt-1 text-sm font-semibold">4 orders · Dhaka Central</p>
      </div>
    </div>
  );
}
