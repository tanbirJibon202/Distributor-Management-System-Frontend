import type { Metadata } from "next";
import { Suspense } from "react";
import { SessionProvider } from "@/components/auth/session-provider";
import { DeniedNotice } from "@/components/dashboard/denied-notice";
import { DashboardSkeleton } from "@/components/dashboard/dashboard-skeleton";
import { Sidebar } from "@/components/dashboard/sidebar";
import { Topbar } from "@/components/dashboard/topbar";
import { requireSession } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Dashboard",
  robots: { index: false, follow: false },
};

/**
 * Reads the session (a cookie read, no network) and renders the role's shell.
 * It runs at request time, so it sits behind Suspense: the skeleton shell is
 * prerendered and streams the real one in the moment the cookie is read.
 */
async function DashboardShell({ children }: { children: React.ReactNode }) {
  const session = await requireSession();
  return (
    <SessionProvider session={session}>
      <div className="flex min-h-svh w-full">
        <Sidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <Topbar />
          <main id="main" className="mx-auto w-full max-w-[1400px] flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            {children}
          </main>
        </div>
      </div>
      <DeniedNotice />
    </SessionProvider>
  );
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardShell>{children}</DashboardShell>
    </Suspense>
  );
}
