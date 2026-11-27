"use client";

import { Loader2, ShieldCheck } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";
import { Card } from "@/components/ui/card";
import { errorMessage } from "@/lib/api/client";
import { paymentApi } from "@/lib/api/services";

/**
 * bKash sends the payer's browser here (the backend's BKASH_CALLBACK_URL
 * points at this page) with `?paymentID=…&status=success|failure|cancel`.
 *
 * Nothing in that query string is trusted: it is forwarded to the backend,
 * which calls bKash's execute/query API itself and only credits the order
 * when bKash confirms a completed transaction for the right amount.
 */
export function PaymentCallback() {
  const params = useSearchParams();
  const router = useRouter();
  const started = useRef(false);

  useEffect(() => {
    // Guard against React's dev double-invoke: executing a bKash payment twice
    // is harmless on the server (it is idempotent) but wastes a gateway call.
    if (started.current) return;
    started.current = true;

    const paymentID = params.get("paymentID");
    const status = params.get("status");
    if (!paymentID || !status) {
      router.replace("/payment/cancel?reason=missing");
      return;
    }

    paymentApi
      .callback(paymentID, status)
      .then(({ data, message }) => {
        const settled = /completed successfully|already processed/i.test(message);
        if (settled) {
          const q = new URLSearchParams({ paymentID });
          if (data.order) {
            q.set("orderId", data.order.id);
            q.set("invoice", data.order.invoiceNo);
            q.set("paid", String(data.order.paidAmount));
            q.set("payable", String(data.order.payableAmount));
          }
          router.replace(`/payment/success?${q}`);
        } else {
          router.replace(`/payment/cancel?reason=${encodeURIComponent(status)}&message=${encodeURIComponent(message)}`);
        }
      })
      .catch((error) => {
        router.replace(`/payment/cancel?reason=error&message=${encodeURIComponent(errorMessage(error, "Payment could not be verified"))}`);
      });
  }, [params, router]);

  return (
    <Card className="items-center gap-4 p-8 text-center" role="status" aria-live="polite">
      <span className="relative grid size-14 place-items-center rounded-2xl bg-primary/10 text-primary">
        <ShieldCheck className="size-7" aria-hidden />
        <Loader2 className="absolute -right-1 -bottom-1 size-5 animate-spin rounded-full bg-background" aria-hidden />
      </span>
      <div>
        <h1 className="font-heading text-xl font-bold">Confirming your payment…</h1>
        <p className="mt-1 text-sm text-muted-foreground">We&apos;re verifying the transaction with bKash. Please don&apos;t close this tab.</p>
      </div>
    </Card>
  );
}
