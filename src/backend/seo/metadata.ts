import type { Metadata } from "next";
import { siteConfig } from "@backend/config/site";
import type { CategoryId, CategoryMetadata, ToolMetadata } from "@backend/catalog/types";

export interface PageSeoInput {
  title: string;
  description: string;
  path: string;
  keywords?: readonly string[];
  noIndex?: boolean;
  noFollow?: boolean;
}

const CATEGORY_SEO_NOUN: Record<CategoryId, string> = {
  images: "image",
  pdf: "PDF",
  data: "data",
  developer: "developer",
  text: "text",
  design: "design",
  files: "file",
  utilities: "utility",
  business: "business",
  social: "social media",
  security: "security",
  media: "media",
};

function withSentenceEnding(text: string): string {
  const trimmed = text.trim();
  if (!trimmed) return "";
  return /[.!?]$/.test(trimmed) ? trimmed : `${trimmed}.`;
}

export function formatToolSeoTitle(tool: ToolMetadata): string {
  const rich = `${tool.name} — Free Online Local Tool | ${siteConfig.name}`;
  if (rich.length <= 64) return rich;
  const compact = `${tool.name} — Local Tool | ${siteConfig.name}`;
  if (compact.length <= 64) return compact;
  return `${tool.name} — ${siteConfig.name}`;
}

export function formatToolSeoDescription(
  tool: ToolMetadata,
  categoryName: string
): string {
  const noun = CATEGORY_SEO_NOUN[tool.category] ?? categoryName.toLowerCase();
  const base = withSentenceEnding(tool.description);
  const full = `${base} Free browser-based ${noun} tool running offline with zero uploads.`;
  if (full.length <= 160) return full;
  const medium = `${base} Free offline browser tool with zero file uploads.`;
  if (medium.length <= 160) return medium;
  return `${base} Runs locally with zero uploads.`;
}

export function formatCategorySeoTitle(category: CategoryMetadata): string {
  const rich = `${category.title} — ${siteConfig.name} | ${category.count} Free Browser Tools`;
  if (rich.length <= 64) return rich;
  const compact = `${category.title} — ${siteConfig.name} | Free Local Tools`;
  if (compact.length <= 64) return compact;
  return `${category.title} — ${siteConfig.name}`;
}

export function formatCategorySeoDescription(category: CategoryMetadata): string {
  const noun = CATEGORY_SEO_NOUN[category.id] ?? category.name.toLowerCase();
  const base = withSentenceEnding(category.description);
  const enriched = `${base} Browse ${category.count} free local ${noun} tools that run directly in your browser with zero uploads.`;
  if (enriched.length <= 160) return enriched;
  return `${base} ${category.count} free local browser tools with zero uploads.`;
}

/**
 * Builds consistent canonical, robots, Open Graph, and Twitter card metadata
 * across all statically exported routes.
 */
export function buildPageMetadata({
  title,
  description,
  path,
  keywords,
  noIndex = false,
  noFollow = false,
}: PageSeoInput): Metadata {
  const canonical = `${siteConfig.baseUrl}${path}`;

  return {
    title,
    description,
    ...(keywords && keywords.length > 0 ? { keywords: [...keywords] } : {}),
    alternates: {
      canonical,
    },
    robots: noIndex
      ? {
          index: false,
          follow: !noFollow,
        }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            "max-snippet": -1,
            "max-image-preview": "large",
            "max-video-preview": -1,
          },
        },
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
