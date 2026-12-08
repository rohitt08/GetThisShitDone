import type { Metadata } from "next";
import { CategoryView } from "@/components/shell/CategoryView";
import { siteConfig } from "@/config/site";
import { getCategory } from "@/lib/registry/categories";

const developer = getCategory("developer");

export const metadata: Metadata = {
  title: `${developer.title} — ${siteConfig.name}`,
  description: developer.description,
  alternates: {
    canonical: `${siteConfig.baseUrl}/developer/`,
  },
  openGraph: {
    type: "website",
    siteName: siteConfig.name,
    title: `${developer.title} — ${siteConfig.name}`,
    description: developer.description,
    url: `${siteConfig.baseUrl}/developer/`,
    images: ["/og.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: `${developer.title} — ${siteConfig.name}`,
    description: developer.description,
    images: ["/og.png"],
  },
};

const JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "CollectionPage",
      name: developer.title,
      description: developer.description,
      url: `${siteConfig.baseUrl}/developer/`,
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Home",
          item: `${siteConfig.baseUrl}/`,
        },
        {
          "@type": "ListItem",
          position: 2,
          name: developer.name,
          item: `${siteConfig.baseUrl}/developer/`,
        },
      ],
    },
  ],
};

export default function DeveloperPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
      />
      <CategoryView categoryId="developer" />
    </>
  );
}
