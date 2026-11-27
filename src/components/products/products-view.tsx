"use client";

import { ImageUp, MoreVertical, Package, Pencil, Plus, Trash2 } from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { RoleGate, useRole } from "@/components/auth/session-provider";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { ImageUploadDialog } from "@/components/shared/image-upload-dialog";
import { PaginationBar } from "@/components/shared/pagination-bar";
import { SearchInput } from "@/components/shared/search-input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useDeleteProduct, useProductCategories, useProducts, useUploadProductImage } from "@/hooks/queries/use-catalog";
import { useDebounce } from "@/hooks/use-debounce";
import { useUrlState } from "@/hooks/use-url-state";
import { formatMoney, toNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Product } from "@/types/api";
import { ProductFormDialog } from "./product-form-dialog";

const KEYS = ["search", "category", "minPrice", "maxPrice", "sort", "limit"] as const;
const SORTS: Record<string, { sortBy: string; sortOrder: "asc" | "desc"; label: string }> = {
  newest: { sortBy: "createdAt", sortOrder: "desc", label: "Newest" },
  name: { sortBy: "name", sortOrder: "asc", label: "Name A–Z" },
  "price-asc": { sortBy: "price", sortOrder: "asc", label: "Price: low to high" },
  "price-desc": { sortBy: "price", sortOrder: "desc", label: "Price: high to low" },
};

const priceOk = (v: string | undefined) => (v && /^\d+(\.\d{1,2})?$/.test(v) ? v : undefined);

export function ProductsView() {
  const can = useRole();
  const isAdmin = can("SUPER_ADMIN");
  const { values, page, set, reset, isPending } = useUrlState(KEYS);
  const sort = SORTS[values.sort ?? "newest"] ?? SORTS.newest;
  const limit = Number(values.limit ?? 12) || 12;
  const minPrice = priceOk(values.minPrice);
  const maxPrice = priceOk(values.maxPrice);
  const priceRangeValid = !minPrice || !maxPrice || Number(minPrice) <= Number(maxPrice);

  const query = useProducts({
    page,
    limit,
    search: values.search,
    category: values.category,
    minPrice,
    maxPrice: priceRangeValid ? maxPrice : undefined,
    sortBy: sort.sortBy,
    sortOrder: sort.sortOrder,
  });
  const categories = useProductCategories();
  const del = useDeleteProduct();
  const uploadImage = useUploadProductImage();

  const [editing, setEditing] = useState<Product | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [deleting, setDeleting] = useState<Product | null>(null);
  const [photo, setPhoto] = useState<Product | null>(null);

  const onSearch = useCallback((v: string) => set({ search: v }), [set]);
  const filtered = Boolean(values.search || values.category || minPrice || maxPrice);

  return (
    <div className="flex flex-col gap-4">
      <Card className="flex-col gap-3 p-3 sm:flex-row sm:flex-wrap sm:items-center sm:p-4">
        <SearchInput value={values.search} onChange={onSearch} placeholder="Search name or SKU" pending={isPending || query.isFetching} />
        <Select value={values.category ?? "all"} onValueChange={(v) => set({ category: v === "all" ? null : v })}>
          <SelectTrigger className="h-9 w-full sm:w-44" aria-label="Category"><SelectValue placeholder="Category" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All categories</SelectItem>
            {categories.data?.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
          </SelectContent>
        </Select>
        <PriceRange min={values.minPrice} max={values.maxPrice} onChange={(minPrice, maxPrice) => set({ minPrice, maxPrice })} invalid={!priceRangeValid} />
        <Select value={values.sort ?? "newest"} onValueChange={(v) => set({ sort: v === "newest" ? null : v })}>
          <SelectTrigger className="h-9 w-full sm:w-48 lg:ml-auto" aria-label="Sort products"><SelectValue /></SelectTrigger>
          <SelectContent>{Object.entries(SORTS).map(([k, s]) => <SelectItem key={k} value={k}>{s.label}</SelectItem>)}</SelectContent>
        </Select>
        {isAdmin && (
          <Button className="h-9" onClick={() => { setEditing(null); setFormOpen(true); }}><Plus /> Add product</Button>
        )}
      </Card>

      {query.error && !query.data ? (
        <Card><ErrorState error={query.error} onRetry={() => query.refetch()} /></Card>
      ) : query.isLoading ? (
        <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }, (_, i) => <Skeleton key={i} className="aspect-[3/4] rounded-xl" />)}
        </div>
      ) : query.data?.data.length === 0 ? (
        <Card>
          <EmptyState
            icon={Package}
            title={filtered ? "No products match these filters" : "The catalogue is empty"}
            description={filtered ? "Widen the price range or clear the search." : isAdmin ? "Add the first product to start taking orders." : "Head office hasn't added products yet."}
            action={filtered ? <Button variant="outline" onClick={reset}>Clear filters</Button> : isAdmin ? <Button onClick={() => setFormOpen(true)}><Plus /> Add product</Button> : undefined}
          />
        </Card>
      ) : (
        <>
          <ul className={cn("grid grid-cols-2 gap-3 transition-opacity sm:gap-4 md:grid-cols-3 xl:grid-cols-4", query.isFetching && "opacity-60")}>
            {query.data?.data.map((p, i) => (
              <li key={p.id}>
                <ProductCard
                  product={p}
                  priority={i < 4}
                  actions={
                    <RoleGate roles={["SUPER_ADMIN"]}>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button size="icon-sm" variant="secondary" className="absolute top-2 right-2 shadow-sm" aria-label={`Actions for ${p.name}`}><MoreVertical /></Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onSelect={() => { setEditing(p); setFormOpen(true); }}><Pencil /> Edit details</DropdownMenuItem>
                          <DropdownMenuItem onSelect={() => setPhoto(p)}><ImageUp /> {p.imageUrl ? "Replace photo" : "Upload photo"}</DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem variant="destructive" onSelect={() => setDeleting(p)}><Trash2 /> Remove</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </RoleGate>
                  }
                />
              </li>
            ))}
          </ul>
          <Card className="py-0"><PaginationBar meta={query.data?.meta} onPageChange={(p) => set({ page: p })} onLimitChange={(l) => set({ limit: l })} noun="products" sizes={[12, 24, 48]} /></Card>
        </>
      )}

      {isAdmin && (
        <>
          <ProductFormDialog open={formOpen} onOpenChange={setFormOpen} product={editing} categories={categories.data} />
          <ConfirmDialog
            open={Boolean(deleting)}
            onOpenChange={(o) => !o && setDeleting(null)}
            title={`Remove ${deleting?.name}?`}
            description="It disappears from the catalogue and from branch stock lists. Past orders keep their line items. The SKU is freed for reuse."
            confirmLabel="Remove product"
            destructive
            pending={del.isPending}
            onConfirm={() => deleting && del.mutate(deleting.id, { onSettled: () => setDeleting(null) })}
          />
          <ImageUploadDialog
            open={Boolean(photo)}
            onOpenChange={(o) => !o && setPhoto(null)}
            title={`Photo for ${photo?.name ?? "product"}`}
            description="Shown on the catalogue to SRs and managers. Square images look best."
            currentUrl={photo?.imageUrl}
            upload={(file, onProgress) => uploadImage.mutateAsync({ id: photo!.id, file, onProgress })}
          />
        </>
      )}
    </div>
  );
}

