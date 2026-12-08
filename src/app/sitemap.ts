import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { allTools } from "@/lib/registry";
import { CATEGORIES } from "@/lib/registry/categories";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date("2026-12-09");
  const coreRoutes = ["/", "/career/", "/privacy/", "/contact/"].map((path) => ({
    url: `${siteConfig.baseUrl}${path}`,
    lastModified: now,
  }));

  const categoryRoutes = CATEGORIES.map((c) => ({
    url: `${siteConfig.baseUrl}/${c.id}/`,
    lastModified: now,
  }));

  const toolRoutes = allTools().map((tool) => ({
    url: `${siteConfig.baseUrl}/tools/${tool.id}/`,
    lastModified: now,
  }));

  return [...coreRoutes, ...categoryRoutes, ...toolRoutes];
}
