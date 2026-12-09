import type { Metadata } from "next";
import { siteConfig } from "@/config/site";

export interface PageSeoInput {
  title: string;
  description: string;
  path: string;
  noIndex?: boolean;
  noFollow?: boolean;
}

/**
 * Builds consistent canonical, robots, Open Graph, and Twitter card metadata
 * across all statically exported routes.
 */
export function buildPageMetadata({
  title,
  description,
  path,
  noIndex = false,
  noFollow = false,
}: PageSeoInput): Metadata {
  const canonical = `${siteConfig.baseUrl}${path}`;

  return {
    title,
    description,
    alternates: {
      canonical,
    },
    ...(noIndex
      ? {
          robots: {
            index: false,
            follow: !noFollow,
          },
        }
      : {}),
    openGraph: {
      type: "website",
      locale: "en_US",
      siteName: siteConfig.name,
      title,
      description,
      url: canonical,
      images: [
        {
          url: "/og.png",
          width: 1200,
          height: 630,
          type: "image/png",
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [
        {
          url: "/og.png",
          alt: title,
        },
      ],
    },
  };
}
