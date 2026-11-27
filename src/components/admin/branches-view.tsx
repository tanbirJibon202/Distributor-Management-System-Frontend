"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Building2, Loader2, MapPin, Plus } from "lucide-react";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { FormField, fieldA11y } from "@/components/shared/form-field";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { FieldGroup } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useBranches, useCreateBranch } from "@/hooks/queries/use-catalog";
import { ApiError } from "@/lib/api/client";
import { formatDate } from "@/lib/format";
import { branchSchema, type BranchValues } from "@/lib/validations";

const TYPE_COPY = { CENTRAL: "Central warehouse", DEPOT: "Depot", BRANCH: "Sales branch" } as const;

export function BranchesView() {
  const { data, isLoading, error, refetch } = useBranches();

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end"><CreateBranchDialog /></div>
      {error && !data ? (
        <Card><ErrorState error={error} onRetry={() => refetch()} /></Card>
      ) : isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{Array.from({ length: 3 }, (_, i) => <Skeleton key={i} className="h-36 rounded-xl" />)}</div>
      ) : data?.length === 0 ? (
        <Card><EmptyState icon={Building2} title="No branches yet" description="Create a branch before registering managers and SRs — every staff account belongs to one." action={<CreateBranchDialog />} /></Card>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {data?.map((b) => (
            <li key={b.id}>
              <Card className="h-full gap-3 p-5">
                <div className="flex items-start justify-between gap-3">
                  <span className="grid size-10 place-items-center rounded-xl bg-primary/10 text-primary"><Building2 className="size-5" aria-hidden /></span>
                  <Badge variant="outline" className="font-mono">{b.code}</Badge>
                </div>
                <div>
                  <h3 className="font-heading font-semibold">{b.name}</h3>
                  <p className="text-sm text-muted-foreground">{TYPE_COPY[b.type] ?? b.type}</p>
                </div>
                <div className="mt-auto flex items-center justify-between text-xs text-muted-foreground">
                  <span className="flex items-center gap-1"><MapPin className="size-3.5" aria-hidden />{b.location}</span>
                  <span>Since {formatDate(b.createdAt)}</span>
                </div>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function CreateBranchDialog() {
  const [open, setOpen] = useState(false);
  const create = useCreateBranch();
  const { register, handleSubmit, control, reset, setError, formState: { errors } } = useForm<BranchValues>({
    resolver: zodResolver(branchSchema),
    defaultValues: { name: "", code: "", type: "BRANCH", location: "" },
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button><Plus /> New branch</Button></DialogTrigger>
      <DialogContent>
        <form
          noValidate
          className="flex flex-col gap-5"
          onSubmit={handleSubmit((v) =>
            create.mutate(v, {
              onSuccess: () => { setOpen(false); reset(); },
              onError: (e) => { if (e instanceof ApiError && e.status === 409) setError("code", { message: "That code is already used by another branch" }); },
            }),
          )}
        >
          <DialogHeader>
            <DialogTitle>New branch</DialogTitle>
            <DialogDescription>Each branch holds its own stock. Products and shops are shared across all branches.</DialogDescription>
          </DialogHeader>
          <FieldGroup className="grid gap-4 sm:grid-cols-2">
            <FormField id="b-name" label="Name" error={errors.name} className="sm:col-span-2">
              <Input placeholder="Sylhet Branch" {...fieldA11y("b-name", errors.name)} {...register("name")} />
            </FormField>
            <FormField id="b-code" label="Code" error={errors.code}>
              <Input placeholder="SYL-01" className="font-mono uppercase" {...fieldA11y("b-code", errors.code)} {...register("code", { setValueAs: (v: string) => v.toUpperCase() })} />
            </FormField>
            <FormField id="b-type" label="Type" error={errors.type}>
              <Controller control={control} name="type" render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger id="b-type" className="w-full"><SelectValue /></SelectTrigger>
                  <SelectContent>{Object.entries(TYPE_COPY).map(([k, l]) => <SelectItem key={k} value={k}>{l}</SelectItem>)}</SelectContent>
                </Select>
              )} />
            </FormField>
            <FormField id="b-loc" label="Location" error={errors.location} className="sm:col-span-2">
              <Input placeholder="Sylhet" {...fieldA11y("b-loc", errors.location)} {...register("location")} />
            </FormField>
          </FieldGroup>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={create.isPending}>{create.isPending && <Loader2 className="animate-spin" />} Create branch</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
