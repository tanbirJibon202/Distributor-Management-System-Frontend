"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Plus } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { FormField, fieldA11y } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { FieldGroup } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useCreateRetailer } from "@/hooks/queries/use-catalog";
import { ApiError } from "@/lib/api/client";
import { retailerSchema, type RetailerValues } from "@/lib/validations";

const DEFAULTS: RetailerValues = { shopName: "", ownerName: "", phone: "", email: "", address: "", routeArea: "", creditLimit: 50000 };

export function RetailerFormDialog() {
  const [open, setOpen] = useState(false);
  const create = useCreateRetailer();
  const { register, handleSubmit, reset, setError, formState: { errors } } = useForm<RetailerValues>({
    resolver: zodResolver(retailerSchema),
    defaultValues: DEFAULTS,
    mode: "onTouched",
  });

  const onSubmit = (v: RetailerValues) =>
    create.mutate(
      { ...v, email: v.email || undefined },
      {
        onSuccess: () => { setOpen(false); reset(DEFAULTS); },
        onError: (e) => {
          // Phone is the shop's unique key; the backend answers 409 for a duplicate.
          if (e instanceof ApiError && e.status === 409) setError("phone", { message: "Another shop is already registered with this phone" });
        },
      },
    );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button><Plus /> Add shop</Button></DialogTrigger>
      <DialogContent className="sm:max-w-xl">
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-5">
          <DialogHeader>
            <DialogTitle>Add a shop</DialogTitle>
            <DialogDescription>Shops are business records, not user accounts — they never sign in. The credit limit caps how much they can owe across all branches.</DialogDescription>
          </DialogHeader>
          <FieldGroup className="grid gap-4 sm:grid-cols-2">
            <FormField id="r-shop" label="Shop name" error={errors.shopName}>
              <Input {...fieldA11y("r-shop", errors.shopName)} {...register("shopName")} />
            </FormField>
            <FormField id="r-owner" label="Owner" error={errors.ownerName}>
              <Input {...fieldA11y("r-owner", errors.ownerName)} {...register("ownerName")} />
            </FormField>
            <FormField id="r-phone" label="Phone" error={errors.phone}>
              <Input type="tel" inputMode="tel" placeholder="01712345678" {...fieldA11y("r-phone", errors.phone)} {...register("phone")} />
            </FormField>
            <FormField id="r-email" label="Email" error={errors.email} optional description="Needed to email invoices.">
              <Input type="email" {...fieldA11y("r-email", errors.email)} {...register("email")} />
            </FormField>
            <FormField id="r-address" label="Address" error={errors.address} className="sm:col-span-2">
              <Input {...fieldA11y("r-address", errors.address)} {...register("address")} />
            </FormField>
            <FormField id="r-route" label="Route area" error={errors.routeArea} description="The beat an SR walks, e.g. Mirpur.">
              <Input {...fieldA11y("r-route", errors.routeArea)} {...register("routeArea")} />
            </FormField>
            <FormField id="r-limit" label="Credit limit (৳)" error={errors.creditLimit}>
              <Input type="number" inputMode="decimal" min={1} step="0.01" {...fieldA11y("r-limit", errors.creditLimit)} {...register("creditLimit", { valueAsNumber: true })} />
            </FormField>
          </FieldGroup>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={create.isPending}>{create.isPending && <Loader2 className="animate-spin" />} Add shop</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
