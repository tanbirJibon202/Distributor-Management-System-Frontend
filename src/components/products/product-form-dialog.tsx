"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useEffect } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { FormField, fieldA11y } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { FieldGroup } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useSaveProduct } from "@/hooks/queries/use-catalog";
import { formatMoney, toNumber } from "@/lib/format";
import { productSchema, type ProductValues } from "@/lib/validations";
import type { Product } from "@/types/api";

const EMPTY: ProductValues = { name: "", sku: "", description: "", category: "", unit: "PCS", price: NaN, costPrice: NaN };

export function ProductFormDialog({
  open,
  onOpenChange,
  product,
  categories = [],
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product?: Product | null;
  categories?: string[];
}) {
  const save = useSaveProduct();
  const editing = Boolean(product);
  const { register, handleSubmit, reset, control, formState: { errors } } = useForm<ProductValues>({
    resolver: zodResolver(productSchema),
    defaultValues: EMPTY,
    mode: "onTouched",
  });

  useEffect(() => {
    if (!open) return;
    reset(
      product
        ? {
            name: product.name,
            sku: product.sku,
            description: product.description ?? "",
            category: product.category,
            unit: product.unit,
            price: toNumber(product.price),
            costPrice: toNumber(product.costPrice),
          }
        : EMPTY,
    );
  }, [open, product, reset]);

  const [price, cost] = useWatch({ control, name: ["price", "costPrice"] });
  const margin = Number.isFinite(price) && Number.isFinite(cost) && price > 0 ? ((price - cost) / price) * 100 : null;

  const onSubmit = (values: ProductValues) =>
    save.mutate(
      { id: product?.id, input: { ...values, description: values.description || undefined } },
      { onSuccess: () => onOpenChange(false) },
    );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl">
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-5">
          <DialogHeader>
            <DialogTitle>{editing ? `Edit ${product?.name}` : "Add a product"}</DialogTitle>
            <DialogDescription>
              {editing ? "The SKU is permanent once created. Price changes apply to new orders only." : "New products start with no stock — add it per branch from Inventory."}
            </DialogDescription>
          </DialogHeader>
          <FieldGroup className="grid gap-4 sm:grid-cols-2">
            <FormField id="p-name" label="Name" error={errors.name} className="sm:col-span-2">
              <Input placeholder="Lux Soap 100g" {...fieldA11y("p-name", errors.name)} {...register("name")} />
            </FormField>
            <FormField id="p-sku" label="SKU" error={errors.sku}>
              <Input placeholder="SKU-013" disabled={editing} className="font-mono" {...fieldA11y("p-sku", errors.sku)} {...register("sku")} />
            </FormField>
            <FormField id="p-category" label="Category" error={errors.category}>
              <Input list="product-categories" placeholder="Toiletries" {...fieldA11y("p-category", errors.category)} {...register("category")} />
              <datalist id="product-categories">{categories.map((c) => <option key={c} value={c} />)}</datalist>
            </FormField>
            <FormField id="p-unit" label="Unit" error={errors.unit}>
              <Controller
                control={control}
                name="unit"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id="p-unit" className="w-full"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="PCS">Pieces (PCS)</SelectItem>
                      <SelectItem value="CTN">Cartons (CTN)</SelectItem>
                      <SelectItem value="KG">Kilograms (KG)</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </FormField>
            <div className="hidden sm:block" />
            <FormField id="p-price" label="Selling price (৳)" error={errors.price}>
              <Input type="number" inputMode="decimal" step="0.01" min={0} {...fieldA11y("p-price", errors.price)} {...register("price", { valueAsNumber: true })} />
            </FormField>
            <FormField
              id="p-cost"
              label="Cost price (৳)"
              error={errors.costPrice}
              description={margin !== null ? `Margin ${margin.toFixed(1)}% · ${formatMoney(price - cost)} per unit` : "What the distributor pays per unit."}
            >
              <Input type="number" inputMode="decimal" step="0.01" min={0} {...fieldA11y("p-cost", errors.costPrice)} {...register("costPrice", { valueAsNumber: true })} />
            </FormField>
            <FormField id="p-desc" label="Description" error={errors.description} optional className="sm:col-span-2">
              <Textarea rows={3} {...fieldA11y("p-desc", errors.description)} {...register("description")} />
            </FormField>
          </FieldGroup>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={save.isPending}>
              {save.isPending && <Loader2 className="animate-spin" />} {editing ? "Save changes" : "Add product"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
