"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useEffect } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { FormField } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { FieldGroup } from "@/components/ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useUpdateUserRole } from "@/hooks/queries/use-account";
import { useBranches } from "@/hooks/queries/use-catalog";
import { ROLE_LABEL } from "@/lib/auth/constants";
import { roleChangeSchema, type RoleChangeValues } from "@/lib/validations";
import type { User } from "@/types/api";

export function RoleDialog({ user, onOpenChange }: { user: User | null; onOpenChange: (open: boolean) => void }) {
  const update = useUpdateUserRole();
  const branches = useBranches();
  const { control, handleSubmit, reset, formState: { errors } } = useForm<RoleChangeValues>({
    resolver: zodResolver(roleChangeSchema),
    defaultValues: { role: "FIELD_SR", branchId: "" },
  });
  const role = useWatch({ control, name: "role" });

  useEffect(() => {
    if (user) reset({ role: user.role, branchId: user.branchId ?? "" });
  }, [user, reset]);

  if (!user) return null;

  return (
    <Dialog open onOpenChange={onOpenChange}>
      <DialogContent>
        <form
          noValidate
          className="flex flex-col gap-5"
          onSubmit={handleSubmit((v) => update.mutate({ id: user.id, role: v.role, branchId: v.branchId || null }, { onSuccess: () => onOpenChange(false) }))}
        >
          <DialogHeader>
            <DialogTitle>Change role for {user.name}</DialogTitle>
            <DialogDescription>They are emailed about the change. Their current sessions keep working with the new permissions on the next request.</DialogDescription>
          </DialogHeader>
          <FieldGroup>
            <FormField id="role" label="Role" error={errors.role}>
              <Controller control={control} name="role" render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger id="role" className="w-full"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {(["SUPER_ADMIN", "BRANCH_MANAGER", "FIELD_SR"] as const).map((r) => <SelectItem key={r} value={r}>{ROLE_LABEL[r]}</SelectItem>)}
                  </SelectContent>
                </Select>
              )} />
            </FormField>
            {role !== "SUPER_ADMIN" && (
              <FormField id="branch" label="Branch" error={errors.branchId}>
                <Controller control={control} name="branchId" render={({ field }) => (
                  <Select value={field.value || undefined} onValueChange={field.onChange}>
                    <SelectTrigger id="branch" className="w-full" aria-invalid={errors.branchId ? true : undefined}><SelectValue placeholder="Choose a branch" /></SelectTrigger>
                    <SelectContent>{branches.data?.map((b) => <SelectItem key={b.id} value={b.id}>{b.name} ({b.code})</SelectItem>)}</SelectContent>
                  </Select>
                )} />
              </FormField>
            )}
          </FieldGroup>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={update.isPending}>{update.isPending && <Loader2 className="animate-spin" />} Save role</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
