import { describe, expect, it } from "vitest";
import sitemap from "@/app/sitemap";
import { siteConfig } from "@backend/config/site";
import { allTools, TOOL_COUNT, toolsInCategory } from "@backend/catalog";
import { CATEGORIES, getCategory } from "@backend/catalog/categories";
import {
  buildCategoryJsonLd,
  buildHomeJsonLd,
  buildToolJsonLd,
  buildUtilityPageJsonLd,
} from "@backend/seo/jsonld";
import { buildLlmsFullTxt, buildLlmsTxt } from "@backend/seo/llms";
import {
  buildPageMetadata,
  formatCategorySeoDescription,
  formatCategorySeoTitle,
  formatToolSeoDescription,
  formatToolSeoTitle,
} from "@backend/seo/metadata";

describe("SEO, Sitemap, llms.txt, Open Graph, JSON-LD & Verification Metadata", () => {
  it("stores optional search engine verification tokens from environment without stale hardcoded IDs", () => {
    expect(siteConfig.verification.google).toBe(
      process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION ?? ""
    );
  });

  it("builds complete canonical, OpenGraph, Twitter, and robots metadata", () => {
    const publicMeta = buildPageMetadata({
      title: "Sample — GetThisShitDone",
      description: "Sample local tool page",
      path: "/developer/",
      keywords: ["developer", "local"],
    });
    expect(publicMeta.alternates?.canonical).toBe(`${siteConfig.baseUrl}/developer/`);
    expect(publicMeta.openGraph).toMatchObject({
      type: "website",
      locale: "en_US",
      siteName: siteConfig.name,
      url: `${siteConfig.baseUrl}/developer/`,
    });
    expect(publicMeta.twitter).toMatchObject({
      card: "summary_large_image",
      title: "Sample — GetThisShitDone",
    });
    expect(publicMeta.robots).toMatchObject({ index: true, follow: true });
    expect(publicMeta.keywords).toEqual(["developer", "local"]);

    const hiddenMeta = buildPageMetadata({
      title: "Settings — GetThisShitDone",
      description: "Local preferences",
      path: "/settings/",
      noIndex: true,
    });
    expect(hiddenMeta.robots).toEqual({ index: false, follow: true });
  });

  it("produces unique, SERP-sized titles and descriptions across all categories and 548 tools", () => {
    const titleSet = new Set<string>();
    const descSet = new Set<string>();

    for (const cat of CATEGORIES) {
      const catTitle = formatCategorySeoTitle(cat);
      const catDesc = formatCategorySeoDescription(cat);
      expect(catTitle.length, `${cat.id} title`).toBeGreaterThanOrEqual(24);
      expect(catTitle.length, `${cat.id} title`).toBeLessThanOrEqual(60);
      expect(catDesc.length, `${cat.id} desc`).toBeGreaterThanOrEqual(120);
      expect(catDesc.length, `${cat.id} desc`).toBeLessThanOrEqual(160);
      titleSet.add(catTitle);
      descSet.add(catDesc);
    }

    for (const tool of allTools()) {
      const cat = getCategory(tool.category);
      const title = formatToolSeoTitle(tool);
      const desc = formatToolSeoDescription(tool, cat.name);
      expect(title.length, `${tool.id} title`).toBeGreaterThanOrEqual(22);
      expect(title.length, `${tool.id} title`).toBeLessThanOrEqual(60);
      expect(desc.length, `${tool.id} desc`).toBeGreaterThanOrEqual(120);
      expect(desc.length, `${tool.id} desc`).toBeLessThanOrEqual(160);
      expect(titleSet.has(title), `Duplicate title on ${tool.id}: ${title}`).toBe(false);
      expect(descSet.has(desc), `Duplicate desc on ${tool.id}: ${desc}`).toBe(false);
      titleSet.add(title);
      descSet.add(desc);
    }
  });

  it("builds valid Schema.org JSON-LD graphs for Home, Categories, Tools, and Utility Pages", () => {
    const homeLd = buildHomeJsonLd(TOOL_COUNT);
    expect(homeLd["@graph"]).toHaveLength(3);

    const devCat = getCategory("developer");
    const devLd = buildCategoryJsonLd(devCat, toolsInCategory("developer"));
    expect(devLd["@graph"]).toHaveLength(2);

    const jsonTool = allTools().find((t) => t.id === "json-studio")!;
    const toolLd = buildToolJsonLd(jsonTool, getCategory(jsonTool.category));
    expect(toolLd["@graph"][0]).toMatchObject({
      "@type": "WebApplication",
      applicationCategory: "DeveloperApplication",
      isAccessibleForFree: true,
    });

    const aboutLd = buildUtilityPageJsonLd({
      pageType: "AboutPage",
      name: "About",
      description: "About GetThisShitDone",
      path: "/about/",
      breadcrumbName: "About",
    });
    expect(aboutLd["@graph"][0]).toHaveProperty("@type", "AboutPage");

    const contactLd = buildUtilityPageJsonLd({
      pageType: "ContactPage",
      name: "Contact",
      description: "Contact GetThisShitDone",
      path: "/contact/",
      breadcrumbName: "Contact",
    });
    expect(contactLd["@graph"][0]).toHaveProperty("@type", "ContactPage");
  });

  it("generates sitemap entries for all indexable routes and excludes noindex pages", () => {
    const entries = sitemap();
    const urls = new Set(entries.map((entry) => entry.url));

    expect(entries).toHaveLength(6 + CATEGORIES.length + TOOL_COUNT);
    expect(urls.has(`${siteConfig.baseUrl}/`)).toBe(true);
    expect(urls.has(`${siteConfig.baseUrl}/career/`)).toBe(true);
    expect(urls.has(`${siteConfig.baseUrl}/about/`)).toBe(true);
    expect(urls.has(`${siteConfig.baseUrl}/privacy/`)).toBe(true);
    expect(urls.has(`${siteConfig.baseUrl}/terms/`)).toBe(true);
    expect(urls.has(`${siteConfig.baseUrl}/contact/`)).toBe(true);
    for (const cat of CATEGORIES) {
      expect(urls.has(`${siteConfig.baseUrl}/${cat.id}/`)).toBe(true);
    }
    for (const tool of allTools()) {
      expect(urls.has(`${siteConfig.baseUrl}/tools/${tool.id}/`)).toBe(true);
    }

    expect(urls.has(`${siteConfig.baseUrl}/settings/`)).toBe(false);
    expect(urls.has(`${siteConfig.baseUrl}/favorites/`)).toBe(false);
    expect(urls.has(`${siteConfig.baseUrl}/recent/`)).toBe(false);
    expect(urls.has(`${siteConfig.baseUrl}/offline/`)).toBe(false);
  });

  it("generates accurate llms.txt and llms-full.txt manifests from live registry", () => {
    const summary = buildLlmsTxt();
    expect(summary).toContain(`# ${siteConfig.name}`);
    expect(summary).toContain(`${siteConfig.baseUrl}/sitemap.xml`);
    expect(summary).toContain(`${siteConfig.baseUrl}/llms-full.txt`);
    expect(summary).toContain(`${siteConfig.baseUrl}/about/`);
    expect(summary).toContain(`${siteConfig.baseUrl}/terms/`);
    expect(summary).toContain(siteConfig.contactEmail);
    for (const cat of CATEGORIES) {
      expect(summary).toContain(`${siteConfig.baseUrl}/${cat.id}/`);
    }

    const full = buildLlmsFullTxt();
    for (const tool of allTools()) {
      expect(full).toContain(`${siteConfig.baseUrl}/tools/${tool.id}/`);
    }
  });
});
