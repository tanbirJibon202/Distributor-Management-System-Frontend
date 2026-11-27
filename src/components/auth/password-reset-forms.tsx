"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { KeyRound, Loader2, MailCheck, Send } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { FormField, fieldA11y } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { FieldGroup } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { errorMessage } from "@/lib/api/client";
import { authApi } from "@/lib/api/services";
import {
  forgotPasswordSchema,
  resetPasswordSchema,
  type ResetPasswordValues,
} from "@/lib/validations";

export function ForgotPasswordForm() {
  const [sentTo, setSentTo] = useState<string | null>(null);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<{ email: string }>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  const onSubmit = async ({ email }: { email: string }) => {
    try {
      await authApi.forgotPassword({ email });
      setSentTo(email);
    } catch (error) {
      toast.error(errorMessage(error, "Could not send the reset code"));
    }
  };

  if (sentTo) {
    return (
      <Card className="items-center gap-3 p-6 text-center">
        <span className="grid size-12 place-items-center rounded-xl bg-primary/10 text-primary"><MailCheck className="size-6" aria-hidden /></span>
        <h2 className="font-heading text-lg font-semibold">Check your email</h2>
        {/* The backend answers the same whether or not the account exists, so this does too. */}
        <p className="text-sm text-muted-foreground">If an account exists for <strong className="text-foreground">{sentTo}</strong>, a 6-digit reset code is on its way.</p>
        <Button asChild className="mt-2 w-full"><Link href={`/reset-password?email=${encodeURIComponent(sentTo)}`}>Enter the code</Link></Button>
      </Card>
    );
  }

  return (
    <Card className="p-5 sm:p-6">
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <FieldGroup>
          <FormField id="email" label="Account email" error={errors.email}>
            <Input type="email" autoComplete="email" className="h-10" {...fieldA11y("email", errors.email)} {...register("email")} />
          </FormField>
          <Button type="submit" size="lg" className="h-10 w-full" disabled={isSubmitting}>
            {isSubmitting ? <Loader2 className="animate-spin" /> : <Send />} Send reset code
          </Button>
          <Link href="/login" className="text-center text-sm text-muted-foreground hover:text-foreground">Back to sign in</Link>
        </FieldGroup>
      </form>
    </Card>
  );
}

export function ResetPasswordForm() {
  const router = useRouter();
  const params = useSearchParams();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<ResetPasswordValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { email: params.get("email") ?? "", otp: "", newPassword: "", confirmPassword: "" },
    mode: "onTouched",
  });

  const onSubmit = async ({ email, otp, newPassword }: ResetPasswordValues) => {
    try {
      const res = await authApi.resetPassword({ email, otp, newPassword });
      toast.success(res.message || "Password reset — sign in with your new password");
      router.replace("/login");
    } catch (error) {
      toast.error(errorMessage(error, "Could not reset the password"));
    }
  };

  return (
    <Card className="p-5 sm:p-6">
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <FieldGroup>
          <FormField id="email" label="Account email" error={errors.email}>
            <Input type="email" autoComplete="email" className="h-10" {...fieldA11y("email", errors.email)} {...register("email")} />
          </FormField>
          <FormField id="otp" label="Reset code" error={errors.otp}>
            <Input inputMode="numeric" autoComplete="one-time-code" maxLength={6} className="h-11 text-center font-mono text-lg tracking-[0.45em]" {...fieldA11y("otp", errors.otp)} {...register("otp")} />
          </FormField>
          <FormField id="newPassword" label="New password" error={errors.newPassword} description="At least 6 characters.">
            <Input type="password" autoComplete="new-password" className="h-10" {...fieldA11y("newPassword", errors.newPassword)} {...register("newPassword")} />
          </FormField>
          <FormField id="confirmPassword" label="Confirm new password" error={errors.confirmPassword}>
            <Input type="password" autoComplete="new-password" className="h-10" {...fieldA11y("confirmPassword", errors.confirmPassword)} {...register("confirmPassword")} />
          </FormField>
          <Button type="submit" size="lg" className="h-10 w-full" disabled={isSubmitting}>
            {isSubmitting ? <Loader2 className="animate-spin" /> : <KeyRound />} Reset password
          </Button>
          <p className="text-center text-sm text-muted-foreground">
            No code? <Link href="/forgot-password" className="text-primary hover:underline">Request a new one</Link>
          </p>
        </FieldGroup>
      </form>
    </Card>
  );
}
