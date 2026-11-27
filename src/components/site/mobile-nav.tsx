"use client";

import { Menu } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Logo } from "@/components/shared/logo";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

export function MobileNav({ items }: { items: { href: string; label: string }[] }) {
  const [open, setOpen] = useState(false);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="md:hidden" aria-label="Open menu"><Menu /></Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-72">
        <SheetHeader><SheetTitle className="sr-only">Menu</SheetTitle><Logo /></SheetHeader>
        <nav aria-label="Mobile" className="flex flex-col gap-1 px-4">
          <Link href="/" onClick={() => setOpen(false)} className="rounded-lg px-3 py-2.5 font-medium hover:bg-muted">Home</Link>
          {items.map((i) => (
            <Link key={i.href} href={i.href} onClick={() => setOpen(false)} className="rounded-lg px-3 py-2.5 font-medium hover:bg-muted">{i.label}</Link>
          ))}
          <Link href="/login" onClick={() => setOpen(false)} className="mt-2 rounded-lg bg-primary px-3 py-2.5 text-center font-medium text-primary-foreground">Sign in</Link>
        </nav>
      </SheetContent>
    </Sheet>
  );
}
