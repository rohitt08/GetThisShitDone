import type { MetadataRoute } from "next";
import { siteConfig } from "@backend/config/site";
import { allTools } from "@backend/catalog";
import { CATEGORIES } from "@backend/catalog/categories";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const homeRoute: MetadataRoute.Sitemap = [
    {
      url: `${siteConfig.baseUrl}/`,
    },
  ];

  const categoryRoutes: MetadataRoute.Sitemap = [
    ...CATEGORIES.map((c) => ({
      url: `${siteConfig.baseUrl}/${c.id}/`,
    })),
    {
      url: `${siteConfig.baseUrl}/career/`,
    },
  ];

  const toolRoutes: MetadataRoute.Sitemap = allTools().map((tool) => ({
    url: `${siteConfig.baseUrl}/tools/${tool.id}/`,
  }));

  const utilityRoutes: MetadataRoute.Sitemap = [
    "/about/",
    "/privacy/",
    "/terms/",
    "/contact/",
  ].map((path) => ({
    url: `${siteConfig.baseUrl}${path}`,
  }));

  return [...homeRoute, ...categoryRoutes, ...toolRoutes, ...utilityRoutes];
}
