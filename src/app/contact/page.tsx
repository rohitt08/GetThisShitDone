import type { Metadata } from "next";
import { ContactClient } from "@frontend/pages/ContactClient";
import { siteConfig } from "@backend/config/site";
import { buildUtilityPageJsonLd } from "@backend/seo/jsonld";
import { buildPageMetadata } from "@backend/seo/metadata";

const DESCRIPTION =
  "Report browser bugs, request new offline file or developer utilities, or email direct product feedback and workflow suggestions.";

export const metadata: Metadata = buildPageMetadata({
  title: `Contact & Feedback — Bug Reports & Ideas | ${siteConfig.name}`,
  description: DESCRIPTION,
  path: "/contact/",
  keywords: ["contact GetThisShitDone", "bug report", "feature request", "local tools"],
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
