import type { Metadata } from "next";
import { SettingsClient } from "@/components/pages/SettingsClient";
import { siteConfig } from "@/config/site";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: `Settings — ${siteConfig.name}`,
  description: "Configure appearance, language, and local IndexedDB storage controls.",
  path: "/settings/",
  noIndex: true,
});

export default function SettingsPage() {
  return <SettingsClient />;
}