function PriceRange({ min, max, onChange, invalid }: { min?: string; max?: string; onChange: (min: string, max: string) => void; invalid: boolean }) {
  const [lo, setLo] = useState(min ?? "");
  const [hi, setHi] = useState(max ?? "");
  const dLo = useDebounce(lo, 500);
  const dHi = useDebounce(hi, 500);
  useEffect(() => setLo(min ?? ""), [min]);
  useEffect(() => setHi(max ?? ""), [max]);
  useEffect(() => {
    if (dLo !== (min ?? "") || dHi !== (max ?? "")) onChange(dLo, dHi);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dLo, dHi]);
  return (
    <fieldset className="flex items-center gap-1.5">
      <legend className="sr-only">Price range in taka</legend>
      <Input type="number" min={0} inputMode="decimal" placeholder="Min ৳" value={lo} onChange={(e) => setLo(e.target.value)} className="h-9 w-full sm:w-24" aria-label="Minimum price" />
      <span className="text-muted-foreground" aria-hidden>–</span>
      <Input type="number" min={0} inputMode="decimal" placeholder="Max ৳" value={hi} onChange={(e) => setHi(e.target.value)} className="h-9 w-full sm:w-24" aria-label="Maximum price" aria-invalid={invalid || undefined} />
    </fieldset>
  );
}

function ProductCard({ product: p, actions, priority }: { product: Product; actions?: React.ReactNode; priority?: boolean }) {
  const margin = toNumber(p.price) > 0 ? ((toNumber(p.price) - toNumber(p.costPrice)) / toNumber(p.price)) * 100 : 0;
  return (
    <Card className="relative h-full gap-0 overflow-hidden py-0">
      <div className="relative aspect-square bg-gradient-to-br from-accent to-muted">
        {p.imageUrl ? (
          <Image src={p.imageUrl} alt={p.name} fill sizes="(max-width: 768px) 50vw, (max-width: 1280px) 33vw, 25vw" className="object-cover" priority={priority} />
        ) : (
          <div className="grid h-full place-items-center text-primary/40"><Package className="size-12" aria-hidden /></div>
        )}
        <Badge variant="secondary" className="absolute top-2 left-2 bg-background/90 backdrop-blur">{p.category}</Badge>
        {actions}
      </div>
      <div className="flex flex-1 flex-col gap-1 p-3 sm:p-4">
        <p className="line-clamp-2 text-sm leading-snug font-medium">{p.name}</p>
        <p className="font-mono text-xs text-muted-foreground">{p.sku} · per {p.unit}</p>
        <div className="mt-auto flex items-end justify-between gap-2 pt-2">
          <p className="font-heading text-lg font-bold tabular-nums">{formatMoney(p.price)}</p>
          <RoleGate roles={["SUPER_ADMIN", "BRANCH_MANAGER"]}>
            <span className="text-xs text-muted-foreground" title={`Cost ${formatMoney(p.costPrice)}`}>{margin.toFixed(0)}% margin</span>
          </RoleGate>
        </div>
      </div>
    </Card>
  );
}
