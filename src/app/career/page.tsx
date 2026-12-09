import type { Metadata } from "next";
import { CareerToolkit } from "@/components/career/CareerToolkit";
import { siteConfig } from "@/config/site";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: `Career & Resume Toolkit — ${siteConfig.name}`,
  description:
    "Match your resume against job descriptions locally, calculate total compensation offers, and polish headlines privately offline.",
  path: "/career/",
});

export default function CareerPage() {
  return <CareerToolkit />;
}
