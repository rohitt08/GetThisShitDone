import type { Metadata } from "next";
import { ContactClient } from "@/components/pages/ContactClient";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: `Contact & Feedback — ${siteConfig.name}`,
  description:
    "Report a bug, suggest a local browser tool, or send feedback to the UniKit team.",
  alternates: {
    canonical: `${siteConfig.baseUrl}/contact/`,
  },
  openGraph: {
    type: "website",
    siteName: siteConfig.name,
    title: `Contact & Feedback — ${siteConfig.name}`,
    description:
      "Report a bug, suggest a local browser tool, or send feedback to the UniKit team.",
    url: `${siteConfig.baseUrl}/contact/`,
    images: ["/og.png"],
  },
};

export default function ContactPage() {
  return <ContactClient />;
}
