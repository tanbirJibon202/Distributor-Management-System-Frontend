import type { Metadata } from "next";
import { Logo } from "@/components/shared/logo";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function PaymentLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-svh flex-col bg-muted/30">
      <header className="flex h-16 items-center border-b bg-background px-4 sm:px-8">
        <Logo />
      </header>
      <main id="main" className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">{children}</div>
      </main>
    </div>
  );
}
