import type { MetadataRoute } from "next";
import { APP_URL } from "@/lib/env";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/manager", "/sr", "/orders", "/products", "/inventory", "/retailers", "/profile", "/staff", "/payment", "/api"] }],
    sitemap: `${APP_URL}/sitemap.xml`,
  };
}
