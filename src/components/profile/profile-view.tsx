"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Building2, Camera, KeyRound, Loader2, Mail, Save } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { ErrorState } from "@/components/shared/error-state";
import { FormField, fieldA11y } from "@/components/shared/form-field";
import { ImageUploadDialog } from "@/components/shared/image-upload-dialog";
import { RoleBadge } from "@/components/shared/status-badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FieldGroup } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useMe, useUpdateMe, useUploadAvatar } from "@/hooks/queries/use-account";
import { formatDate, initials } from "@/lib/format";
import { profileSchema, type ProfileValues } from "@/lib/validations";

export function ProfileView() {
  const me = useMe();
  const update = useUpdateMe();
  const avatar = useUploadAvatar();
  const [photoOpen, setPhotoOpen] = useState(false);
  const { register, handleSubmit, reset, formState: { errors, isDirty } } = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: "", phone: "" },
  });

  useEffect(() => {
    if (me.data) reset({ name: me.data.name, phone: me.data.phone ?? "" });
  }, [me.data, reset]);

  if (me.error && !me.data) return <Card><ErrorState error={me.error} onRetry={() => me.refetch()} /></Card>;
  if (!me.data) return <ProfileSkeleton />;
  const u = me.data;

  return (
    <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
      <Card className="items-center gap-4 p-6 text-center">
        <div className="relative">
          <Avatar className="size-28 border-4 border-background shadow-md">
            {u.imageUrl && <AvatarImage src={u.imageUrl} alt={u.name} />}
            <AvatarFallback className="bg-primary/10 text-3xl font-bold text-primary">{initials(u.name)}</AvatarFallback>
          </Avatar>
          <Button size="icon-sm" className="absolute right-0 bottom-0 rounded-full shadow" aria-label="Change profile photo" onClick={() => setPhotoOpen(true)}><Camera /></Button>
        </div>
        <div>
          <h2 className="font-heading text-lg font-bold">{u.name}</h2>
          <RoleBadge role={u.role} className="mt-1.5" />
        </div>
        <ul className="flex w-full flex-col gap-2 border-t pt-4 text-left text-sm">
          <li className="flex items-center gap-2 text-muted-foreground"><Mail className="size-4 shrink-0" aria-hidden /><span className="truncate">{u.email}</span></li>
          <li className="flex items-center gap-2 text-muted-foreground"><Building2 className="size-4 shrink-0" aria-hidden />{u.branch ? `${u.branch.name} (${u.branch.code})` : "Head office — all branches"}</li>
          <li className="text-xs text-muted-foreground">Member since {formatDate(u.createdAt)}</li>
        </ul>
      </Card>

      <div className="flex flex-col gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Personal details</CardTitle>
            <CardDescription>Your email, role and branch are managed by head office.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit((v) => update.mutate({ name: v.name, phone: v.phone || undefined }, { onSuccess: (user) => reset({ name: user.name, phone: user.phone ?? "" }) }))} noValidate>
              <FieldGroup className="grid gap-4 sm:grid-cols-2">
                <FormField id="pf-name" label="Full name" error={errors.name}>
                  <Input autoComplete="name" {...fieldA11y("pf-name", errors.name)} {...register("name")} />
                </FormField>
                <FormField id="pf-phone" label="Mobile number" error={errors.phone} optional>
                  <Input type="tel" inputMode="tel" autoComplete="tel" placeholder="01712345678" {...fieldA11y("pf-phone", errors.phone)} {...register("phone")} />
                </FormField>
                <FormField id="pf-email" label="Email" className="sm:col-span-2">
                  <Input id="pf-email" value={u.email} disabled readOnly />
                </FormField>
                <div className="flex gap-2 sm:col-span-2">
                  <Button type="submit" disabled={!isDirty || update.isPending}>{update.isPending ? <Loader2 className="animate-spin" /> : <Save />} Save changes</Button>
                  {isDirty && <Button type="button" variant="ghost" onClick={() => reset()}>Discard</Button>}
                </div>
              </FieldGroup>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Password & security</CardTitle>
            <CardDescription>Resetting your password signs you out on every device.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild variant="outline"><Link href={`/forgot-password`}><KeyRound /> Reset password by email</Link></Button>
          </CardContent>
        </Card>
      </div>

      <ImageUploadDialog
        open={photoOpen}
        onOpenChange={setPhotoOpen}
        title="Profile photo"
        description="Shown in the top bar and to administrators."
        currentUrl={u.imageUrl}
        upload={(file, onProgress) => avatar.mutateAsync({ file, onProgress })}
      />
    </div>
  );
}

export function ProfileSkeleton() {
  return (
    <div className="grid gap-6 lg:grid-cols-[320px_1fr]" aria-busy aria-label="Loading profile">
      <Skeleton className="h-80 rounded-xl" />
      <div className="flex flex-col gap-6"><Skeleton className="h-64 rounded-xl" /><Skeleton className="h-32 rounded-xl" /></div>
    </div>
  );
}
