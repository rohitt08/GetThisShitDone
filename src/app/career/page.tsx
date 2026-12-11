import type { Metadata } from "next";
import { CareerToolkit } from "@frontend/pages/CareerToolkit";
import { siteConfig } from "@backend/config/site";
import { buildUtilityPageJsonLd } from "@backend/seo/jsonld";
import { buildPageMetadata } from "@backend/seo/metadata";

const DESCRIPTION =
  "Match your resume against job descriptions locally, calculate total compensation offers, and polish LinkedIn headlines offline in your browser.";

export const metadata: Metadata = buildPageMetadata({
  title: `Career & Resume Toolkit — ATS & Offer Tools | ${siteConfig.name}`,
  description: DESCRIPTION,
  path: "/career/",
  keywords: [
    "ATS resume keyword matcher",
    "job offer compensation calculator",
    "LinkedIn bio polisher",
    "private career tools",
  ],
});

export default function CareerPage() {
  const jsonLd = buildUtilityPageJsonLd({
    pageType: "WebApplication",
    name: `Career & Resume Toolkit — ${siteConfig.name}`,
    description: DESCRIPTION,
    path: "/career/",
    breadcrumbName: "Career Toolkit",
  });

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <CareerToolkit />
    </>
  );
}
