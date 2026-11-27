import { CircleSlash, RotateCcw, XCircle } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = { title: "Payment not completed" };

const COPY: Record<string, { title: string; body: string }> = {
  cancel: { title: "Payment cancelled", body: "You left the bKash checkout before paying. Nothing was charged and the order still shows its full balance." },
  failure: { title: "Payment failed", body: "bKash did not complete the transaction, so nothing was charged. You can try again from the order page." },
  error: { title: "We couldn't verify the payment", body: "If money left the wallet, the server reconciles it with bKash automatically — check the order before paying again." },
  missing: { title: "Missing payment details", body: "This page was opened without a bKash payment reference." },
};

async function CancelBody({ searchParams }: { searchParams: PageProps<"/payment/cancel">["searchParams"] }) {
  const q = await searchParams;
  const reason = typeof q.reason === "string" ? q.reason : "cancel";
  const message = typeof q.message === "string" ? q.message : undefined;
  const copy = COPY[reason] ?? COPY.cancel;
  const Icon = reason === "cancel" ? CircleSlash : XCircle;

  return (
    <Card className="items-center gap-5 p-8 text-center">
      <span className="grid size-16 place-items-center rounded-full bg-destructive/10 text-destructive">
        <Icon className="size-9" aria-hidden />
      </span>
      <div>
        <h1 className="font-heading text-2xl font-bold">{copy.title}</h1>
        <p className="mt-1.5 text-sm text-muted-foreground">{copy.body}</p>
        {message && <p className="mt-3 rounded-md bg-muted px-3 py-2 text-xs text-muted-foreground">Gateway said: {message}</p>}
      </div>
      <div className="flex w-full flex-col gap-2 sm:flex-row">
        <Button asChild className="flex-1"><Link href="/orders"><RotateCcw /> Back to orders</Link></Button>
        <Button asChild variant="outline" className="flex-1"><Link href="/">Home</Link></Button>
      </div>
    </Card>
  );
}

export default function PaymentCancelPage(props: PageProps<"/payment/cancel">) {
  return (
    <Suspense fallback={<Skeleton className="h-80 w-full rounded-xl" />}>
      <CancelBody searchParams={props.searchParams} />
    </Suspense>
  );
}
