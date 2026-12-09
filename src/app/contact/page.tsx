import type { Metadata } from "next";
import { ContactClient } from "@/components/pages/ContactClient";
import { siteConfig } from "@/config/site";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: `Contact & Feedback — ${siteConfig.name}`,
  description:
    "Report a bug, suggest a local browser tool, or send feedback to the UniKit team.",
  path: "/contact/",
});

export default function ContactPage() {
  return <ContactClient />;
}
