import type { Metadata } from "next";
import { ContactClient } from "@/components/pages/ContactClient";
import { siteConfig } from "@/config/site";
import { buildUtilityPageJsonLd } from "@/lib/seo/jsonld";
import { buildPageMetadata } from "@/lib/seo/metadata";

const DESCRIPTION =
  "Report a bug, request a new offline browser tool, or send feedback directly to the UniKit maintainer by email or GitHub Issues.";

export const metadata: Metadata = buildPageMetadata({
  title: `Contact & Feedback — Bug Reports & Ideas | ${siteConfig.name}`,
  description: DESCRIPTION,
  path: "/contact/",
  keywords: ["contact UniKit", "bug report", "feature request", "GitHub issues"],
});

export default function ContactPage() {
  const jsonLd = buildUtilityPageJsonLd({
    pageType: "ContactPage",
    name: `Contact & Feedback — ${siteConfig.name}`,
    description: DESCRIPTION,
    path: "/contact/",
    breadcrumbName: "Contact",
  });

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ContactClient />
    </>
  );
}
