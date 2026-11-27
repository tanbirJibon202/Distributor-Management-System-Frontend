"use client";

import { AlertTriangle, CheckCircle2, Clock, HandCoins, Truck } from "lucide-react";
import Link from "next/link";
import { StatusCard, TrendCard } from "@/components/charts/chart-cards";
import { StatusActions } from "@/components/orders/status-actions";
import { EmptyState } from "@/components/shared/empty-state";
import { StatCard, StatGrid } from "@/components/shared/stat-card";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useInventory } from "@/hooks/queries/use-catalog";
import { useOrderCount, useOrders } from "@/hooks/queries/use-orders";
import { buildDailyTrend, STATUS_ORDER, summarizeOrders } from "@/lib/analytics";
import { formatMoneyCompact, formatNumber } from "@/lib/format";
import type { Order } from "@/types/api";

export function ManagerOverview() {
  // The analytics endpoint is head-office only, so a manager's numbers are
  // assembled from branch-scoped endpoints: one tiny count query per status,
  // and the latest 100 orders for value figures.
  const counts = {
    PENDING: useOrderCount("PENDING"),
    APPROVED: useOrderCount("APPROVED"),
    DISPATCHED: useOrderCount("DISPATCHED"),
    DELIVERED: useOrderCount("DELIVERED"),
    CANCELLED: useOrderCount("CANCELLED"),
  };
  const recent = useOrders({ limit: 100, sortOrder: "desc" });
  const pending = useOrders({ status: "PENDING", limit: 5, sortOrder: "asc" });
  const lowStock = useInventory({ lowStock: 20, limit: 6, sortOrder: "asc" });
  const summary = recent.data ? summarizeOrders(recent.data.data) : null;
  const countsLoading = Object.values(counts).some((c) => c.isLoading);

  return (
    <div className="flex flex-col gap-6">
      <StatGrid>
        <StatCard label="Awaiting approval" icon={Clock} accent="warning" loading={counts.PENDING.isLoading} value={formatNumber(counts.PENDING.data ?? 0)} hint="Holding stock & credit" href="/orders?status=PENDING" />
        <StatCard label="Ready to dispatch" icon={Truck} accent="info" loading={counts.APPROVED.isLoading} value={formatNumber(counts.APPROVED.data ?? 0)} hint={`${counts.DISPATCHED.data ?? 0} on the road now`} href="/orders?status=APPROVED" />
        <StatCard label="Delivered" icon={CheckCircle2} accent="success" loading={counts.DELIVERED.isLoading} value={formatNumber(counts.DELIVERED.data ?? 0)} hint="All time, this branch" href="/orders?status=DELIVERED" />
        <StatCard label="Uncollected" icon={HandCoins} accent="danger" loading={recent.isLoading} value={formatMoneyCompact(summary?.outstanding ?? 0)} hint={`${summary?.overdueCount ?? 0} overdue · latest 100 orders`} />
      </StatGrid>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Approval queue</CardTitle>
            <CardDescription>Oldest first. Approving lets the warehouse pick it; cancelling returns stock and credit.</CardDescription>
            <CardAction><Button asChild variant="ghost" size="sm"><Link href="/orders?status=PENDING">All pending</Link></Button></CardAction>
          </CardHeader>
          <CardContent>
            {pending.isLoading ? (
              <div className="flex flex-col gap-2">{Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-12" />)}</div>
            ) : pending.data?.data.length === 0 ? (
              <EmptyState icon={CheckCircle2} title="Nothing waiting" description="Every order from your SRs has been reviewed." className="py-8" />
            ) : (
              <RecentOrdersList orders={pending.data?.data ?? []} />
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Running low</CardTitle>
            <CardDescription>Products at or below 20 units in your branch.</CardDescription>
            <CardAction><Button asChild variant="ghost" size="sm"><Link href="/inventory?low=1">Restock</Link></Button></CardAction>
          </CardHeader>
          <CardContent>
            {lowStock.isLoading ? (
              <div className="flex flex-col gap-2">{Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-10" />)}</div>
            ) : lowStock.data?.data.length === 0 ? (
              <EmptyState icon={CheckCircle2} title="Stock looks healthy" description="No product is at or below 20 units." className="py-8" />
            ) : (
              <ul className="flex flex-col divide-y">
                {lowStock.data?.data.map((r) => (
                  <li key={r.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                    <span className="min-w-0 truncate">{r.product.name}</span>
                    <span className={r.stock === 0 ? "flex items-center gap-1 font-semibold text-destructive" : "font-semibold text-warning"}>
                      {r.stock === 0 && <AlertTriangle className="size-3.5" aria-hidden />}{r.stock} {r.product.unit}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <TrendCard
          title="Branch sales"
          description="Invoiced vs collected per day, past 30 days (latest 100 orders)."
          data={recent.data ? buildDailyTrend(recent.data.data) : undefined}
          isLoading={recent.isLoading}
          error={recent.error}
          onRetry={() => recent.refetch()}
        />
        <StatusCard
          title="Pipeline"
          description="All orders from your branch by stage."
          data={countsLoading ? undefined : STATUS_ORDER.map((s) => ({ status: s, label: s.charAt(0) + s.slice(1).toLowerCase(), count: counts[s].data ?? 0 }))}
          isLoading={countsLoading}
        />
      </div>
    </div>
  );
}

function RecentOrdersList({ orders }: { orders: Order[] }) {
  return (
    <ul className="-mx-2 flex flex-col">
      {orders.map((o) => (
        <li key={o.id} className="flex items-center gap-3 rounded-lg px-2 py-2.5 hover:bg-muted/50">
          <Link href={`/orders/${o.id}`} className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{o.retailer.shopName}</p>
            <p className="truncate text-xs text-muted-foreground"><span className="font-mono">{o.invoiceNo}</span> · {formatMoneyCompact(o.payableAmount)}</p>
          </Link>
          <StatusActions orderId={o.id} invoiceNo={o.invoiceNo} status={o.status} />
        </li>
      ))}
    </ul>
  );
}
