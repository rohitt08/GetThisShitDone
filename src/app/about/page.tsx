import type { Metadata } from "next";
import { AboutClient } from "@frontend/pages/AboutClient";
import { siteConfig } from "@backend/config/site";
import { TOOL_COUNT } from "@backend/catalog";
import { buildUtilityPageJsonLd } from "@backend/seo/jsonld";
import { buildPageMetadata } from "@backend/seo/metadata";

const DESCRIPTION = `Learn how ${siteConfig.name} delivers ${TOOL_COUNT} offline-capable browser tools across 12 categories using pure TypeScript, Web Workers, and local storage.`;

export const metadata: Metadata = buildPageMetadata({
  title: `About ${siteConfig.name} — Zero-Upload Browser Tools`,
  description: DESCRIPTION,
  path: "/about/",
  keywords: [
    "about GetThisShitDone",
    "local-first browser tools",
    "zero upload web utilities",
    "client-side PWA",
  ],
});

export default function AboutPage() {
  const jsonLd = buildUtilityPageJsonLd({
    pageType: "AboutPage",
    name: `About ${siteConfig.name}`,
    description: DESCRIPTION,
    path: "/about/",
    breadcrumbName: "About",
  });

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <AboutClient />
    </>
  );
}
