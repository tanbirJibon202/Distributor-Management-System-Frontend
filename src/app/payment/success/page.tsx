import { CheckCircle2, ReceiptText } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatMoney, toNumber } from "@/lib/format";

export const metadata: Metadata = { title: "Payment successful" };

async function SuccessBody({ searchParams }: { searchParams: PageProps<"/payment/success">["searchParams"] }) {
  const q = await searchParams;
  const get = (k: string) => (typeof q[k] === "string" ? (q[k] as string) : undefined);
  const orderId = get("orderId");
  const invoice = get("invoice");
  const paid = get("paid");
  const payable = get("payable");
  const remaining = paid && payable ? toNumber(payable) - toNumber(paid) : null;

  return (
    <Card className="items-center gap-5 p-8 text-center">
      <span className="grid size-16 place-items-center rounded-full bg-success/12 text-success">
        <CheckCircle2 className="size-9" aria-hidden />
      </span>
      <div>
        <h1 className="font-heading text-2xl font-bold">Payment received</h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          bKash confirmed the transaction and the amount has been credited{invoice ? <> to <span className="font-mono font-medium text-foreground">{invoice}</span></> : null}.
        </p>
      </div>
      {paid && payable && (
        <dl className="grid w-full grid-cols-2 gap-3 rounded-lg border bg-muted/40 p-4 text-left text-sm">
          <div><dt className="text-muted-foreground">Paid so far</dt><dd className="font-semibold tabular-nums">{formatMoney(paid)}</dd></div>
          <div><dt className="text-muted-foreground">Still due</dt><dd className="font-semibold tabular-nums">{formatMoney(remaining ?? 0)}</dd></div>
        </dl>
      )}
      <div className="flex w-full flex-col gap-2 sm:flex-row">
        {orderId && (
          <Button asChild className="flex-1"><Link href={`/orders/${orderId}`}><ReceiptText /> View order</Link></Button>
        )}
        <Button asChild variant="outline" className="flex-1"><Link href="/orders">All orders</Link></Button>
      </div>
    </Card>
  );
}

export default function PaymentSuccessPage(props: PageProps<"/payment/success">) {
  return (
    <Suspense fallback={<Skeleton className="h-80 w-full rounded-xl" />}>
      <SuccessBody searchParams={props.searchParams} />
    </Suspense>
  );
}
