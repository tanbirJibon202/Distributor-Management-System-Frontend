import type { Metadata } from "next";
import { ForgotPasswordForm } from "@/components/auth/password-reset-forms";

export const metadata: Metadata = {
  title: "Forgot password",
  description: "Request a one-time code to reset your DMS password.",
};

export default function ForgotPasswordPage() {
  return (
    <div>
      <div className="mb-7">
        <h1 className="font-heading text-3xl font-extrabold tracking-tight">Forgot your password?</h1>
        <p className="mt-2 text-muted-foreground">We&apos;ll email you a 6-digit code to set a new one.</p>
      </div>
      <ForgotPasswordForm />
    </div>
  );
}
