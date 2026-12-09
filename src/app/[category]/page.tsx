import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CategoryView } from "@/components/shell/CategoryView";
import { siteConfig } from "@/config/site";
import { toolsInCategory } from "@/lib/registry";
import { CATEGORIES, getCategory } from "@/lib/registry/categories";
import type { CategoryId } from "@/lib/registry/types";
import { buildCategoryJsonLd } from "@/lib/seo/jsonld";
import {
  buildPageMetadata,
  formatCategorySeoDescription,
  formatCategorySeoTitle,
} from "@/lib/seo/metadata";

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
    title: formatCategorySeoTitle(found),
    description: formatCategorySeoDescription(found),
    path: `/${found.id}/`,
    keywords: [
      found.title,
      `${found.name.toLowerCase()} utilities`,
      `offline ${found.name.toLowerCase()} tools`,
      ...(found.quickLinks?.map((q) => q.name) ?? []),
    ],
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
  const tools = toolsInCategory(found.id);
  const jsonLd = buildCategoryJsonLd(cat, tools);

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
