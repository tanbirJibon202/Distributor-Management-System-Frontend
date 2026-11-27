import type { Metadata } from "next";
import { Suspense } from "react";
import { PaymentCallback } from "@/components/payment/payment-callback";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = { title: "Confirming payment" };

export default function PaymentCallbackPage() {
  return (
    <Suspense fallback={<Skeleton className="h-56 w-full rounded-xl" />}>
      <PaymentCallback />
    </Suspense>
  );
}
