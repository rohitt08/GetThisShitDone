import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ToolGuideSection } from "@frontend/components/ToolGuideSection";
import { ToolHost } from "@frontend/workspace/ToolHost";
import { siteConfig } from "@backend/config/site";
import { allTools, getTool } from "@backend/catalog";
import { getCategory } from "@backend/catalog/categories";
import { buildToolJsonLd } from "@backend/seo/jsonld";
import {
  buildPageMetadata,
  formatToolSeoDescription,
  formatToolSeoTitle,
} from "@backend/seo/metadata";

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
  const category = getCategory(tool.category);

  return buildPageMetadata({
    title: formatToolSeoTitle(tool),
    description: formatToolSeoDescription(tool, category.name),
    path: `/tools/${tool.id}/`,
    keywords: [tool.name, category.title, ...(tool.keywords ?? [])],
  });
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
  const jsonLd = buildToolJsonLd(tool, category);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ToolHost
        toolId={tool.id}
        guide={<ToolGuideSection tool={tool} category={category} />}
      />
    </>
  );
}
