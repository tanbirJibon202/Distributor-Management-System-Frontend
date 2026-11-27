"use client";

import { ArrowRight, ClipboardList } from "lucide-react";
import Link from "next/link";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { OrderStatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatMoney, formatRelative } from "@/lib/format";
import type { Money, OrderStatus } from "@/types/api";

type RecentOrder = {
  id: string;
  invoiceNo: string;
  payableAmount: Money;
  status: OrderStatus;
  createdAt: string;
  retailer: { shopName: string };
};

export function RecentOrdersCard({
  title = "Recent orders",
  description,
  orders,
  isLoading,
  error,
  onRetry,
  actions,
  href = "/orders",
  emptyText = "No orders yet.",
}: {
  title?: string;
  description?: string;
  orders: RecentOrder[] | undefined;
  isLoading?: boolean;
  error?: unknown;
  onRetry?: () => void;
  actions?: (order: RecentOrder) => React.ReactNode;
  href?: string;
  emptyText?: string;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
        <CardAction>
          <Button asChild variant="ghost" size="sm"><Link href={href}>View all <ArrowRight /></Link></Button>
        </CardAction>
      </CardHeader>
      <CardContent>
        {error && !orders ? (
          <ErrorState error={error} onRetry={onRetry} />
        ) : isLoading || !orders ? (
          <div className="flex flex-col gap-2">{Array.from({ length: 5 }, (_, i) => <Skeleton key={i} className="h-12" />)}</div>
        ) : orders.length === 0 ? (
          <EmptyState icon={ClipboardList} title={emptyText} className="py-8" />
        ) : (
          <ul className="-mx-2 flex flex-col">
            {orders.map((o) => (
              <li key={o.id} className="flex items-center gap-3 rounded-lg px-2 py-2.5 hover:bg-muted/50">
                <Link href={`/orders/${o.id}`} className="min-w-0 flex-1 outline-none focus-visible:underline">
                  <p className="truncate text-sm font-medium">{o.retailer.shopName}</p>
                  <p className="truncate text-xs text-muted-foreground"><span className="font-mono">{o.invoiceNo}</span> · {formatRelative(o.createdAt)}</p>
                </Link>
                <div className="flex shrink-0 flex-col items-end gap-1">
                  <span className="text-sm font-medium tabular-nums">{formatMoney(o.payableAmount)}</span>
                  <OrderStatusBadge status={o.status} />
                </div>
                {actions?.(o)}
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
