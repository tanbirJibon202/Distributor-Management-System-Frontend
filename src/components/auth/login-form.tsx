"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Briefcase, Eye, EyeOff, Loader2, LogIn, Route, ShieldCheck } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { FormField, fieldA11y } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { FieldGroup, FieldSeparator } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { startSession } from "@/hooks/queries/use-account";
import { ApiError, errorMessage } from "@/lib/api/client";
import { authApi } from "@/lib/api/services";
import { ROLE_LABEL } from "@/lib/auth/constants";
import { safeNext } from "@/lib/auth/redirect";
import { DEMO_ACCOUNTS, type DemoAccount } from "@/lib/env";
import { cn } from "@/lib/utils";
import { loginSchema, type LoginValues } from "@/lib/validations";
import type { Role } from "@/types/api";

const DEMO_META: Record<Role, { icon: LucideIcon; blurb: string; className: string }> = {
  SUPER_ADMIN: { icon: ShieldCheck, blurb: "All branches, users, analytics & audit", className: "text-primary bg-primary/10" },
  BRANCH_MANAGER: { icon: Briefcase, blurb: "Approve orders, manage stock & shops", className: "text-info bg-info/10" },
  FIELD_SR: { icon: Route, blurb: "Take orders on the route, collect via bKash", className: "text-warning bg-warning/15" },
};

export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = safeNext(params.get("next"));
  const [showPassword, setShowPassword] = useState(false);
  const [pendingRole, setPendingRole] = useState<Role | "form" | null>(null);

  const form = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
    mode: "onTouched",
  });
  const { register, handleSubmit, formState: { errors }, setError, setValue } = form;

  const signIn = async (values: LoginValues, who: Role | "form") => {
    setPendingRole(who);
    try {
      const result = await authApi.login(values);
      const { home } = await startSession(result);
      toast.success(`Welcome, ${result.user.name}`);
      router.replace(next ?? home);
      router.refresh();
    } catch (error) {
      setPendingRole(null);
      if (error instanceof ApiError) {
        for (const e of error.errors) {
          if (e.path === "email" || e.path === "password") setError(e.path, { message: e.message });
        }
        if (error.status === 429) {
          toast.error("Too many sign-in attempts", { description: "The API allows 5 attempts per 15 minutes from one network. Please wait and try again." });
          return;
        }
      }
      toast.error(errorMessage(error, "Sign in failed"));
      if (error instanceof ApiError && error.status === 401) {
        setError("password", { message: "Email or password is incorrect" });
      }
    }
  };

  const demo = (account: DemoAccount) => {
    setValue("email", account.email);
    setValue("password", account.password);
    void signIn({ email: account.email, password: account.password }, account.role);
  };

  const busy = pendingRole !== null;

  return (
    <div className="flex flex-col gap-6">
      {params.get("reason") === "expired" && (
        <p role="status" className="rounded-lg border border-warning/40 bg-warning/10 px-4 py-3 text-sm">
          Your session ended. Sign in again to pick up where you left off.
        </p>
      )}

      <Card className="p-5 sm:p-6">
        <form onSubmit={handleSubmit((v) => signIn(v, "form"))} noValidate>
          <FieldGroup>
            <FormField id="email" label="Email" error={errors.email}>
              <Input type="email" autoComplete="email" placeholder="you@company.com" className="h-10" {...fieldA11y("email", errors.email)} {...register("email")} />
            </FormField>
            <FormField
              id="password"
              label={
                <span className="flex w-full items-center justify-between">
                  Password
                  <Link href="/forgot-password" className="text-xs font-normal text-primary hover:underline">Forgot password?</Link>
                </span>
              }
              error={errors.password}
            >
              <InputGroup className="h-10">
                <InputGroupInput
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="••••••••"
                  {...fieldA11y("password", errors.password)}
                  {...register("password")}
                />
                <InputGroupAddon align="inline-end">
                  <InputGroupButton size="icon-xs" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword((s) => !s)}>
                    {showPassword ? <EyeOff /> : <Eye />}
                  </InputGroupButton>
                </InputGroupAddon>
              </InputGroup>
            </FormField>
            <Button type="submit" size="lg" className="h-10 w-full" disabled={busy}>
              {pendingRole === "form" ? <Loader2 className="animate-spin" /> : <LogIn />}
              Sign in
            </Button>
          </FieldGroup>
        </form>
      </Card>

      <FieldSeparator>or</FieldSeparator>

      <section aria-labelledby="demo-heading">
        <h2 id="demo-heading" className="text-center font-heading text-sm font-semibold">🚀 Quick demo login</h2>
        <p className="mt-1 text-center text-xs text-muted-foreground">One click signs you in to that role&apos;s dashboard.</p>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {DEMO_ACCOUNTS.map((account) => {
            const meta = DEMO_META[account.role];
            const loading = pendingRole === account.role;
            return (
              <Card key={account.role} className="items-center gap-2.5 p-4 text-center">
                <span className={cn("grid size-10 place-items-center rounded-xl", meta.className)}>
                  <meta.icon className="size-5" aria-hidden />
                </span>
                <div>
                  <p className="text-sm font-semibold">{ROLE_LABEL[account.role]}</p>
                  <p className="mt-0.5 text-[11px] leading-snug text-muted-foreground">{meta.blurb}</p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-auto w-full"
                  disabled={busy}
                  onClick={() => demo(account)}
                  aria-label={`Demo login as ${ROLE_LABEL[account.role]}`}
                >
                  {loading && <Loader2 className="animate-spin" />}
                  Demo login
                </Button>
              </Card>
            );
          })}
        </div>
      </section>

      <p className="text-center text-sm text-muted-foreground">
        Got a verification code from your manager?{" "}
        <Link href="/activate" className="font-medium text-primary hover:underline">Activate your account</Link>
      </p>
    </div>
  );
}
