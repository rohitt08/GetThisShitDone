import type { Metadata } from "next";
import { SettingsClient } from "@/components/pages/SettingsClient";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: `Settings — ${siteConfig.name}`,
  description: "Configure appearance, language, and local IndexedDB storage controls.",
  alternates: {
    canonical: `${siteConfig.baseUrl}/settings/`,
  },
  robots: {
    index: false,
    follow: true,
  },
};

export default function SettingsPage() {
  return <SettingsClient />;
}
