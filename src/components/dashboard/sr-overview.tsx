"use client";

import { Banknote, ClipboardList, FilePlus2, HandCoins, Percent } from "lucide-react";
import Link from "next/link";
import { StatusCard, TrendCard } from "@/components/charts/chart-cards";
import { RecentOrdersCard } from "@/components/dashboard/recent-orders-card";
import { StatCard, StatGrid } from "@/components/shared/stat-card";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useMe } from "@/hooks/queries/use-account";
import { useOrders } from "@/hooks/queries/use-orders";
import { buildDailyTrend, STATUS_ORDER, summarizeOrders } from "@/lib/analytics";
import { formatMoneyCompact, formatNumber } from "@/lib/format";

export function SrOverview() {
  const me = useMe();
  // /orders is already scoped to the signed-in SR by the backend.
  const recent = useOrders({ limit: 100, sortOrder: "desc" });
  const orders = recent.data?.data;
  const s = orders ? summarizeOrders(orders) : null;
  const byStatus = orders
    ? STATUS_ORDER.map((st) => ({ status: st, label: st.charAt(0) + st.slice(1).toLowerCase(), count: orders.filter((o) => o.status === st).length }))
    : undefined;

  return (
    <div className="flex flex-col gap-6">
      <Card className="flex-col items-start gap-4 bg-gradient-to-br from-primary to-[color-mix(in_oklch,var(--primary),black_25%)] p-5 text-primary-foreground sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div>
          <p className="text-sm text-primary-foreground/80">Assalamu alaikum{me.data ? `, ${me.data.name.split(" ")[0]}` : ""} 👋</p>
          <h2 className="mt-1 font-heading text-xl font-bold">Ready for today&apos;s route?</h2>
          <p className="mt-1 text-sm text-primary-foreground/80">{me.data?.branch ? `${me.data.branch.name} · ` : ""}Credit and stock are checked live as you build each order.</p>
        </div>
        <Button asChild size="lg" variant="secondary" className="h-10"><Link href="/sr/new-order"><FilePlus2 /> Take an order</Link></Button>
      </Card>

      <StatGrid>
        <StatCard label="Orders taken" icon={ClipboardList} loading={recent.isLoading} value={formatNumber(recent.data?.meta.total ?? 0)} hint={`Avg ${formatMoneyCompact(s?.averageOrder ?? 0)} per order`} href="/orders" />
        <StatCard label="Sales value" icon={Banknote} accent="info" loading={recent.isLoading} value={formatMoneyCompact(s?.invoiced ?? 0)} hint="Latest 100 orders, excluding cancelled" />
        <StatCard label="Collected" icon={HandCoins} accent="success" loading={recent.isLoading} value={formatMoneyCompact(s?.collected ?? 0)} hint={`${formatMoneyCompact(s?.outstanding ?? 0)} still to collect`} />
        <StatCard label="Collection rate" icon={Percent} accent="warning" loading={recent.isLoading} value={`${Math.round((s?.collectionRate ?? 0) * 100)}%`} hint={`${s?.overdueCount ?? 0} past due date`} />
      </StatGrid>

      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <TrendCard
          title="My sales"
          description="What you invoiced and what's been collected, per day over the past 30 days."
          data={orders ? buildDailyTrend(orders) : undefined}
          isLoading={recent.isLoading}
          error={recent.error}
          onRetry={() => recent.refetch()}
        />
        <StatusCard title="Where my orders are" description="Your latest 100 orders by stage." data={byStatus} isLoading={recent.isLoading} />
      </div>

      <RecentOrdersCard orders={orders?.slice(0, 6)} isLoading={recent.isLoading} error={recent.error} onRetry={() => recent.refetch()} title="My latest orders" emptyText="You haven't taken an order yet" />
    </div>
  );
}
