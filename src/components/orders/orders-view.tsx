"use client";

import { ClipboardList, FilePlus2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback } from "react";
import { useSession } from "@/components/auth/session-provider";
import { DataTable, type Column } from "@/components/shared/data-table";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useOrders } from "@/hooks/queries/use-orders";
import { useUrlState } from "@/hooks/use-url-state";
import { formatDate, formatMoney, toNumber } from "@/lib/format";
import { ORDER_STATUSES, canChangeStatus } from "@/lib/orders";
import type { Order, OrderStatus } from "@/types/api";
import { StatusActions } from "./status-actions";

const KEYS = ["status", "sortOrder", "limit"] as const;

export function OrdersView() {
  const { role } = useSession();
  const router = useRouter();
  const { values, page, set, isPending } = useUrlState(KEYS);
  const status = ORDER_STATUSES.includes(values.status as OrderStatus) ? (values.status as OrderStatus) : undefined;
  const limit = Number(values.limit ?? 10) || 10;

  const query = useOrders({ page, limit, status, sortOrder: values.sortOrder === "asc" ? "asc" : "desc" });
  const onPage = useCallback((p: number) => set({ page: p }), [set]);

  const columns: Column<Order>[] = [
    {
      key: "invoice",
      header: "Invoice",
      cell: (o) => (
        <Link href={`/orders/${o.id}`} className="font-mono text-[13px] font-medium text-primary hover:underline" onClick={(e) => e.stopPropagation()}>
          {o.invoiceNo}
        </Link>
      ),
    },
    {
      key: "retailer",
      header: "Shop",
      cell: (o) => (
        <div className="min-w-0">
          <p className="truncate font-medium">{o.retailer.shopName}</p>
          <p className="truncate text-xs text-muted-foreground">{o.retailer.routeArea} · {o.items.length} item{o.items.length === 1 ? "" : "s"}</p>
        </div>
      ),
    },
    {
      key: "amount",
      header: "Payable",
      headClassName: "text-right",
      className: "text-right tabular-nums",
      cell: (o) => (
        <div>
          <p className="font-medium">{formatMoney(o.payableAmount)}</p>
          {toNumber(o.paidAmount) > 0 && <p className="text-xs text-muted-foreground">paid {formatMoney(o.paidAmount)}</p>}
        </div>
      ),
    },
    { key: "status", header: "Status", cell: (o) => <OrderStatusBadge status={o.status} /> },
    { key: "payment", header: "Payment", hideBelow: "md", cell: (o) => <PaymentStatusBadge status={o.paymentStatus} /> },
    { key: "date", header: "Placed", hideBelow: "lg", cell: (o) => <span className="text-muted-foreground">{formatDate(o.createdAt)}</span> },
    { key: "due", header: "Due", hideBelow: "xl", cell: (o) => <span className="text-muted-foreground">{formatDate(o.dueDate)}</span> },
  ];

  if (canChangeStatus(role)) {
    columns.push({
      key: "actions",
      header: <span className="sr-only">Actions</span>,
      className: "text-right",
      cell: (o) => <StatusActions orderId={o.id} invoiceNo={o.invoiceNo} status={o.status} />,
    });
  }

  return (
    <DataTable
      columns={columns}
      rows={query.data?.data}
      rowKey={(o) => o.id}
      isLoading={query.isLoading}
      isFetching={query.isFetching || isPending}
      error={query.error}
      onRetry={() => query.refetch()}
      meta={query.data?.meta}
      onPageChange={onPage}
      onLimitChange={(l) => set({ limit: l })}
      noun="orders"
      onRowClick={(o) => router.push(`/orders/${o.id}`)}
      toolbar={
        <>
          <Tabs value={status ?? "ALL"} onValueChange={(v) => set({ status: v === "ALL" ? null : v })} className="min-w-0 overflow-x-auto">
            <TabsList>
              <TabsTrigger value="ALL">All</TabsTrigger>
              {ORDER_STATUSES.map((s) => (
                <TabsTrigger key={s} value={s}>{s.charAt(0) + s.slice(1).toLowerCase()}</TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
          <Select value={values.sortOrder === "asc" ? "asc" : "desc"} onValueChange={(v) => set({ sortOrder: v === "desc" ? null : v })}>
            <SelectTrigger className="h-9 w-full sm:ml-auto sm:w-40" aria-label="Sort orders">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="desc">Newest first</SelectItem>
              <SelectItem value="asc">Oldest first</SelectItem>
            </SelectContent>
          </Select>
        </>
      }
      empty={{
        icon: ClipboardList,
        title: status ? `No ${status.toLowerCase()} orders` : "No orders yet",
        description:
          role === "FIELD_SR"
            ? "Orders you take on your route will appear here."
            : status
              ? "Try another status, or clear the filter."
              : "When SRs take orders for their shops, they will show up here for approval.",
        action:
          role === "FIELD_SR" ? (
            <Button asChild><Link href="/sr/new-order"><FilePlus2 /> Take an order</Link></Button>
          ) : status ? (
            <Button variant="outline" onClick={() => set({ status: null })}>Show all orders</Button>
          ) : undefined,
      }}
    />
  );
}
