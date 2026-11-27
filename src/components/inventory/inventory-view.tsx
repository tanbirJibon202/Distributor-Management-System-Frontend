"use client";

import { Boxes, SlidersHorizontal } from "lucide-react";
import { useCallback, useState } from "react";
import { RoleGate, useRole } from "@/components/auth/session-provider";
import { DataTable, type Column } from "@/components/shared/data-table";
import { SearchInput } from "@/components/shared/search-input";
import { StockBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useBranches, useInventory } from "@/hooks/queries/use-catalog";
import { useUrlState } from "@/hooks/use-url-state";
import { formatMoney, formatRelative, toNumber } from "@/lib/format";
import type { InventoryItem } from "@/types/api";
import { AdjustStockDialog } from "./adjust-stock-dialog";

const KEYS = ["search", "low", "branchId", "sortOrder", "limit"] as const;
const LOW_STOCK = 20;

export function InventoryView() {
  const can = useRole();
  const isAdmin = can("SUPER_ADMIN");
  const canAdjust = can("SUPER_ADMIN", "BRANCH_MANAGER");
  const { values, page, set, reset, isPending } = useUrlState(KEYS);
  const limit = Number(values.limit ?? 10) || 10;
  const [adjusting, setAdjusting] = useState<InventoryItem | null>(null);

  const branches = useBranches({ enabled: isAdmin });
  const query = useInventory({
    page,
    limit,
    search: values.search,
    lowStock: values.low === "1" ? LOW_STOCK : undefined,
    branchId: isAdmin ? values.branchId : undefined,
    sortOrder: values.sortOrder === "desc" ? "desc" : "asc",
  });
  const onSearch = useCallback((v: string) => set({ search: v }), [set]);

  const columns: Column<InventoryItem>[] = [
    {
      key: "product",
      header: "Product",
      cell: (r) => (
        <div className="min-w-0">
          <p className="truncate font-medium">{r.product.name}</p>
          <p className="font-mono text-xs text-muted-foreground">{r.product.sku}</p>
        </div>
      ),
    },
    ...(isAdmin ? [{ key: "branch", header: "Branch", hideBelow: "md" as const, cell: (r: InventoryItem) => <span className="text-muted-foreground">{r.branch.name}</span> }] : []),
    {
      key: "stock",
      header: "On hand",
      headClassName: "text-right",
      className: "text-right",
      cell: (r) => <span className="font-semibold tabular-nums">{r.stock}<span className="ml-1 text-xs font-normal text-muted-foreground">{r.product.unit}</span></span>,
    },
    { key: "level", header: "Level", hideBelow: "sm", cell: (r) => <StockBadge stock={r.stock} threshold={LOW_STOCK} /> },
    {
      key: "value",
      header: "Stock value",
      hideBelow: "lg",
      headClassName: "text-right",
      className: "text-right tabular-nums text-muted-foreground",
      cell: (r) => formatMoney(r.stock * toNumber(r.product.price)),
    },
    { key: "updated", header: "Updated", hideBelow: "xl", cell: (r) => <span className="text-muted-foreground">{formatRelative(r.updatedAt)}</span> },
  ];
  if (canAdjust) {
    columns.push({
      key: "actions",
      header: <span className="sr-only">Actions</span>,
      className: "text-right",
      cell: (r) => <Button size="xs" variant="outline" onClick={() => setAdjusting(r)}><SlidersHorizontal /> Adjust</Button>,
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
        noun="stock lines"
        toolbar={
          <>
            <SearchInput value={values.search} onChange={onSearch} placeholder="Search product or SKU" pending={isPending} />
            <RoleGate roles={["SUPER_ADMIN"]}>
              <Select value={values.branchId ?? "all"} onValueChange={(v) => set({ branchId: v === "all" ? null : v })}>
                <SelectTrigger className="h-9 w-full sm:w-52" aria-label="Branch"><SelectValue placeholder="Branch" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All branches</SelectItem>
                  {branches.data?.map((b) => <SelectItem key={b.id} value={b.id}>{b.name} ({b.code})</SelectItem>)}
                </SelectContent>
              </Select>
            </RoleGate>
            <div className="flex items-center gap-2">
              <Switch id="low-only" checked={values.low === "1"} onCheckedChange={(c) => set({ low: c ? "1" : null })} />
              <Label htmlFor="low-only" className="text-sm font-normal">Low stock only (≤ {LOW_STOCK})</Label>
            </div>
            <Select value={values.sortOrder === "desc" ? "desc" : "asc"} onValueChange={(v) => set({ sortOrder: v === "asc" ? null : v })}>
              <SelectTrigger className="h-9 w-full sm:ml-auto sm:w-44" aria-label="Sort by stock"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="asc">Lowest stock first</SelectItem>
                <SelectItem value="desc">Highest stock first</SelectItem>
              </SelectContent>
            </Select>
          </>
        }
        empty={{
          icon: Boxes,
          title: values.low === "1" ? "Nothing is running low" : "No stock records",
          description: values.low === "1" ? `Every product has more than ${LOW_STOCK} units on hand.` : values.search ? "No product matches that search." : "Stock appears here once products are received into a branch.",
          action: values.search || values.low ? <Button variant="outline" onClick={reset}>Clear filters</Button> : undefined,
        }}
      />
      <AdjustStockDialog row={adjusting} onOpenChange={(o) => !o && setAdjusting(null)} />
    </>
  );
}
