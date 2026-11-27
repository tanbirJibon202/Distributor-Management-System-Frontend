"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

type UiState = {
  /** Desktop: icon-only rail vs full sidebar. Remembered across visits. */
  sidebarCollapsed: boolean;
  /** Mobile: the slide-over navigation sheet. Never persisted. */
  mobileNavOpen: boolean;
  toggleSidebar: () => void;
  setMobileNav: (open: boolean) => void;
};

export const useUiStore = create<UiState>()(
  persist(
    (set) => ({
      sidebarCollapsed: false,
      mobileNavOpen: false,
      toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
      setMobileNav: (open) => set({ mobileNavOpen: open }),
    }),
    {
      name: "dms-ui",
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ sidebarCollapsed: s.sidebarCollapsed }),
      // Rehydrated from an effect (see Sidebar), so the server render and the
      // first client render agree and React reports no hydration mismatch.
      skipHydration: true,
    },
  ),
);
