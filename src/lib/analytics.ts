import { eachDayOfInterval, format, startOfDay, subDays } from "date-fns";
import { toNumber } from "@/lib/format";
import type { Order, OrderStatus } from "@/types/api";

export type TrendPoint = { date: string; label: string; invoiced: number; collected: number };

/**
 * Daily invoiced vs collected value for the last `days` days, bucketed by the
 * day each order was placed. Built from a page of recent orders — the backend
 * has no time-series endpoint, so callers say which sample it covers.
 */
export function buildDailyTrend(orders: Order[], days = 30): TrendPoint[] {
  const end = startOfDay(new Date());
  const start = subDays(end, days - 1);
  const buckets = new Map<string, TrendPoint>();
  for (const d of eachDayOfInterval({ start, end })) {
    const key = format(d, "yyyy-MM-dd");
    buckets.set(key, { date: key, label: format(d, "d MMM"), invoiced: 0, collected: 0 });
  }
  for (const o of orders) {
    if (o.status === "CANCELLED") continue;
    const b = buckets.get(format(new Date(o.createdAt), "yyyy-MM-dd"));
    if (!b) continue;
    b.invoiced += toNumber(o.payableAmount);
    b.collected += toNumber(o.paidAmount);
  }
  return [...buckets.values()];
}

export function summarizeOrders(orders: Order[]) {
  const live = orders.filter((o) => o.status !== "CANCELLED");
  const invoiced = live.reduce((s, o) => s + toNumber(o.payableAmount), 0);
  const collected = live.reduce((s, o) => s + toNumber(o.paidAmount), 0);
  const now = Date.now();
  const overdue = live.filter((o) => toNumber(o.payableAmount) > toNumber(o.paidAmount) && new Date(o.dueDate).getTime() < now);
  return {
    count: live.length,
    invoiced,
    collected,
    outstanding: invoiced - collected,
    collectionRate: invoiced > 0 ? collected / invoiced : 0,
    overdueCount: overdue.length,
    averageOrder: live.length ? invoiced / live.length : 0,
  };
}

export const STATUS_ORDER: OrderStatus[] = ["PENDING", "APPROVED", "DISPATCHED", "DELIVERED", "CANCELLED"];

export const statusSeries = (counts: Partial<Record<OrderStatus, number>>) =>
  STATUS_ORDER.map((s) => ({ status: s, label: s.charAt(0) + s.slice(1).toLowerCase(), count: counts[s] ?? 0 }));
