"use client";

import { ChevronDown, ScrollText } from "lucide-react";
import { Fragment, useState } from "react";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { PaginationBar } from "@/components/shared/pagination-bar";
import { RoleBadge } from "@/components/shared/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useAuditLogs } from "@/hooks/queries/use-account";
import { useUrlState } from "@/hooks/use-url-state";
import { formatDateTime, titleCase } from "@/lib/format";
import { cn } from "@/lib/utils";

const KEYS = ["limit"] as const;

const ACTION_TONE: Record<string, string> = {
  PAYMENT_REFUND: "bg-destructive/10 text-destructive",
  PAYMENT_FAILED: "bg-destructive/10 text-destructive",
  USER_DEACTIVATE: "bg-destructive/10 text-destructive",
  PAYMENT_SUCCESS: "bg-success/12 text-success",
  ORDER_CREATE: "bg-primary/12 text-primary",
  ROLE_CHANGE: "bg-info/12 text-info",
  INVENTORY_ADJUST: "bg-warning/15 text-warning",
};

/** Every state change, who made it and from where — newest first. */
export function AuditView() {
  const { values, page, set, isPending } = useUrlState(KEYS);
  const limit = Number(values.limit ?? 20) || 20;
  const query = useAuditLogs({ page, limit });
  const [open, setOpen] = useState<string | null>(null);

  if (query.error && !query.data) return <Card><ErrorState error={query.error} onRetry={() => query.refetch()} /></Card>;

  return (
    <Card className="gap-0 overflow-hidden py-0">
      {query.isLoading ? (
        <div className="flex flex-col gap-2 p-4">{Array.from({ length: 10 }, (_, i) => <Skeleton key={i} className="h-10" />)}</div>
      ) : query.data?.data.length === 0 ? (
        <EmptyState icon={ScrollText} title="No activity recorded yet" description="Orders, payments, role changes and stock adjustments will be logged here." />
      ) : (
        <div className={cn("transition-opacity", (query.isFetching || isPending) && "opacity-60")}>
          <Table>
            <TableHeader className="bg-muted/40">
              <TableRow>
                <TableHead className="px-4">When</TableHead>
                <TableHead className="px-4">Action</TableHead>
                <TableHead className="hidden px-4 md:table-cell">By</TableHead>
                <TableHead className="hidden px-4 lg:table-cell">Entity</TableHead>
                <TableHead className="hidden px-4 xl:table-cell">IP</TableHead>
                <TableHead className="px-4"><span className="sr-only">Details</span></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {query.data?.data.map((log) => (
                <Fragment key={log.id}>
                  <TableRow>
                    <TableCell className="px-4 py-3 whitespace-nowrap text-muted-foreground">{formatDateTime(log.createdAt)}</TableCell>
                    <TableCell className="px-4"><span className={cn("rounded-md px-2 py-0.5 font-mono text-[11px] font-medium", ACTION_TONE[log.action] ?? "bg-muted text-muted-foreground")}>{log.action}</span></TableCell>
                    <TableCell className="hidden px-4 md:table-cell">
                      <div className="flex items-center gap-2"><span className="font-medium">{log.user.name}</span><RoleBadge role={log.user.role} /></div>
                    </TableCell>
                    <TableCell className="hidden px-4 lg:table-cell"><Badge variant="outline">{titleCase(log.entity)}</Badge> <span className="font-mono text-xs text-muted-foreground">{log.entityId.slice(0, 8)}</span></TableCell>
                    <TableCell className="hidden px-4 font-mono text-xs text-muted-foreground xl:table-cell">{log.ipAddress ?? "—"}</TableCell>
                    <TableCell className="px-4 text-right">
                      {log.details && (
                        <Button size="icon-xs" variant="ghost" aria-expanded={open === log.id} aria-label="Show details" onClick={() => setOpen(open === log.id ? null : log.id)}>
                          <ChevronDown className={cn("transition-transform", open === log.id && "rotate-180")} />
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                  {open === log.id && log.details && (
                    <TableRow className="bg-muted/30 hover:bg-muted/30">
                      <TableCell colSpan={6} className="px-4 py-3">
                        <dl className="grid gap-x-6 gap-y-1 text-xs sm:grid-cols-2 lg:grid-cols-3">
                          {Object.entries(log.details).map(([k, v]) => (
                            <div key={k} className="flex gap-2"><dt className="text-muted-foreground">{k}</dt><dd className="truncate font-mono">{typeof v === "object" ? JSON.stringify(v) : String(v)}</dd></div>
                          ))}
                        </dl>
                      </TableCell>
                    </TableRow>
                  )}
                </Fragment>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
      <PaginationBar meta={query.data?.meta} onPageChange={(p) => set({ page: p })} onLimitChange={(l) => set({ limit: l })} noun="events" sizes={[20, 50, 100]} />
    </Card>
  );
}
