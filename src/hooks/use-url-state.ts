"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useMemo, useTransition } from "react";

type Updates = Record<string, string | number | null | undefined>;

/**
 * Filters, sorting, search and pagination live in the URL, not in component
 * state, so any view can be bookmarked, shared or restored with Back.
 *
 * `set` merges updates into the current query string. Changing any filter
 * resets `page` unless the update sets it explicitly — page 4 of an old filter
 * is rarely a page that exists under the new one.
 */
export function useUrlState<K extends string>(keys: readonly K[]) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();

  const values = useMemo(() => {
    const out = {} as Record<K, string | undefined>;
    for (const key of keys) out[key] = searchParams.get(key) ?? undefined;
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams, keys.join(",")]);

  const set = useCallback(
    (updates: Updates) => {
      const next = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(updates)) {
        if (value === null || value === undefined || value === "") next.delete(key);
        else next.set(key, String(value));
      }
      if (!("page" in updates)) next.delete("page");
      const qs = next.toString();
      startTransition(() => {
        router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
      });
    },
    [pathname, router, searchParams],
  );

  const reset = useCallback(() => {
    startTransition(() => router.replace(pathname, { scroll: false }));
  }, [pathname, router]);

  const page = Math.max(1, Number(searchParams.get("page") ?? 1) || 1);

  return { values, page, set, reset, isPending };
}
