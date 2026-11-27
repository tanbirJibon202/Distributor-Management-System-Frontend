"use client";

import { Check, MapPin, Store } from "lucide-react";
import { useState } from "react";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { SearchInput } from "@/components/shared/search-input";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { useRetailers } from "@/hooks/queries/use-catalog";
import { formatMoney, toNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { DraftRetailer } from "@/stores/order-draft-store";

export function StepRetailer({
  selectedId,
  onSelect,
  error,
}: {
  selectedId: string | undefined;
  onSelect: (r: DraftRetailer) => void;
  error?: string;
}) {
  const [search, setSearch] = useState("");
  const { data, isLoading, isFetching, error: loadError, refetch } = useRetailers({ search, limit: 8, sortBy: "shopName", sortOrder: "asc" });

  return (
    <div className="flex flex-col gap-4">
      <SearchInput value={search} onChange={setSearch} placeholder="Search shop, owner or phone" pending={isFetching} className="sm:w-full" label="Search shops" />
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      {loadError ? (
        <ErrorState error={loadError} onRetry={() => refetch()} />
      ) : isLoading ? (
        <div className="grid gap-3 sm:grid-cols-2">{Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)}</div>
      ) : data?.data.length === 0 ? (
        <EmptyState icon={Store} title="No shops match" description="Try a different name or phone number. Managers add new shops from the Retailers page." />
      ) : (
        <div role="radiogroup" aria-label="Shop" className="grid gap-3 sm:grid-cols-2">
          {data?.data.map((r) => {
            const limit = toNumber(r.creditLimit);
            const due = toNumber(r.dueBalance);
            const used = limit > 0 ? Math.min(100, (due / limit) * 100) : 100;
            const selected = r.id === selectedId;
            return (
              <button
                key={r.id}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => onSelect({ id: r.id, shopName: r.shopName, ownerName: r.ownerName, routeArea: r.routeArea, phone: r.phone })}
                className={cn(
                  "relative flex flex-col gap-3 rounded-xl border bg-card p-4 text-left transition-all outline-none hover:border-primary/50 focus-visible:ring-3 focus-visible:ring-ring/50",
                  selected && "border-primary ring-2 ring-primary/30",
                )}
              >
                {selected && <span className="absolute top-3 right-3 grid size-5 place-items-center rounded-full bg-primary text-primary-foreground"><Check className="size-3.5" aria-hidden /></span>}
                <div className="pr-6">
                  <p className="font-medium">{r.shopName}</p>
                  <p className="flex items-center gap-1 text-xs text-muted-foreground"><MapPin className="size-3" aria-hidden />{r.routeArea} · {r.ownerName}</p>
                </div>
                <div>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="text-muted-foreground">Credit available</span>
                    <span className={cn("font-medium tabular-nums", used >= 90 && "text-destructive")}>{formatMoney(limit - due)}</span>
                  </div>
                  <Progress value={used} aria-label={`${Math.round(used)}% of credit used`} className={cn("h-1.5", used >= 90 && "[&>div]:bg-destructive", used >= 70 && used < 90 && "[&>div]:bg-warning")} />
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
