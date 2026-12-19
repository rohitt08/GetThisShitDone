import type { MetadataRoute } from "next";
import { siteConfig } from "@backend/config/site";
import { allTools, POPULAR } from "@backend/catalog";
import { CATEGORIES } from "@backend/catalog/categories";

export const dynamic = "force-static";

const POPULAR_SET = new Set(POPULAR);

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date("2026-12-19");

  const homeRoute: MetadataRoute.Sitemap = [
    {
      url: `${siteConfig.baseUrl}/`,
      lastModified,
      changeFrequency: "daily",
      priority: 1.0,
    },
  ];

  const categoryRoutes: MetadataRoute.Sitemap = [
    ...CATEGORIES.map((c) => ({
      url: `${siteConfig.baseUrl}/${c.id}/`,
      lastModified,
      changeFrequency: "weekly" as const,
      priority: 0.9,
    })),
    {
      url: `${siteConfig.baseUrl}/career/`,
      lastModified,
      changeFrequency: "weekly" as const,
      priority: 0.9,
    },
  ];

  const toolRoutes: MetadataRoute.Sitemap = allTools().map((tool) => ({
    url: `${siteConfig.baseUrl}/tools/${tool.id}/`,
    lastModified,
    changeFrequency: "monthly" as const,
    priority: tool.featured || POPULAR_SET.has(tool.id) ? 0.8 : 0.7,
  }));

  const utilityRoutes: MetadataRoute.Sitemap = ["/privacy/", "/contact/"].map((path) => ({
    url: `${siteConfig.baseUrl}${path}`,
    lastModified,
    changeFrequency: "monthly" as const,
    priority: 0.5,
  }));

  const seen = new Set<string>();
  return [...homeRoute, ...categoryRoutes, ...toolRoutes, ...utilityRoutes].filter((entry) => {
    if (seen.has(entry.url)) return false;
    seen.add(entry.url);
    return true;
  });
}
