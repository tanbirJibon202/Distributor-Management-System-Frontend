import type { Metadata } from "next";
import { Suspense } from "react";
import { ActivateForm } from "@/components/auth/activate-form";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Activate your account",
  description: "New DMS staff: confirm the verification code from your email to activate the account your manager created.",
};

export default function ActivatePage() {
  return (
    <div>
      <div className="mb-7">
        <h1 className="font-heading text-3xl font-extrabold tracking-tight">Activate your account</h1>
        <p className="mt-2 text-muted-foreground">Finish the registration your manager started.</p>
      </div>
      <Suspense fallback={<Skeleton className="h-[420px] w-full rounded-xl" />}>
        <ActivateForm />
      </Suspense>
    </div>
  );
}
