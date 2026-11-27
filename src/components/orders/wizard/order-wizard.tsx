"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AlertTriangle, ArrowLeft, ArrowRight, Check, Loader2, Send } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { FormField, fieldA11y } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { useCreditStatus } from "@/hooks/queries/use-catalog";
import { useCreateOrder } from "@/hooks/queries/use-orders";
import { formatMoney, toNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import { orderWizardSchema, type OrderWizardValues } from "@/lib/validations";
import { useOrderDraft } from "@/stores/order-draft-store";
import { StepProducts } from "./step-products";
import { StepRetailer } from "./step-retailer";

const STEPS = [
  { title: "Shop", description: "Who is this order for?" },
  { title: "Products", description: "What are they taking?" },
  { title: "Review", description: "Check totals and credit" },
];

export function OrderWizard() {
  const router = useRouter();
  const draft = useOrderDraft();
  const [hydrated, setHydrated] = useState(false);
  const createOrder = useCreateOrder();
  const headingRef = useRef<HTMLHeadingElement>(null);

  const form = useForm<OrderWizardValues>({
    resolver: zodResolver(orderWizardSchema),
    defaultValues: { retailerId: "", items: [], discount: 0 },
    mode: "onChange",
  });
  const { control, register, setValue, trigger, handleSubmit, reset, formState: { errors } } = form;
  const fieldArray = useFieldArray({ control, name: "items", keyName: "key" });
  const items = useWatch({ control, name: "items" });
  const discount = useWatch({ control, name: "discount" });
  const retailerId = useWatch({ control, name: "retailerId" });

  // Restore the saved draft once sessionStorage has been read.
  useEffect(() => {
    void Promise.resolve(useOrderDraft.persist.rehydrate()).then(() => {
      const s = useOrderDraft.getState();
      reset({ retailerId: s.retailer?.id ?? "", items: s.items, discount: s.discount });
      setHydrated(true);
    });
  }, [reset]);

  // …and keep it saved as the SR works.
  useEffect(() => {
    if (!hydrated) return;
    draft.setItems((items ?? []).map((i) => ({ ...i, quantity: Number.isFinite(i.quantity) ? i.quantity : 1 })));
    draft.setDiscount(Number.isFinite(discount) ? discount : 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items, discount, hydrated]);

  const credit = useCreditStatus(retailerId || undefined);
  const step = draft.step;

  const total = (items ?? []).reduce((sum, i) => sum + i.unitPrice * (Number.isFinite(i.quantity) ? i.quantity : 0), 0);
  const payable = Math.max(0, total - (Number.isFinite(discount) ? discount : 0));
  const available = credit.data ? credit.data.availableCredit : null;
  const overCredit = available !== null && payable > available;

  const go = async (to: number) => {
    if (to > step) {
      const ok = step === 0 ? await trigger("retailerId") : step === 1 ? await trigger("items") : true;
      if (!ok) return;
    }
    draft.setStep(to);
    requestAnimationFrame(() => headingRef.current?.focus());
  };

  const onSubmit = (values: OrderWizardValues) => {
    // Only the review step may place an order (Enter in an earlier step's
    // input would otherwise submit the form too).
    if (useOrderDraft.getState().step !== 2) return;
    createOrder.mutate(
      {
        retailerId: values.retailerId,
        items: values.items.map(({ productId, quantity }) => ({ productId, quantity })),
        discount: values.discount || undefined,
      },
      {
        onSuccess: (order) => {
          draft.reset();
          router.push(`/orders/${order.id}`);
        },
      },
    );
  };

  if (!hydrated) return <Skeleton className="h-[480px] w-full rounded-xl" />;

  return (
    <form onSubmit={handleSubmit(onSubmit, () => draft.setStep(errors.retailerId ? 0 : errors.items ? 1 : 2))} noValidate className="flex flex-col gap-6">
      <ol className="grid grid-cols-3 gap-2" aria-label="Order steps">
        {STEPS.map((s, i) => (
          <li key={s.title}>
            <button
              type="button"
              onClick={() => i < step && go(i)}
              disabled={i > step}
              aria-current={i === step ? "step" : undefined}
              className={cn(
                "flex w-full flex-col gap-2 rounded-lg text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-default",
              )}
            >
              <span className={cn("h-1.5 rounded-full", i <= step ? "bg-primary" : "bg-border")} />
              <span className="flex items-center gap-2">
                <span className={cn("grid size-6 shrink-0 place-items-center rounded-full text-xs font-semibold", i < step ? "bg-primary text-primary-foreground" : i === step ? "bg-primary/15 text-primary" : "bg-muted text-muted-foreground")}>
                  {i < step ? <Check className="size-3.5" aria-hidden /> : i + 1}
                </span>
                <span className="min-w-0">
                  <span className={cn("block text-sm font-medium", i > step && "text-muted-foreground")}>{s.title}</span>
                  <span className="hidden text-xs text-muted-foreground sm:block">{s.description}</span>
                </span>
              </span>
            </button>
          </li>
        ))}
      </ol>

      <Card>
        <CardHeader>
          <CardTitle>
            <h2 ref={headingRef} tabIndex={-1} className="outline-none">{["Choose the shop", "Add products", "Review & place order"][step]}</h2>
          </CardTitle>
          <CardDescription>
            {step === 0 && "Shops share credit limits across branches. The bar shows how much of the limit is already owed."}
            {step === 1 && "Only your branch's stock is listed. Quantities are reserved the moment the order is placed."}
            {step === 2 && "Prices are confirmed by the server. The order waits for your branch manager's approval."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {step === 0 && (
            <StepRetailer
              selectedId={retailerId}
              error={errors.retailerId?.message}
              onSelect={(r) => {
                draft.setRetailer(r);
                setValue("retailerId", r.id, { shouldValidate: true });
              }}
            />
          )}
          {step === 1 && (
            <StepProducts
              fieldArray={fieldArray}
              register={register}
              errors={errors}
              quantities={(items ?? []).map((i) => i.quantity)}
              setQuantity={(i, q) => setValue(`items.${i}.quantity`, q, { shouldValidate: true })}
            />
          )}
          {step === 2 && (
            <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
              <div className="flex flex-col gap-3">
                <div className="rounded-xl border p-4">
                  <p className="text-xs font-semibold text-muted-foreground uppercase">Shop</p>
                  <p className="mt-1 font-medium">{draft.retailer?.shopName}</p>
                  <p className="text-sm text-muted-foreground">{draft.retailer?.ownerName} · {draft.retailer?.routeArea} · {draft.retailer?.phone}</p>
                </div>
                <ul className="divide-y rounded-xl border">
                  {(items ?? []).map((i) => (
                    <li key={i.productId} className="flex items-center justify-between gap-3 p-3 text-sm">
                      <span className="min-w-0"><span className="block truncate font-medium">{i.name}</span><span className="text-xs text-muted-foreground">{i.quantity} {i.unit} × {formatMoney(i.unitPrice)}</span></span>
                      <span className="font-medium tabular-nums">{formatMoney(i.unitPrice * i.quantity)}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="flex flex-col gap-4 rounded-xl border bg-muted/30 p-4">
                <FormField id="discount" label="Discount (৳)" error={errors.discount} description="Reviewed by your manager when they approve the order." optional>
                  <Input type="number" inputMode="decimal" min={0} step="0.01" {...fieldA11y("discount", errors.discount)} {...register("discount", { valueAsNumber: true })} />
                </FormField>
                <Separator />
                <dl className="flex flex-col gap-2 text-sm">
                  <div className="flex justify-between"><dt className="text-muted-foreground">Items total</dt><dd className="tabular-nums">{formatMoney(total)}</dd></div>
                  <div className="flex justify-between"><dt className="text-muted-foreground">Discount</dt><dd className="tabular-nums">− {formatMoney(Number.isFinite(discount) ? discount : 0)}</dd></div>
                  <div className="flex justify-between text-base font-semibold"><dt>Payable</dt><dd className="tabular-nums">{formatMoney(payable)}</dd></div>
                  <div className="flex justify-between"><dt className="text-muted-foreground">Credit available</dt><dd className="tabular-nums">{credit.isLoading ? <Skeleton className="h-4 w-20" /> : available === null ? "—" : formatMoney(available)}</dd></div>
                </dl>
                {overCredit && (
                  <p role="alert" className="flex gap-2 rounded-lg border border-destructive/40 bg-destructive/5 p-3 text-sm text-destructive">
                    <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />
                    This order is {formatMoney(payable - (available ?? 0))} over the shop&apos;s remaining credit of {formatMoney(credit.data?.availableCredit)} (limit {formatMoney(toNumber(credit.data?.creditLimit))}). Reduce quantities or collect a payment first.
                  </p>
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-between">
        <div className="flex gap-2">
          {step > 0 && <Button type="button" variant="outline" onClick={() => go(step - 1)}><ArrowLeft /> Back</Button>}
          <Button type="button" variant="ghost" className="text-muted-foreground" onClick={() => { draft.reset(); reset({ retailerId: "", items: [], discount: 0 }); }}>
            Start over
          </Button>
        </div>
        {step < 2 ? (
          // Distinct keys matter: without them React reuses this element for the
          // submit button below, and the click that advances to the review step
          // also submits the form — placing the order before it is reviewed.
          <Button key="continue" type="button" onClick={() => go(step + 1)}>Continue <ArrowRight /></Button>
        ) : (
          <Button key="place-order" type="submit" disabled={createOrder.isPending || overCredit || credit.isLoading}>
            {createOrder.isPending ? <Loader2 className="animate-spin" /> : <Send />} Place order · {formatMoney(payable)}
          </Button>
        )}
      </div>
    </form>
  );
}
