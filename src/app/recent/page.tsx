import type { Metadata } from "next";
import { RecentClient } from "@frontend/pages/RecentClient";
import { siteConfig } from "@backend/config/site";
import { buildPageMetadata } from "@backend/seo/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: `Recent — ${siteConfig.name}`,
  description: "Recently opened tools and local file history stored privately on your device.",
  path: "/recent/",
  noIndex: true,
});

export default function RecentPage() {
  return <RecentClient />;
}
