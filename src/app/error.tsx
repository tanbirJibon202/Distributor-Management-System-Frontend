"use client";

import { ErrorScreen } from "@/components/shared/error-screen";

/** Catches anything thrown below the root layout that a nearer boundary didn't. */
export default function RootError({ error, retry }: { error: unknown; retry: () => void }) {
  return (
    <main id="main" className="flex flex-1 items-center">
      <ErrorScreen error={error} retry={retry} />
    </main>
  );
}
