import { Check, X } from "lucide-react";
import { ORDER_FLOW } from "@/lib/orders";
import { cn } from "@/lib/utils";
import type { OrderStatus } from "@/types/api";

const STEP_COPY: Record<OrderStatus, string> = {
  PENDING: "Taken by SR — stock & credit reserved",
  APPROVED: "Approved by branch",
  DISPATCHED: "Out for delivery",
  DELIVERED: "Received by the shop",
  CANCELLED: "Cancelled — stock & credit released",
};

/** The fulfilment state machine as a stepper. */
export function OrderTimeline({ status }: { status: OrderStatus }) {
  if (status === "CANCELLED") {
    return (
      <div className="flex items-center gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm">
        <span className="grid size-8 place-items-center rounded-full bg-destructive text-white"><X className="size-4" aria-hidden /></span>
        <div>
          <p className="font-medium text-destructive">Order cancelled</p>
          <p className="text-muted-foreground">{STEP_COPY.CANCELLED}</p>
        </div>
      </div>
    );
  }
  const current = ORDER_FLOW.indexOf(status);
  return (
    <ol className="grid grid-cols-1 gap-3 sm:grid-cols-4 sm:gap-0" aria-label="Order progress">
      {ORDER_FLOW.map((step, i) => {
        const done = i < current || status === "DELIVERED";
        const active = i === current && status !== "DELIVERED";
        return (
          <li key={step} className="relative flex items-start gap-3 sm:flex-col sm:items-center sm:text-center" aria-current={active ? "step" : undefined}>
            {i < ORDER_FLOW.length - 1 && (
              <span aria-hidden className={cn("absolute top-4 left-[calc(50%+20px)] hidden h-0.5 w-[calc(100%-40px)] sm:block", i < current ? "bg-primary" : "bg-border")} />
            )}
            <span
              className={cn(
                "relative z-10 grid size-8 shrink-0 place-items-center rounded-full border-2 text-xs font-semibold",
                done && "border-primary bg-primary text-primary-foreground",
                active && "border-primary bg-background text-primary ring-4 ring-primary/15",
                !done && !active && "border-border bg-background text-muted-foreground",
              )}
            >
              {done ? <Check className="size-4" aria-hidden /> : i + 1}
            </span>
            <div className="sm:mt-2">
              <p className={cn("text-sm font-medium", !done && !active && "text-muted-foreground")}>{step.charAt(0) + step.slice(1).toLowerCase()}</p>
              <p className="text-xs text-muted-foreground">{STEP_COPY[step]}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
