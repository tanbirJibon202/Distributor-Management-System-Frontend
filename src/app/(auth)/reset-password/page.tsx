import type { Metadata } from "next";
import { Suspense } from "react";
import { ResetPasswordForm } from "@/components/auth/password-reset-forms";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Reset password",
  description: "Set a new DMS password with the code from your email.",
};

export default function ResetPasswordPage() {
  return (
    <div>
      <div className="mb-7">
        <h1 className="font-heading text-3xl font-extrabold tracking-tight">Set a new password</h1>
        <p className="mt-2 text-muted-foreground">Signing in again will be required on every device.</p>
      </div>
      <Suspense fallback={<Skeleton className="h-[460px] w-full rounded-xl" />}>
        <ResetPasswordForm />
      </Suspense>
    </div>
  );
}
