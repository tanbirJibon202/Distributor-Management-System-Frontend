"use client";

import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { formatNumber } from "@/lib/format";
import type { Meta } from "@/types/api";

export const PAGE_SIZES = [10, 20, 50] as const;

export function PaginationBar({
  meta,
  onPageChange,
  onLimitChange,
  noun = "results",
  sizes = PAGE_SIZES,
}: {
  meta: Meta | undefined;
  onPageChange: (page: number) => void;
  onLimitChange?: (limit: number) => void;
  noun?: string;
  sizes?: readonly number[];
}) {
  if (!meta || meta.total === 0) return null;
  const { page, limit, total, totalPage } = meta;
  const from = (page - 1) * limit + 1;
  const to = Math.min(page * limit, total);

  return (
    <nav
      aria-label="Pagination"
      className="flex flex-col-reverse items-center justify-between gap-3 border-t px-4 py-3 text-sm sm:flex-row"
    >
      <p className="text-muted-foreground tabular-nums">
        Showing <span className="font-medium text-foreground">{formatNumber(from)}–{formatNumber(to)}</span> of{" "}
        <span className="font-medium text-foreground">{formatNumber(total)}</span> {noun}
      </p>
      <div className="flex items-center gap-2">
        {onLimitChange && (
          <Select value={String(limit)} onValueChange={(v) => onLimitChange(Number(v))}>
            <SelectTrigger size="sm" aria-label="Rows per page" className="w-[112px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {sizes.map((s) => (
                <SelectItem key={s} value={String(s)}>
                  {s} / page
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
        <div className="flex items-center gap-1">
          <Button variant="outline" size="icon-sm" aria-label="First page" disabled={page <= 1} onClick={() => onPageChange(1)} className="hidden sm:inline-flex">
            <ChevronsLeft />
          </Button>
          <Button variant="outline" size="icon-sm" aria-label="Previous page" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
            <ChevronLeft />
          </Button>
          <span className="min-w-[72px] text-center tabular-nums" aria-live="polite">
            {page} / {Math.max(totalPage, 1)}
          </span>
          <Button variant="outline" size="icon-sm" aria-label="Next page" disabled={page >= totalPage} onClick={() => onPageChange(page + 1)}>
            <ChevronRight />
          </Button>
          <Button variant="outline" size="icon-sm" aria-label="Last page" disabled={page >= totalPage} onClick={() => onPageChange(totalPage)} className="hidden sm:inline-flex">
            <ChevronsRight />
          </Button>
        </div>
      </div>
    </nav>
  );
}
