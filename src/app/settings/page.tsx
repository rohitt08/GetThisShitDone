import type { Metadata } from "next";
import { SettingsClient } from "@frontend/pages/SettingsClient";
import { siteConfig } from "@backend/config/site";
import { buildPageMetadata } from "@backend/seo/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: `Settings — ${siteConfig.name}`,
  description: "Configure appearance, language, and local IndexedDB storage controls.",
  path: "/settings/",
  noIndex: true,
});

export default function SettingsPage() {
  return <SettingsClient />;
}
