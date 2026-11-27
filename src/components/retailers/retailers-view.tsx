"use client";

import { Store, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useRole } from "@/components/auth/session-provider";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { DataTable, type Column } from "@/components/shared/data-table";
import { SearchInput } from "@/components/shared/search-input";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useDeleteRetailer, useRetailers } from "@/hooks/queries/use-catalog";
import { useDebounce } from "@/hooks/use-debounce";
import { useUrlState } from "@/hooks/use-url-state";
import { formatMoney, toNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Retailer } from "@/types/api";

const KEYS = ["search", "routeArea", "sort", "limit"] as const;
const SORTS: Record<string, { sortBy: string; sortOrder: "asc" | "desc"; label: string }> = {
  newest: { sortBy: "createdAt", sortOrder: "desc", label: "Newest" },
  name: { sortBy: "shopName", sortOrder: "asc", label: "Shop name A–Z" },
  due: { sortBy: "dueBalance", sortOrder: "desc", label: "Highest due first" },
};

export function RetailersView() {
  const can = useRole();
  const canManage = can("SUPER_ADMIN", "BRANCH_MANAGER");
  const { values, page, set, reset, isPending } = useUrlState(KEYS);
  const sort = SORTS[values.sort ?? "newest"] ?? SORTS.newest;
  const limit = Number(values.limit ?? 10) || 10;
  const query = useRetailers({ page, limit, search: values.search, routeArea: values.routeArea, sortBy: sort.sortBy, sortOrder: sort.sortOrder });
  const del = useDeleteRetailer();
  const [deleting, setDeleting] = useState<Retailer | null>(null);
  const onSearch = useCallback((v: string) => set({ search: v }), [set]);

  const [route, setRoute] = useState(values.routeArea ?? "");
  const dRoute = useDebounce(route, 500);
  useEffect(() => setRoute(values.routeArea ?? ""), [values.routeArea]);
  useEffect(() => {
    if (dRoute.trim() !== (values.routeArea ?? "")) set({ routeArea: dRoute.trim() });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dRoute]);

  const columns: Column<Retailer>[] = [
    {
      key: "shop",
      header: "Shop",
      cell: (r) => (
        <div className="min-w-0">
          <p className="truncate font-medium">{r.shopName}</p>
          <p className="truncate text-xs text-muted-foreground">{r.ownerName} · <a href={`tel:${r.phone}`} className="hover:text-foreground">{r.phone}</a></p>
        </div>
      ),
    },
    { key: "route", header: "Route", hideBelow: "md", cell: (r) => <span className="text-muted-foreground">{r.routeArea}</span> },
    {
      key: "credit",
      header: "Credit used",
      cell: (r) => {
        const limit = toNumber(r.creditLimit);
        const due = toNumber(r.dueBalance);
        const pct = limit > 0 ? Math.min(100, (due / limit) * 100) : 0;
        return (
          <div className="w-36 sm:w-44">
            <div className="mb-1 flex justify-between text-xs tabular-nums">
              <span className={cn("font-medium", pct >= 90 && "text-destructive")}>{formatMoney(due)}</span>
              <span className="text-muted-foreground">{Math.round(pct)}%</span>
            </div>
            <Progress value={pct} aria-label={`${Math.round(pct)}% of credit used`} className={cn("h-1.5", pct >= 90 && "[&>div]:bg-destructive", pct >= 70 && pct < 90 && "[&>div]:bg-warning")} />
          </div>
        );
      },
    },
    {
      key: "available",
      header: "Available",
      hideBelow: "lg",
      headClassName: "text-right",
      className: "text-right tabular-nums",
      cell: (r) => (
        <div>
          <p className="font-medium">{formatMoney(toNumber(r.creditLimit) - toNumber(r.dueBalance))}</p>
          <p className="text-xs text-muted-foreground">of {formatMoney(r.creditLimit)}</p>
        </div>
      ),
    },
  ];
  if (canManage) {
    columns.push({
      key: "actions",
      header: <span className="sr-only">Actions</span>,
      className: "text-right",
      cell: (r) => {
        const owes = toNumber(r.dueBalance) > 0;
        const btn = (
          <Button size="icon-xs" variant="ghost" aria-label={`Remove ${r.shopName}`} disabled={owes} onClick={() => setDeleting(r)}>
            <Trash2 />
          </Button>
        );
        return owes ? (
          <Tooltip>
            <TooltipTrigger asChild><span tabIndex={0}>{btn}</span></TooltipTrigger>
            <TooltipContent>Can&apos;t remove a shop that still owes {formatMoney(r.dueBalance)}</TooltipContent>
          </Tooltip>
        ) : btn;
      },
    });
  }

  return (
    <>
      <DataTable
        columns={columns}
        rows={query.data?.data}
        rowKey={(r) => r.id}
        isLoading={query.isLoading}
        isFetching={query.isFetching || isPending}
        error={query.error}
        onRetry={() => query.refetch()}
        meta={query.data?.meta}
        onPageChange={(p) => set({ page: p })}
        onLimitChange={(l) => set({ limit: l })}
        noun="shops"
        toolbar={
          <>
            <SearchInput value={values.search} onChange={onSearch} placeholder="Shop, owner or phone" pending={isPending} />
            <Input value={route} onChange={(e) => setRoute(e.target.value)} placeholder="Route area (exact)" className="h-9 w-full sm:w-44" aria-label="Filter by route area" />
            <Select value={values.sort ?? "newest"} onValueChange={(v) => set({ sort: v === "newest" ? null : v })}>
              <SelectTrigger className="h-9 w-full sm:ml-auto sm:w-48" aria-label="Sort shops"><SelectValue /></SelectTrigger>
              <SelectContent>{Object.entries(SORTS).map(([k, s]) => <SelectItem key={k} value={k}>{s.label}</SelectItem>)}</SelectContent>
            </Select>
          </>
        }
        empty={{
          icon: Store,
          title: values.search || values.routeArea ? "No shops match" : "No shops yet",
          description: values.search || values.routeArea ? "Route areas match exactly — check the spelling, or clear the filters." : "Add the shops your SRs visit so they can take orders on credit.",
          action: values.search || values.routeArea ? <Button variant="outline" onClick={reset}>Clear filters</Button> : undefined,
        }}
      />
      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(o) => !o && setDeleting(null)}
        title={`Remove ${deleting?.shopName}?`}
        description="SRs will no longer be able to take orders for this shop. Its past orders and invoices stay on record."
        confirmLabel="Remove shop"
        destructive
        pending={del.isPending}
        onConfirm={() => deleting && del.mutate(deleting.id, { onSettled: () => setDeleting(null) })}
      />
    </>
  );
}
