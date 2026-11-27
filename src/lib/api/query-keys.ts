import type { QueryValue } from "./client";

type Filters = Record<string, QueryValue>;

/**
 * One factory for every cache key, so invalidation is a prefix match:
 * invalidating `qk.orders.all` refreshes every order list and detail at once.
 */
export const qk = {
  me: ["me"] as const,
  branches: ["branches"] as const,
  stats: ["admin", "stats"] as const,
  auditLogs: (f: Filters) => ["admin", "audit-logs", f] as const,
  users: { all: ["users"] as const, list: (f: Filters) => ["users", "list", f] as const },
  products: {
    all: ["products"] as const,
    list: (f: Filters) => ["products", "list", f] as const,
    detail: (id: string) => ["products", "detail", id] as const,
  },
  inventory: { all: ["inventory"] as const, list: (f: Filters) => ["inventory", "list", f] as const },
  retailers: {
    all: ["retailers"] as const,
    list: (f: Filters) => ["retailers", "list", f] as const,
    credit: (id: string) => ["retailers", "credit", id] as const,
  },
  orders: {
    all: ["orders"] as const,
    list: (f: Filters) => ["orders", "list", f] as const,
    detail: (id: string) => ["orders", "detail", id] as const,
    count: (status: string | undefined) => ["orders", "count", status ?? "ALL"] as const,
  },
};
