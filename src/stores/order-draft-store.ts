"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { OrderLine } from "@/lib/validations";
import type { Retailer } from "@/types/api";

export type DraftRetailer = Pick<Retailer, "id" | "shopName" | "ownerName" | "routeArea" | "phone">;

type OrderDraftState = {
  step: number;
  retailer: DraftRetailer | null;
  items: OrderLine[];
  discount: number;
  setStep: (step: number) => void;
  setRetailer: (retailer: DraftRetailer | null) => void;
  setItems: (items: OrderLine[]) => void;
  setDiscount: (discount: number) => void;
  reset: () => void;
};

const initial = { step: 0, retailer: null, items: [] as OrderLine[], discount: 0 };

/**
 * The order wizard's draft, kept in sessionStorage. An SR standing in a shop
 * on a patchy connection can reload, or step away to check a product, and
 * come back to the same half-built order. It clears when the tab closes or
 * the order is placed.
 */
export const useOrderDraft = create<OrderDraftState>()(
  persist(
    (set) => ({
      ...initial,
      setStep: (step) => set({ step }),
      setRetailer: (retailer) => set({ retailer }),
      setItems: (items) => set({ items }),
      setDiscount: (discount) => set({ discount }),
      reset: () => set(initial),
    }),
    { name: "dms-order-draft", storage: createJSONStorage(() => sessionStorage), skipHydration: true },
  ),
);
