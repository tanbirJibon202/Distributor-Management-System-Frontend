"use client";

import { Minus, PackageSearch, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import type { FieldErrors, UseFieldArrayReturn, UseFormRegister } from "react-hook-form";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { SearchInput } from "@/components/shared/search-input";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useInventory } from "@/hooks/queries/use-catalog";
import { formatMoney, toNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { OrderWizardValues } from "@/lib/validations";

type Props = {
  fieldArray: UseFieldArrayReturn<OrderWizardValues, "items", "key">;
  register: UseFormRegister<OrderWizardValues>;
  errors: FieldErrors<OrderWizardValues>;
  quantities: number[];
  setQuantity: (index: number, qty: number) => void;
};

export function StepProducts({ fieldArray, register, errors, quantities, setQuantity }: Props) {
  const [search, setSearch] = useState("");
  const { fields, append, remove } = fieldArray;
  // The SR's own branch stock — the backend scopes /inventory to it.
  const { data, isLoading, isFetching, error, refetch } = useInventory({ search, limit: 8, sortOrder: "desc" });
  const inCart = new Set(fields.map((f) => f.productId));
  const listError = errors.items?.message ?? errors.items?.root?.message;

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_minmax(0,420px)]">
      <section aria-labelledby="pick-heading" className="flex min-w-0 flex-col gap-3">
        <h3 id="pick-heading" className="text-sm font-semibold">Branch stock</h3>
        <SearchInput value={search} onChange={setSearch} placeholder="Search product or SKU" pending={isFetching} className="sm:w-full" label="Search products" />
        {error ? (
          <ErrorState error={error} onRetry={() => refetch()} />
        ) : isLoading ? (
          <div className="flex flex-col gap-2">{Array.from({ length: 5 }, (_, i) => <Skeleton key={i} className="h-16 rounded-lg" />)}</div>
        ) : data?.data.length === 0 ? (
          <EmptyState icon={PackageSearch} title="Nothing in stock matches" description="Your branch has no stock record for that search." className="py-8" />
        ) : (
          <ul className="flex flex-col divide-y rounded-xl border">
            {data?.data.map((row) => {
              const added = inCart.has(row.productId);
              return (
                <li key={row.id} className="flex items-center gap-3 p-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{row.product.name}</p>
                    <p className="text-xs text-muted-foreground">
                      <span className="font-mono">{row.product.sku}</span> · {formatMoney(row.product.price)}/{row.product.unit} ·{" "}
                      <span className={cn(row.stock === 0 ? "text-destructive" : row.stock <= 20 && "text-warning")}>{row.stock} in stock</span>
                    </p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant={added ? "secondary" : "outline"}
                    disabled={added || row.stock === 0 || fields.length >= 100}
                    onClick={() =>
                      append({
                        productId: row.productId,
                        name: row.product.name,
                        sku: row.product.sku,
                        unit: row.product.unit,
                        unitPrice: toNumber(row.product.price),
                        stock: row.stock,
                        quantity: 1,
                      })
                    }
                  >
                    {added ? "Added" : <><Plus /> Add</>}
                  </Button>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section aria-labelledby="cart-heading" className="flex flex-col gap-3">
        <h3 id="cart-heading" className="text-sm font-semibold">In this order <span className="font-normal text-muted-foreground">({fields.length})</span></h3>
        {listError && <p role="alert" className="text-sm text-destructive">{listError}</p>}
        {fields.length === 0 ? (
          <div className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">Add products from the branch stock list.</div>
        ) : (
          <ul className="flex flex-col gap-2">
            {fields.map((field, i) => {
              const qty = quantities[i] ?? field.quantity;
              const err = errors.items?.[i]?.quantity?.message;
              return (
                <li key={field.key} className={cn("rounded-xl border bg-card p-3", err && "border-destructive/50")}>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{field.name}</p>
                      <p className="text-xs text-muted-foreground">{formatMoney(field.unitPrice)} × {Number.isFinite(qty) ? qty : 0} = <span className="font-medium text-foreground">{formatMoney(field.unitPrice * (Number.isFinite(qty) ? qty : 0))}</span></p>
                    </div>
                    <Button type="button" variant="ghost" size="icon-xs" aria-label={`Remove ${field.name}`} onClick={() => remove(i)}><Trash2 /></Button>
                  </div>
                  <div className="mt-2 flex items-center gap-2">
                    <Button type="button" variant="outline" size="icon-sm" aria-label="Decrease quantity" disabled={qty <= 1} onClick={() => setQuantity(i, Math.max(1, qty - 1))}><Minus /></Button>
                    <Input
                      type="number"
                      inputMode="numeric"
                      min={1}
                      max={field.stock}
                      aria-label={`Quantity of ${field.name}`}
                      aria-invalid={err ? true : undefined}
                      className="h-7 w-20 text-center tabular-nums"
                      {...register(`items.${i}.quantity`, { valueAsNumber: true })}
                    />
                    <Button type="button" variant="outline" size="icon-sm" aria-label="Increase quantity" disabled={qty >= field.stock} onClick={() => setQuantity(i, qty + 1)}><Plus /></Button>
                    <span className="ml-auto text-xs text-muted-foreground">of {field.stock} {field.unit}</span>
                  </div>
                  {err && <p role="alert" className="mt-1.5 text-xs text-destructive">{err}</p>}
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
