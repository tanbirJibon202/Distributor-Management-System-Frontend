"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Copy, Loader2, MailCheck, UserPlus } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { useSession } from "@/components/auth/session-provider";
import { FormField, fieldA11y } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FieldGroup } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useRegisterStaff } from "@/hooks/queries/use-account";
import { useBranches } from "@/hooks/queries/use-catalog";
import { ApiError, errorMessage } from "@/lib/api/client";
import { APP_URL } from "@/lib/env";
import { registerStaffSchema, type RegisterStaffValues } from "@/lib/validations";

/**
 * Step 1 of the backend's two-step registration. This stages the account and
 * emails the new staff member a 6-digit code; they finish on /activate. A
 * manager can only register into their own branch — the backend enforces it,
 * and the branch picker is locked here so the form never offers otherwise.
 */
export function RegisterStaffForm() {
  const session = useSession();
  const isManager = session.role === "BRANCH_MANAGER";
  const branches = useBranches();
  const registerStaff = useRegisterStaff();
  const [sentTo, setSentTo] = useState<string | null>(null);

  const { register, handleSubmit, control, reset, setError, setValue, formState: { errors } } = useForm<RegisterStaffValues>({
    resolver: zodResolver(registerStaffSchema),
    defaultValues: { name: "", email: "", phone: "", branchId: session.branchId ?? "", password: "", confirmPassword: "" },
    mode: "onTouched",
  });

  useEffect(() => {
    if (isManager && session.branchId) setValue("branchId", session.branchId);
  }, [isManager, session.branchId, setValue]);

  const onSubmit = (v: RegisterStaffValues) =>
    registerStaff.mutate(
      { name: v.name, email: v.email, password: v.password, branchId: v.branchId, phone: v.phone || undefined },
      {
        onSuccess: () => setSentTo(v.email),
        onError: (e) => {
          if (e instanceof ApiError) {
            if (e.status === 409) return setError("email", { message: "Someone already has an account with this email" });
            for (const f of e.errors) setError(f.path as keyof RegisterStaffValues, { message: f.message });
          }
          toast.error(errorMessage(e, "Could not register this person"));
        },
      },
    );

  if (sentTo) {
    const link = `${APP_URL}/activate?email=${encodeURIComponent(sentTo)}`;
    return (
      <Card className="max-w-xl items-center gap-4 p-8 text-center">
        <span className="grid size-14 place-items-center rounded-2xl bg-primary/10 text-primary"><MailCheck className="size-7" aria-hidden /></span>
        <div>
          <h2 className="font-heading text-xl font-bold">Verification code sent</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            We emailed a 6-digit code to <strong className="text-foreground">{sentTo}</strong>. The account is created when they enter it — within 5 minutes — on the activation page. New accounts start as Field SR; change the role afterwards from Users if needed.
          </p>
        </div>
        <div className="flex w-full items-center gap-2 rounded-lg border bg-muted/40 p-2 text-left">
          <code className="min-w-0 flex-1 truncate text-xs">{link}</code>
          <Button size="xs" variant="outline" onClick={() => navigator.clipboard.writeText(link).then(() => toast.success("Link copied"))}><Copy /> Copy</Button>
        </div>
        <div className="flex w-full flex-col gap-2 sm:flex-row">
          <Button className="flex-1" onClick={() => { setSentTo(null); reset(); }}><UserPlus /> Register another</Button>
          <Button asChild variant="outline" className="flex-1"><Link href={session.role === "SUPER_ADMIN" ? "/admin/users" : "/manager"}>Done</Link></Button>
        </div>
      </Card>
    );
  }

  return (
    <Card className="max-w-2xl">
      <CardHeader>
        <CardTitle>New staff member</CardTitle>
        <CardDescription>They receive an email with a code to confirm their address and activate the account.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <FieldGroup className="grid gap-4 sm:grid-cols-2">
            <FormField id="s-name" label="Full name" error={errors.name}>
              <Input autoComplete="off" {...fieldA11y("s-name", errors.name)} {...register("name")} />
            </FormField>
            <FormField id="s-email" label="Work email" error={errors.email}>
              <Input type="email" autoComplete="off" {...fieldA11y("s-email", errors.email)} {...register("email")} />
            </FormField>
            <FormField id="s-phone" label="Mobile" error={errors.phone} optional>
              <Input type="tel" inputMode="tel" placeholder="01712345678" {...fieldA11y("s-phone", errors.phone)} {...register("phone")} />
            </FormField>
            <FormField id="s-branch" label="Branch" error={errors.branchId} description={isManager ? "Managers register staff into their own branch." : undefined}>
              <Controller control={control} name="branchId" render={({ field }) => (
                <Select value={field.value || undefined} onValueChange={field.onChange} disabled={isManager}>
                  <SelectTrigger id="s-branch" className="w-full" aria-invalid={errors.branchId ? true : undefined}><SelectValue placeholder={branches.isLoading ? "Loading…" : "Choose a branch"} /></SelectTrigger>
                  <SelectContent>{branches.data?.map((b) => <SelectItem key={b.id} value={b.id}>{b.name} ({b.code})</SelectItem>)}</SelectContent>
                </Select>
              )} />
            </FormField>
            <FormField id="s-pass" label="Temporary password" error={errors.password} description="At least 6 characters. Share it privately.">
              <Input type="password" autoComplete="new-password" {...fieldA11y("s-pass", errors.password)} {...register("password")} />
            </FormField>
            <FormField id="s-pass2" label="Confirm password" error={errors.confirmPassword}>
              <Input type="password" autoComplete="new-password" {...fieldA11y("s-pass2", errors.confirmPassword)} {...register("confirmPassword")} />
            </FormField>
            <div className="sm:col-span-2">
              <Button type="submit" disabled={registerStaff.isPending}>
                {registerStaff.isPending ? <Loader2 className="animate-spin" /> : <UserPlus />} Send verification code
              </Button>
            </div>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  );
}
