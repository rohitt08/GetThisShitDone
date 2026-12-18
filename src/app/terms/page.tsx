import type { Metadata } from "next";
import { TermsClient } from "@frontend/pages/TermsClient";
import { siteConfig } from "@backend/config/site";
import { buildUtilityPageJsonLd } from "@backend/seo/jsonld";
import { buildPageMetadata } from "@backend/seo/metadata";

const DESCRIPTION =
  "Review our Terms of Use, client-side processing responsibilities, calculator disclaimers, and advertising disclosures for local web tools.";

export const metadata: Metadata = buildPageMetadata({
  title: `Terms of Use — Disclaimers & Rules | ${siteConfig.name}`,
  description: DESCRIPTION,
  path: "/terms/",
  keywords: [
    "GetThisShitDone terms of use",
    "browser tool disclaimers",
    "local tool policy",
  ],
});

export default function TermsPage() {
  const jsonLd = buildUtilityPageJsonLd({
    pageType: "WebPage",
    name: `Terms of Use — ${siteConfig.name}`,
    description: DESCRIPTION,
    path: "/terms/",
    breadcrumbName: "Terms of Use",
  });

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <TermsClient />
    </>
  );
}
