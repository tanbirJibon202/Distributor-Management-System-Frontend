"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import type { QueryValue } from "@/lib/api/client";
import { qk } from "@/lib/api/query-keys";
import { branchApi, inventoryApi, productApi, retailerApi, type ProductInput } from "@/lib/api/services";
import type { InventoryItem, Meta } from "@/types/api";

type Filters = Record<string, QueryValue>;

/* ─── Products ─────────────────────────────────────────────────────────── */

export const useProducts = (filters: Filters) =>
  useQuery({
    queryKey: qk.products.list(filters),
    queryFn: () => productApi.list(filters),
    placeholderData: keepPreviousData,
  });

export const useProduct = (id: string) =>
  useQuery({ queryKey: qk.products.detail(id), queryFn: () => productApi.get(id) });

/** Distinct categories for the filter menu, from the first 100 products. */
export const useProductCategories = () =>
  useQuery({
    queryKey: ["products", "categories"],
    queryFn: async () => {
      const { data } = await productApi.list({ limit: 100, sortBy: "name", sortOrder: "asc" });
      return [...new Set(data.map((p) => p.category))].sort();
    },
    staleTime: 5 * 60_000,
  });

export const useSaveProduct = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id?: string; input: ProductInput }) => {
      if (!id) return productApi.create(input);
      // The SKU is immutable after creation; the update schema has no field for it.
      const { name, description, category, unit, price, costPrice } = input;
      return productApi.update(id, { name, description, category, unit, price, costPrice });
    },
    onSuccess: (product, { id }) => {
      toast.success(id ? `${product.name} updated` : `${product.name} added to the catalogue`);
      qc.invalidateQueries({ queryKey: qk.products.all });
      qc.invalidateQueries({ queryKey: qk.inventory.all });
    },
  });
};

export const useDeleteProduct = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: productApi.remove,
    onSuccess: (product) => {
      toast.success(`${product.name} removed from the catalogue`);
      qc.invalidateQueries({ queryKey: qk.products.all });
      qc.invalidateQueries({ queryKey: qk.inventory.all });
    },
  });
};

export const useUploadProductImage = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, file, onProgress }: { id: string; file: File; onProgress?: (pct: number) => void }) =>
      productApi.uploadImage(id, file, onProgress),
    onSuccess: () => {
      toast.success("Product photo updated");
      qc.invalidateQueries({ queryKey: qk.products.all });
    },
  });
};

/* ─── Inventory ────────────────────────────────────────────────────────── */

export const useInventory = (filters: Filters, { enabled = true }: { enabled?: boolean } = {}) =>
  useQuery({
    queryKey: qk.inventory.list(filters),
    queryFn: () => inventoryApi.list(filters),
    placeholderData: keepPreviousData,
    enabled,
  });

type InventoryCache = { data: InventoryItem[]; meta: Meta };

/** Optimistic: the stock figure moves the moment the dialog closes. */
export const useAdjustInventory = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: inventoryApi.adjust,
    onMutate: async (input) => {
      await qc.cancelQueries({ queryKey: qk.inventory.all });
      const snapshot = qc.getQueriesData<InventoryCache>({ queryKey: ["inventory", "list"] });
      for (const [key, value] of snapshot) {
        if (!value) continue;
        qc.setQueryData<InventoryCache>(key, {
          ...value,
          data: value.data.map((row) =>
            row.productId === input.productId && row.branchId === input.branchId
              ? { ...row, stock: row.stock + input.quantity }
              : row,
          ),
        });
      }
      return { snapshot };
    },
    onError: (_e, _v, ctx) => {
      for (const [key, value] of ctx?.snapshot ?? []) qc.setQueryData(key, value);
    },
    onSuccess: (row, input) =>
      toast.success(`Stock ${input.quantity > 0 ? "increased" : "reduced"} — now ${row.stock}`),
    onSettled: () => qc.invalidateQueries({ queryKey: qk.inventory.all }),
  });
};

/* ─── Retailers ────────────────────────────────────────────────────────── */

export const useRetailers = (filters: Filters) =>
  useQuery({
    queryKey: qk.retailers.list(filters),
    queryFn: () => retailerApi.list(filters),
    placeholderData: keepPreviousData,
  });

export const useCreditStatus = (id: string | undefined) =>
  useQuery({
    queryKey: qk.retailers.credit(id ?? ""),
    queryFn: () => retailerApi.creditStatus(id as string),
    enabled: Boolean(id),
    staleTime: 0,
  });

export const useCreateRetailer = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: retailerApi.create,
    onSuccess: (r) => {
      toast.success(`${r.shopName} added`);
      qc.invalidateQueries({ queryKey: qk.retailers.all });
    },
  });
};

export const useDeleteRetailer = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: retailerApi.remove,
    onSuccess: (r) => {
      toast.success(`${r.shopName} removed`);
      qc.invalidateQueries({ queryKey: qk.retailers.all });
    },
  });
};

/* ─── Branches ─────────────────────────────────────────────────────────── */

export const useBranches = ({ enabled = true }: { enabled?: boolean } = {}) =>
  useQuery({ queryKey: qk.branches, queryFn: branchApi.list, staleTime: 5 * 60_000, enabled });

export const useCreateBranch = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: branchApi.create,
    onSuccess: (b) => {
      toast.success(`${b.name} (${b.code}) created`);
      qc.invalidateQueries({ queryKey: qk.branches });
    },
  });
};
