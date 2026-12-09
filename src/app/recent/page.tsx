import type { Metadata } from "next";
import { RecentClient } from "@/components/pages/RecentClient";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: `Recent — ${siteConfig.name}`,
  description: "Recently opened tools and local file history stored privately on your device.",
  alternates: {
    canonical: `${siteConfig.baseUrl}/recent/`,
  },
  robots: {
    index: false,
    follow: true,
  },
};

export default function RecentPage() {
  return <RecentClient />;
}
