import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/auth/login-form";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to DMS as a super admin, branch manager or field sales representative.",
};

export default function LoginPage() {
  return (
    <div>
      <div className="mb-7 text-center sm:text-left">
        <h1 className="font-heading text-3xl font-extrabold tracking-tight">Welcome back 👋</h1>
        <p className="mt-2 text-muted-foreground">Sign in to your distribution workspace.</p>
      </div>
      {/* The form reads ?next= and ?reason= with useSearchParams, so it streams in. */}
      <Suspense fallback={<Skeleton className="h-[520px] w-full rounded-xl" />}>
        <LoginForm />
      </Suspense>
    </div>
  );
}
