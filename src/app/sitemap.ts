import type { MetadataRoute } from "next";
import { siteConfig } from "@backend/config/site";
import { allTools } from "@backend/catalog";
import { CATEGORIES } from "@backend/catalog/categories";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date("2026-12-09");

  const homeRoute: MetadataRoute.Sitemap = [
    {
      url: `${siteConfig.baseUrl}/`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 1.0,
    },
  ];

  const categoryRoutes: MetadataRoute.Sitemap = [
    ...CATEGORIES.map((c) => ({
      url: `${siteConfig.baseUrl}/${c.id}/`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.85,
    })),
    {
      url: `${siteConfig.baseUrl}/career/`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.85,
    },
  ];

  const toolRoutes: MetadataRoute.Sitemap = allTools().map((tool) => ({
    url: `${siteConfig.baseUrl}/tools/${tool.id}/`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  const utilityRoutes: MetadataRoute.Sitemap = ["/privacy/", "/contact/"].map((path) => ({
    url: `${siteConfig.baseUrl}${path}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.5,
  }));

  return [...homeRoute, ...categoryRoutes, ...toolRoutes, ...utilityRoutes];
}
