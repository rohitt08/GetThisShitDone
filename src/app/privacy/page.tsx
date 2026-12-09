import type { Metadata } from "next";
import { PrivacyClient } from "@/components/pages/PrivacyClient";
import { siteConfig } from "@/config/site";
import { buildUtilityPageJsonLd } from "@/lib/seo/jsonld";
import { buildPageMetadata } from "@/lib/seo/metadata";

const DESCRIPTION =
  "How UniKit processes files, code, and encryption keys locally inside your browser using Web Workers, Web Crypto, and IndexedDB with zero server uploads.";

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
