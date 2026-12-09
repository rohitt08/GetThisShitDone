import { describe, expect, it } from "vitest";
import sitemap from "@/app/sitemap";
import { siteConfig } from "@/config/site";
import { allTools, TOOL_COUNT } from "@/lib/registry";
import { CATEGORIES } from "@/lib/registry/categories";
import { buildLlmsFullTxt, buildLlmsTxt } from "@/lib/seo/llms";
import { buildPageMetadata } from "@/lib/seo/metadata";

describe("SEO, Sitemap, llms.txt, Open Graph & Verification Metadata", () => {
  it("stores the Google Search Console verification token", () => {
    expect(siteConfig.verification.google).toBe(
      "dPE5qJ_OK3sBN3DXkdt1XBfmySHr-boOaxjioh2xATc"
    );
  });

  it("builds complete canonical, OpenGraph, Twitter, and noindex metadata", () => {
    const publicMeta = buildPageMetadata({
      title: "Sample — UniKit",
      description: "Sample local tool page",
      path: "/developer/",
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
      title: "Sample — UniKit",
    });
    expect(publicMeta.robots).toBeUndefined();

    const hiddenMeta = buildPageMetadata({
      title: "Settings — UniKit",
      description: "Local preferences",
      path: "/settings/",
      noIndex: true,
    });
    expect(hiddenMeta.robots).toEqual({ index: false, follow: true });
  });

  it("generates sitemap entries for all indexable routes and excludes noindex pages", () => {
    const entries = sitemap();
    const urls = new Set(entries.map((entry) => entry.url));

    expect(entries).toHaveLength(4 + CATEGORIES.length + TOOL_COUNT);
    expect(urls.has(`${siteConfig.baseUrl}/`)).toBe(true);
    expect(urls.has(`${siteConfig.baseUrl}/career/`)).toBe(true);
    expect(urls.has(`${siteConfig.baseUrl}/privacy/`)).toBe(true);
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
