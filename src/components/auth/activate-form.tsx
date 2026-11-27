"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { BadgeCheck, Loader2, MailCheck, RotateCw } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { FormField, fieldA11y } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { FieldGroup } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { startSession } from "@/hooks/queries/use-account";
import { ApiError, errorMessage } from "@/lib/api/client";
import { authApi } from "@/lib/api/services";
import { activateSchema, type ActivateValues } from "@/lib/validations";

const RESEND_COOLDOWN = 60;

/**
 * Staff accounts are never self-created: a manager or admin registers them,
 * the backend emails a 6-digit code, and the new staff member proves they own
 * the address here. Verifying creates the account and signs them in.
 */
export function ActivateForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [cooldown, setCooldown] = useState(0);
  const [resending, setResending] = useState(false);

  const { register, handleSubmit, getValues, trigger, setError, formState: { errors, isSubmitting } } = useForm<ActivateValues>({
    resolver: zodResolver(activateSchema),
    defaultValues: { email: params.get("email") ?? "", otp: "" },
    mode: "onTouched",
  });

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const onSubmit = async (values: ActivateValues) => {
    try {
      const result = await authApi.verifyEmail(values);
      const { home } = await startSession(result);
      toast.success("Your account is active", { description: `Welcome aboard, ${result.user.name}.` });
      router.replace(home);
      router.refresh();
    } catch (error) {
      if (error instanceof ApiError && /code|otp/i.test(error.message)) setError("otp", { message: error.message });
      else toast.error(errorMessage(error, "Verification failed"));
    }
  };

  const resend = async () => {
    if (!(await trigger("email"))) return;
    setResending(true);
    try {
      const res = await authApi.resendOtp({ email: getValues("email") });
      toast.success(res.message || "A new code is on its way");
      setCooldown(RESEND_COOLDOWN);
    } catch (error) {
      toast.error(errorMessage(error, "Could not resend the code"));
    } finally {
      setResending(false);
    }
  };

  return (
    <Card className="p-5 sm:p-6">
      <div className="mb-5 flex items-start gap-3 rounded-lg bg-accent/60 p-3 text-sm">
        <MailCheck className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
        <p>Your branch manager or head office registered you. Enter the 6-digit code that was emailed to you — it is valid for 5 minutes.</p>
      </div>
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <FieldGroup>
          <FormField id="email" label="Work email" error={errors.email}>
            <Input type="email" autoComplete="email" className="h-10" {...fieldA11y("email", errors.email)} {...register("email")} />
          </FormField>
          <FormField id="otp" label="Verification code" error={errors.otp} description="Check your inbox and spam folder.">
            <Input
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              placeholder="123456"
              className="h-12 text-center font-mono text-xl tracking-[0.5em]"
              {...fieldA11y("otp", errors.otp)}
              {...register("otp")}
            />
          </FormField>
          <Button type="submit" size="lg" className="h-10 w-full" disabled={isSubmitting}>
            {isSubmitting ? <Loader2 className="animate-spin" /> : <BadgeCheck />}
            Verify & activate
          </Button>
          <div className="flex items-center justify-between text-sm">
            <Button type="button" variant="link" className="h-auto px-0" disabled={cooldown > 0 || resending} onClick={resend}>
              <RotateCw className={resending ? "animate-spin" : ""} />
              {cooldown > 0 ? `Resend in ${cooldown}s` : "Resend code"}
            </Button>
            <Link href="/login" className="text-muted-foreground hover:text-foreground">Back to sign in</Link>
          </div>
        </FieldGroup>
      </form>
    </Card>
  );
}
