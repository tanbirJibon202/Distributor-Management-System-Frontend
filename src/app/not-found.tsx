import { ArrowLeft, Compass } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/shared/logo";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main id="main" className="flex flex-1 flex-col">
      <header className="flex h-16 items-center px-4 sm:px-8"><Logo /></header>
      <div className="mx-auto flex max-w-lg flex-1 flex-col items-center justify-center gap-6 px-4 py-16 text-center">
        <div className="relative">
          <span className="font-heading text-[7rem] leading-none font-extrabold text-primary/15 sm:text-[9rem]">404</span>
          <span className="absolute inset-0 grid place-items-center"><Compass className="size-14 text-primary" aria-hidden /></span>
        </div>
        <div>
          <h1 className="font-heading text-2xl font-bold">This route isn&apos;t on the map</h1>
          <p className="mt-2 text-muted-foreground">The page you were looking for doesn&apos;t exist, or it was moved. Check the address, or head back.</p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Button asChild><Link href="/"><ArrowLeft /> Back to home</Link></Button>
          <Button asChild variant="outline"><Link href="/login">Sign in</Link></Button>
        </div>
      </div>
    </main>
  );
}
