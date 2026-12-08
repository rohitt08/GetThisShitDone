import type { Metadata } from "next";
import { CareerToolkit } from "@/components/career/CareerToolkit";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: `Career & Resume Toolkit — ${siteConfig.name}`,
  description:
    "Match your resume against job descriptions locally, calculate total compensation offers, and polish headlines privately offline.",
  alternates: {
    canonical: `${siteConfig.baseUrl}/career/`,
  },
  openGraph: {
    type: "website",
    siteName: siteConfig.name,
    title: `Career & Resume Toolkit — ${siteConfig.name}`,
    description: "Offline ATS resume keyword matcher, offer calculator, and bio polisher.",
    url: `${siteConfig.baseUrl}/career/`,
    images: ["/og.png"],
  },
};

export default function CareerPage() {
  return <CareerToolkit />;
}
