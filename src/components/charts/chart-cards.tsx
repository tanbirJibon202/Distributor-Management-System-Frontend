"use client";

import { BarChart3, LineChart, Table2 } from "lucide-react";
import dynamic from "next/dynamic";
import { useState } from "react";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { TrendPoint } from "@/lib/analytics";
import { formatMoney } from "@/lib/format";
import { TrendLegend } from "./trend-chart";

// Recharts is the heaviest client dependency; it loads only on dashboards,
// after the page shell, with a same-sized skeleton so nothing shifts.
const TrendChart = dynamic(() => import("./trend-chart"), { ssr: false, loading: () => <Skeleton className="h-64 w-full sm:h-72" /> });
const StatusChart = dynamic(() => import("./status-chart"), { ssr: false, loading: () => <Skeleton className="h-64 w-full sm:h-72" /> });

type CardState = { isLoading?: boolean; error?: unknown; onRetry?: () => void };

export function TrendCard({ data, title, description, isLoading, error, onRetry }: CardState & { data: TrendPoint[] | undefined; title: string; description: string }) {
  const [asTable, setAsTable] = useState(false);
  const rows = (data ?? []).filter((d) => d.invoiced > 0 || d.collected > 0).reverse();
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
        <CardAction>
          <Button variant="ghost" size="icon-sm" aria-pressed={asTable} aria-label={asTable ? "Show as chart" : "Show as table"} onClick={() => setAsTable((v) => !v)}>
            {asTable ? <BarChart3 /> : <Table2 />}
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {error && !data ? (
          <ErrorState error={error} onRetry={onRetry} />
        ) : isLoading || !data ? (
          <Skeleton className="h-64 w-full sm:h-72" />
        ) : rows.length === 0 ? (
          <EmptyState icon={LineChart} title="No orders in the last 30 days" description="The chart fills in as orders are placed. Older orders are on the Orders page." className="h-64 sm:h-72" />
        ) : asTable ? (
          <div className="max-h-72 overflow-y-auto rounded-lg border">
            <Table>
              <TableHeader className="sticky top-0 bg-card"><TableRow><TableHead>Day</TableHead><TableHead className="text-right">Invoiced</TableHead><TableHead className="text-right">Collected</TableHead></TableRow></TableHeader>
              <TableBody>
                {rows.length === 0 ? (
                  <TableRow><TableCell colSpan={3} className="py-8 text-center text-muted-foreground">No orders in this period</TableCell></TableRow>
                ) : rows.map((r) => (
                  <TableRow key={r.date}><TableCell>{r.label}</TableCell><TableCell className="text-right tabular-nums">{formatMoney(r.invoiced)}</TableCell><TableCell className="text-right tabular-nums">{formatMoney(r.collected)}</TableCell></TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ) : (
          <>
            <TrendLegend />
            <TrendChart data={data} />
          </>
        )}
      </CardContent>
    </Card>
  );
}

export function StatusCard({ data, title, description, isLoading, error, onRetry }: CardState & { data: { status: string; label: string; count: number }[] | undefined; title: string; description: string }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        {error && !data ? <ErrorState error={error} onRetry={onRetry} /> : isLoading || !data ? <Skeleton className="h-64 w-full sm:h-72" /> : <StatusChart data={data} />}
      </CardContent>
    </Card>
  );
}
