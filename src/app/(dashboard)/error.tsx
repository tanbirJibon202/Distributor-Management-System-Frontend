"use client";

import { ErrorScreen } from "@/components/shared/error-screen";

/**
 * Dashboard pages fail here, inside the shell — the sidebar and top bar stay
 * usable, so a broken page never strands the user.
 */
export default function DashboardError({ error, retry }: { error: unknown; retry: () => void }) {
  return <ErrorScreen error={error} retry={retry} homeHref="/orders" />;
}
