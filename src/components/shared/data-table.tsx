"use client";

import type { LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";
import type { Meta } from "@/types/api";
import { EmptyState } from "./empty-state";
import { ErrorState } from "./error-state";
import { PaginationBar } from "./pagination-bar";

export type Column<T> = {
  key: string;
  header: React.ReactNode;
  cell: (row: T) => React.ReactNode;
  className?: string;
  headClassName?: string;
  /** Hide below this breakpoint; the most important columns stay visible on phones. */
  hideBelow?: "sm" | "md" | "lg" | "xl";
};

const hideClass = { sm: "hidden sm:table-cell", md: "hidden md:table-cell", lg: "hidden lg:table-cell", xl: "hidden xl:table-cell" };

type DataTableProps<T> = {
  columns: Column<T>[];
  rows: T[] | undefined;
  rowKey: (row: T) => string;
  isLoading?: boolean;
  isFetching?: boolean;
  error?: unknown;
  onRetry?: () => void;
  meta?: Meta;
  onPageChange?: (page: number) => void;
  onLimitChange?: (limit: number) => void;
  noun?: string;
  empty: { icon?: LucideIcon; title: string; description?: React.ReactNode; action?: React.ReactNode };
  onRowClick?: (row: T) => void;
  toolbar?: React.ReactNode;
  skeletonRows?: number;
};

/**
 * The one table every list page uses: loading skeleton, error with retry,
 * empty state, responsive columns and pagination all behave the same way
 * everywhere because they live here once.
 */
export function DataTable<T>({
  columns,
  rows,
  rowKey,
  isLoading,
  isFetching,
  error,
  onRetry,
  meta,
  onPageChange,
  onLimitChange,
  noun,
  empty,
  onRowClick,
  toolbar,
  skeletonRows = 8,
}: DataTableProps<T>) {
  const showSkeleton = isLoading && !rows;

  return (
    <Card className="gap-0 overflow-hidden py-0">
      {toolbar && <div className="flex flex-col gap-3 border-b p-3 sm:flex-row sm:flex-wrap sm:items-center sm:p-4">{toolbar}</div>}
      {error && !rows ? (
        <ErrorState error={error} onRetry={onRetry} />
      ) : !showSkeleton && rows?.length === 0 ? (
        <EmptyState {...empty} />
      ) : (
        <div className={cn("relative transition-opacity", isFetching && !showSkeleton && "opacity-60")} aria-busy={isFetching}>
          <Table>
            <TableHeader className="bg-muted/40">
              <TableRow className="hover:bg-transparent">
                {columns.map((c) => (
                  <TableHead
                    key={c.key}
                    className={cn("h-10 px-4 text-xs font-semibold tracking-wide text-muted-foreground uppercase", c.hideBelow && hideClass[c.hideBelow], c.headClassName)}
                  >
                    {c.header}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {showSkeleton
                ? Array.from({ length: skeletonRows }, (_, i) => (
                    <TableRow key={i} className="hover:bg-transparent">
                      {columns.map((c) => (
                        <TableCell key={c.key} className={cn("px-4 py-3", c.hideBelow && hideClass[c.hideBelow])}>
                          <Skeleton className="h-4 w-full max-w-[160px]" />
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                : rows?.map((row) => (
                    <TableRow
                      key={rowKey(row)}
                      onClick={onRowClick ? () => onRowClick(row) : undefined}
                      className={cn(onRowClick && "cursor-pointer")}
                    >
                      {columns.map((c) => (
                        <TableCell key={c.key} className={cn("px-4 py-3", c.hideBelow && hideClass[c.hideBelow], c.className)}>
                          {c.cell(row)}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))}
            </TableBody>
          </Table>
        </div>
      )}
      {onPageChange && <PaginationBar meta={meta} onPageChange={onPageChange} onLimitChange={onLimitChange} noun={noun} />}
    </Card>
  );
}
