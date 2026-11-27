"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { toast } from "sonner";

/** proxy.ts adds `?denied=/path` when it bounces a role off a page; say so once. */
export function DeniedNotice() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const denied = params.get("denied");

  useEffect(() => {
    if (!denied) return;
    toast.warning("That page isn't available to your role", {
      description: `${denied} belongs to another role, so you were brought to your own dashboard.`,
    });
    const next = new URLSearchParams(params.toString());
    next.delete("denied");
    router.replace(next.size ? `${pathname}?${next}` : pathname, { scroll: false });
  }, [denied, params, pathname, router]);

  return null;
}
