import type { Metadata } from "next";
import { PrivacyClient } from "@frontend/pages/PrivacyClient";
import { siteConfig } from "@backend/config/site";
import { buildUtilityPageJsonLd } from "@backend/seo/jsonld";
import { buildPageMetadata } from "@backend/seo/metadata";

const DESCRIPTION =
  "How GetThisShitDone processes files, code, and encryption keys locally inside your browser using Web Workers, Web Crypto, and IndexedDB with zero server uploads.";

export const metadata: Metadata = buildPageMetadata({
  title: `Privacy Center — Zero-Upload Local Architecture | ${siteConfig.name}`,
  description: DESCRIPTION,
  path: "/privacy/",
  keywords: ["zero upload browser tools", "local privacy architecture", "client-side execution"],
});

export default function PrivacyPage() {
  const jsonLd = buildUtilityPageJsonLd({
    pageType: "WebPage",
    name: `Privacy Center — ${siteConfig.name}`,
    description: DESCRIPTION,
    path: "/privacy/",
    breadcrumbName: "Privacy",
  });

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <PrivacyClient />
    </>
  );
}
