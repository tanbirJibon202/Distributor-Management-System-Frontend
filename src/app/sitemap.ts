import type { MetadataRoute } from "next";
import { APP_URL } from "@/lib/env";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/features", "/how-it-works", "/about", "/contact", "/login"].map((path) => ({
    url: `${APP_URL}${path}`,
    changeFrequency: "monthly",
    priority: path === "" ? 1 : 0.7,
  }));
}
