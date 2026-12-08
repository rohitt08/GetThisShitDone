import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ToolHost } from "@/components/tool/ToolHost";
import { siteConfig } from "@/config/site";
import { allTools, getTool } from "@/lib/registry";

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

  return <ToolHost toolId={tool.id} />;
}
