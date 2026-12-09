import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ToolHost } from "@/components/tool/ToolHost";
import { siteConfig } from "@/config/site";
import { allTools, getTool } from "@/lib/registry";
import { categoryHref, getCategory } from "@/lib/registry/categories";

export function generateStaticParams(): { id: string }[] {
  return allTools().map((tool) => ({ id: tool.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const tool = getTool(id);
  if (!tool) {
    return { title: `Not Found — ${siteConfig.name}` };
  }

  return {
    title: `${tool.name} — ${siteConfig.name}`,
    description: tool.description,
    alternates: {
      canonical: `${siteConfig.baseUrl}/tools/${tool.id}/`,
    },
    openGraph: {
      type: "website",
      siteName: siteConfig.name,
      title: `${tool.name} — ${siteConfig.name}`,
      description: tool.description,
      url: `${siteConfig.baseUrl}/tools/${tool.id}/`,
      images: ["/og.png"],
    },
    twitter: {
      card: "summary_large_image",
      title: `${tool.name} — ${siteConfig.name}`,
      description: tool.description,
      images: ["/og.png"],
    },
  };
}

export default async function ToolPageRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const tool = getTool(id);
  if (!tool) {
    notFound();
  }

  const category = getCategory(tool.category);
  const toolUrl = `${siteConfig.baseUrl}/tools/${tool.id}/`;
  const catUrl = `${siteConfig.baseUrl}${categoryHref(tool.category)}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        name: tool.name,
        description: tool.description,
        url: toolUrl,
        applicationCategory: "UtilitiesApplication",
        operatingSystem: "Any",
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "USD",
        },
        publisher: {
          "@type": "Organization",
          name: siteConfig.name,
          url: `${siteConfig.baseUrl}/`,
        },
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
            name: category.name,
            item: catUrl,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: tool.name,
            item: toolUrl,
          },
        ],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ToolHost toolId={tool.id} />
    </>
  );
}
