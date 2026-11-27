"use client";

import { AlertOctagon, Home, RotateCcw } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

/** Body of every error.tsx boundary: say what happened, offer a retry and a way out. */
export function ErrorScreen({ error, retry, homeHref = "/" }: { error: unknown; retry: () => void; homeHref?: string }) {
  const message = error instanceof Error && error.message ? error.message : "An unexpected error occurred.";
  const digest = error && typeof error === "object" && "digest" in error ? String((error as { digest?: string }).digest) : undefined;

  useEffect(() => {
    console.error(error);
    toast.error("Something went wrong on this page");
  }, [error]);

  return (
    <div role="alert" className="mx-auto flex max-w-lg flex-col items-center gap-5 px-4 py-20 text-center">
      <span className="grid size-16 place-items-center rounded-2xl bg-destructive/10 text-destructive">
        <AlertOctagon className="size-8" aria-hidden />
      </span>
      <div>
        <h1 className="font-heading text-2xl font-bold">This page hit a problem</h1>
        <p className="mt-2 text-muted-foreground">{message}</p>
        {digest && <p className="mt-2 font-mono text-xs text-muted-foreground">Reference: {digest}</p>}
      </div>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Button onClick={() => retry()}><RotateCcw /> Try again</Button>
        <Button asChild variant="outline"><Link href={homeHref}><Home /> Go home</Link></Button>
      </div>
    </div>
  );
}
