"use client";

import { Ban, CheckCircle2, ChevronDown, PackageCheck, Truck } from "lucide-react";
import { useState } from "react";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useUpdateOrderStatus } from "@/hooks/queries/use-orders";
import { ORDER_TRANSITIONS, TRANSITION_LABEL } from "@/lib/orders";
import type { OrderStatus } from "@/types/api";

const ICON: Partial<Record<OrderStatus, typeof Truck>> = {
  APPROVED: CheckCircle2,
  DISPATCHED: Truck,
  DELIVERED: PackageCheck,
  CANCELLED: Ban,
};

/**
 * Next-step actions for an order. Only transitions the backend accepts are
 * offered; cancelling asks first because it releases stock and credit.
 */
export function StatusActions({
  orderId,
  invoiceNo,
  status,
  size = "sm",
  variant = "dropdown",
}: {
  orderId: string;
  invoiceNo: string;
  status: OrderStatus;
  size?: "sm" | "default";
  variant?: "dropdown" | "buttons";
}) {
  const mutation = useUpdateOrderStatus();
  const [confirmCancel, setConfirmCancel] = useState(false);
  const next = ORDER_TRANSITIONS[status];
  if (next.length === 0) return null;

  const run = (to: OrderStatus) => {
    if (to === "CANCELLED") setConfirmCancel(true);
    else mutation.mutate({ id: orderId, status: to });
  };

  const cancelDialog = (
    <ConfirmDialog
      open={confirmCancel}
      onOpenChange={setConfirmCancel}
      title={`Cancel ${invoiceNo}?`}
      description="The reserved stock goes back to the branch and the shop's credit is released. A cancelled order cannot be reopened. Orders with a pending or settled payment must be refunded first."
      confirmLabel="Cancel order"
      destructive
      pending={mutation.isPending}
      onConfirm={() =>
        mutation.mutate({ id: orderId, status: "CANCELLED" }, { onSettled: () => setConfirmCancel(false) })
      }
    />
  );

  if (variant === "buttons") {
    return (
      <div className="flex flex-wrap gap-2">
        {next.map((to) => {
          const Icon = ICON[to] ?? CheckCircle2;
          return (
            <Button
              key={to}
              size={size}
              variant={to === "CANCELLED" ? "destructive" : "default"}
              disabled={mutation.isPending}
              onClick={() => run(to)}
            >
              <Icon /> {TRANSITION_LABEL[to]}
            </Button>
          );
        })}
        {cancelDialog}
      </div>
    );
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="xs" disabled={mutation.isPending} onClick={(e) => e.stopPropagation()}>
            Update <ChevronDown />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" onClick={(e) => e.stopPropagation()}>
          <DropdownMenuLabel className="text-xs text-muted-foreground">{invoiceNo}</DropdownMenuLabel>
          <DropdownMenuSeparator />
          {next.map((to) => {
            const Icon = ICON[to] ?? CheckCircle2;
            return (
              <DropdownMenuItem key={to} variant={to === "CANCELLED" ? "destructive" : "default"} onSelect={() => run(to)}>
                <Icon /> {TRANSITION_LABEL[to]}
              </DropdownMenuItem>
            );
          })}
        </DropdownMenuContent>
      </DropdownMenu>
      {cancelDialog}
    </>
  );
}
