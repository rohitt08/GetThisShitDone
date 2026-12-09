import type { Metadata } from "next";
import { PrivacyClient } from "@/components/pages/PrivacyClient";
import { siteConfig } from "@/config/site";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: `Privacy Center — ${siteConfig.name}`,
  description:
    "How UniKit processes files, text and keys locally in your browser with zero uploads.",
  path: "/privacy/",
});

export default function PrivacyPage() {
  return <PrivacyClient />;
}
