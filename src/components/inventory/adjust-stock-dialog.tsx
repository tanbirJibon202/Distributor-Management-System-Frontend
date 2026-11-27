"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowDownToLine, ArrowUpFromLine, Loader2 } from "lucide-react";
import { useEffect } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { FormField, fieldA11y } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { FieldGroup } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useAdjustInventory } from "@/hooks/queries/use-catalog";
import { cn } from "@/lib/utils";
import { adjustStockSchema, type AdjustStockValues } from "@/lib/validations";
import type { InventoryItem } from "@/types/api";

const REASONS = ["Goods received from supplier", "Damaged in warehouse", "Expired stock written off", "Stock count correction"];

export function AdjustStockDialog({ row, onOpenChange }: { row: InventoryItem | null; onOpenChange: (open: boolean) => void }) {
  const adjust = useAdjustInventory();
  const { register, handleSubmit, reset, control, setValue, setError, formState: { errors } } = useForm<AdjustStockValues>({
    resolver: zodResolver(adjustStockSchema),
    defaultValues: { direction: "in", amount: NaN, reason: "" },
  });
  const [direction, amount] = useWatch({ control, name: ["direction", "amount"] });

  useEffect(() => {
    if (row) reset({ direction: "in", amount: NaN, reason: "" });
  }, [row, reset]);

  if (!row) return null;
  const after = row.stock + (Number.isFinite(amount) ? (direction === "in" ? amount : -amount) : 0);

  const onSubmit = (v: AdjustStockValues) => {
    if (v.direction === "out" && v.amount > row.stock) {
      setError("amount", { message: `Only ${row.stock} on hand — stock cannot go below zero` });
      return;
    }
    // Optimistic: the table updates as the dialog closes; a rejection rolls it back with a toast.
    adjust.mutate({
      productId: row.productId,
      branchId: row.branchId,
      quantity: v.direction === "in" ? v.amount : -v.amount,
      reason: v.reason,
    });
    onOpenChange(false);
  };

  return (
    <Dialog open onOpenChange={onOpenChange}>
      <DialogContent>
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-5">
          <DialogHeader>
            <DialogTitle>Adjust stock</DialogTitle>
            <DialogDescription>
              {row.product.name} at {row.branch.name} · currently <strong className="text-foreground">{row.stock} {row.product.unit}</strong>. Every adjustment is audited.
            </DialogDescription>
          </DialogHeader>
          <FieldGroup>
            <Controller
              control={control}
              name="direction"
              render={({ field }) => (
                <div role="radiogroup" aria-label="Adjustment type" className="grid grid-cols-2 gap-2">
                  {([
                    ["in", "Stock in", ArrowDownToLine],
                    ["out", "Stock out", ArrowUpFromLine],
                  ] as const).map(([value, label, Icon]) => (
                    <button
                      key={value}
                      type="button"
                      role="radio"
                      aria-checked={field.value === value}
                      onClick={() => field.onChange(value)}
                      className={cn(
                        "flex items-center justify-center gap-2 rounded-lg border p-3 text-sm font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                        field.value === value && (value === "in" ? "border-success bg-success/10 text-success" : "border-destructive bg-destructive/10 text-destructive"),
                      )}
                    >
                      <Icon className="size-4" aria-hidden /> {label}
                    </button>
                  ))}
                </div>
              )}
            />
            <FormField id="adj-amount" label="Quantity" error={errors.amount} description={Number.isFinite(amount) ? `New stock: ${after} ${row.product.unit}` : undefined}>
              <Input type="number" inputMode="numeric" min={1} {...fieldA11y("adj-amount", errors.amount)} {...register("amount", { valueAsNumber: true })} />
            </FormField>
            <FormField id="adj-reason" label="Reason" error={errors.reason}>
              <Input list="adj-reasons" placeholder="Why is the stock changing?" {...fieldA11y("adj-reason", errors.reason)} {...register("reason")} />
              <div className="flex flex-wrap gap-1.5 pt-1">
                {REASONS.map((r) => (
                  <button key={r} type="button" onClick={() => setValue("reason", r, { shouldValidate: true })} className="rounded-full border px-2.5 py-0.5 text-xs text-muted-foreground hover:border-primary/50 hover:text-foreground">
                    {r}
                  </button>
                ))}
              </div>
            </FormField>
          </FieldGroup>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={adjust.isPending}>{adjust.isPending && <Loader2 className="animate-spin" />} Save adjustment</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
