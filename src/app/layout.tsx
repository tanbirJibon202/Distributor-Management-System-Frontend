import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Plus_Jakarta_Sans } from "next/font/google";
import { Providers } from "@/components/providers";
import { APP_FULL_NAME, APP_URL } from "@/lib/env";
import "./globals.css";

const sans = Geist({ variable: "--font-sans", subsets: ["latin"] });
const heading = Plus_Jakarta_Sans({ variable: "--font-heading", subsets: ["latin"], weight: ["600", "700", "800"] });
const mono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(APP_URL),
  title: { default: APP_FULL_NAME, template: "%s · DMS" },
  description:
    "Credit-based ordering, branch inventory and bKash collections for FMCG and pharmaceutical distributors — built for field sales reps, branch managers and head office.",
  applicationName: "DMS",
  keywords: ["distributor management", "FMCG", "field sales", "inventory", "credit limit", "bKash", "Bangladesh"],
  openGraph: {
    type: "website",
    siteName: "DMS",
    title: APP_FULL_NAME,
    description: "Run a distribution business from route to ledger: orders on credit, stock per branch, and collections through bKash.",
    locale: "en_US",
  },
  twitter: { card: "summary_large_image", title: APP_FULL_NAME },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#121a1d" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${sans.variable} ${heading.variable} ${mono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-background text-foreground">
        <a
          href="#main"
          className="sr-only z-50 rounded-md bg-primary px-3 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          Skip to content
        </a>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
