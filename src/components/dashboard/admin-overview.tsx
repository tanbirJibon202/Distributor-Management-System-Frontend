"use client";

import { AlertTriangle, Banknote, Building2, ClipboardList, HandCoins, Package, Store, Users } from "lucide-react";
import { StatusCard, TrendCard } from "@/components/charts/chart-cards";
import { RecentOrdersCard } from "@/components/dashboard/recent-orders-card";
import { ErrorState } from "@/components/shared/error-state";
import { StatCard, StatGrid } from "@/components/shared/stat-card";
import { Card } from "@/components/ui/card";
import { useDashboardStats } from "@/hooks/queries/use-account";
import { useOrders } from "@/hooks/queries/use-orders";
import { buildDailyTrend, statusSeries } from "@/lib/analytics";
import { formatMoneyCompact, formatNumber, toNumber } from "@/lib/format";

export function AdminOverview() {
  const stats = useDashboardStats();
  const recent = useOrders({ limit: 100, sortOrder: "desc" });
  const s = stats.data;

  if (stats.error && !s) return <Card><ErrorState error={stats.error} onRetry={() => stats.refetch()} title="Could not load the dashboard" /></Card>;

  const collected = toNumber(s?.money.collectedRevenue);
  const due = toNumber(s?.money.outstandingDue);
  const rate = collected + due > 0 ? Math.round((collected / (collected + due)) * 100) : 0;

  return (
    <div className="flex flex-col gap-6">
      <StatGrid>
        <StatCard label="Collected revenue" icon={Banknote} accent="success" loading={stats.isLoading} value={formatMoneyCompact(collected)} hint={`${rate}% of billed value collected`} />
        <StatCard label="Outstanding dues" icon={HandCoins} accent="warning" loading={stats.isLoading} value={formatMoneyCompact(due)} hint="Owed by shops on credit" href="/retailers?sort=due" />
        <StatCard label="Orders" icon={ClipboardList} loading={stats.isLoading} value={formatNumber(s?.totals.orders ?? 0)} hint={`${s?.orders.unpaid ?? 0} awaiting payment`} href="/orders" />
        <StatCard label="Low-stock lines" icon={AlertTriangle} accent="danger" loading={stats.isLoading} value={formatNumber(s?.inventory.lowStockItems ?? 0)} hint={`At or below ${s?.inventory.lowStockThreshold ?? 20} units`} href="/inventory?low=1" />
      </StatGrid>

      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <TrendCard
          title="Invoiced vs collected"
          description="Daily value of the latest 100 orders over the past 30 days, by the day each was placed."
          data={recent.data ? buildDailyTrend(recent.data.data) : undefined}
          isLoading={recent.isLoading}
          error={recent.error}
          onRetry={() => recent.refetch()}
        />
        <StatusCard
          title="Orders by status"
          description="Every order in the system, across all branches."
          data={s ? statusSeries(s.orders.byStatus) : undefined}
          isLoading={stats.isLoading}
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <RecentOrdersCard orders={s?.recentOrders} isLoading={stats.isLoading} description="The five newest orders, any branch." />
        <Card className="gap-4 p-5">
          <h3 className="font-heading font-semibold">Network</h3>
          <ul className="grid grid-cols-2 gap-3">
            {[
              { label: "Branches", value: s?.totals.branches, icon: Building2, href: "/admin/branches" },
              { label: "Staff", value: s?.totals.users, icon: Users, href: "/admin/users" },
              { label: "Products", value: s?.totals.products, icon: Package, href: "/products" },
              { label: "Shops", value: s?.totals.retailers, icon: Store, href: "/retailers" },
            ].map((x) => (
              <li key={x.label}>
                <a href={x.href} className="flex flex-col gap-1 rounded-lg border p-3 transition-colors hover:border-primary/40 hover:bg-accent/40">
                  <x.icon className="size-4 text-primary" aria-hidden />
                  <span className="font-heading text-xl font-bold tabular-nums">{stats.isLoading ? "—" : formatNumber(x.value ?? 0)}</span>
                  <span className="text-xs text-muted-foreground">{x.label}</span>
                </a>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}
