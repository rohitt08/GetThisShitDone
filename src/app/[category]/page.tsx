import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CategoryView } from "@/components/shell/CategoryView";
import { siteConfig } from "@/config/site";
import { CATEGORIES, getCategory } from "@/lib/registry/categories";
import type { CategoryId } from "@/lib/registry/types";
import { buildPageMetadata } from "@/lib/seo/metadata";

export function generateStaticParams(): { category: CategoryId }[] {
  return CATEGORIES.map((c) => ({ category: c.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}): Promise<Metadata> {
  const { category } = await params;
  const found = CATEGORIES.find((c) => c.id === category);
  if (!found) {
    return { title: `Not Found — ${siteConfig.name}` };
  }

  return buildPageMetadata({
    title: `${found.title} — ${siteConfig.name}`,
    description: found.description,
    path: `/${found.id}/`,
  });
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  const found = CATEGORIES.find((c) => c.id === category);
  if (!found) {
    notFound();
  }
  const cat = getCategory(found.id);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        name: cat.title,
        description: cat.description,
        url: `${siteConfig.baseUrl}/${cat.id}/`,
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
            name: cat.name,
            item: `${siteConfig.baseUrl}/${cat.id}/`,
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
      <CategoryView categoryId={cat.id} />
    </>
  );
}
