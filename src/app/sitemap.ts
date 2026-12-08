import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { allTools } from "@/lib/registry";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date("2026-12-08");
  const coreRoutes = ["/", "/developer/", "/privacy/", "/contact/"].map((path) => ({
    url: `${siteConfig.baseUrl}${path}`,
    lastModified: now,
  }));

  const toolRoutes = allTools().map((tool) => ({
    url: `${siteConfig.baseUrl}/tools/${tool.id}/`,
    lastModified: now,
  }));

  return [...coreRoutes, ...toolRoutes];
}
