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

const CATEGORY_EXECUTION_PHRASES: Record<CategoryId, readonly string[]> = {
  images: [
    "Processes pixels directly on your canvas with instant downloads.",
    "Runs image transforms in browser memory without sending files.",
    "Edits and exports visuals locally in your browser tab.",
  ],
  pdf: [
    "Handles pages directly in browser memory without uploading documents.",
    "Processes PDFs offline on your device for private exports.",
    "Builds and modifies documents locally without remote file queues.",
  ],
  data: [
    "Parses and converts structured payloads inside local browser memory.",
    "Transforms data rows and schemas offline without server uploads.",
    "Inspects and exports clean data right inside your browser.",
  ],
  developer: [
    "Executes parsing and formatting locally so snippets stay private.",
    "Runs directly in browser memory with zero remote API calls.",
    "Works offline in your browser without exposing code or payloads.",
  ],
  text: [
    "Processes pasted text instantaneously in browser memory.",
    "Runs clean text transforms locally with offline availability.",
    "Handles drafts privately in your browser without external requests.",
  ],
  design: [
    "Computes CSS values and palettes locally with live previews.",
    "Generates clean design tokens and assets right inside your browser.",
    "Works offline in browser memory with immediate copy and export.",
  ],
  files: [
    "Inspects bytes and metadata locally without uploading your files.",
    "Processes file buffers in browser memory for private verification.",
    "Analyzes and packages files offline directly on your device.",
  ],
  utilities: [
    "Computes results immediately in browser memory with offline support.",
    "Runs fast browser calculations without accounts or server uploads.",
    "Works privately inside your tab for instant everyday answers.",
  ],
  business: [
    "Calculates figures and generates PDFs privately inside your browser.",
    "Keeps sensitive financial inputs local on your own device.",
    "Runs instant business calculations offline with printable exports.",
  ],
  social: [
    "Formats posts and social assets locally without third-party logins.",
    "Previews and exports social media assets right in your browser.",
    "Runs offline in browser memory with immediate copy-ready output.",
  ],
  security: [
    "Uses browser Web Crypto locally so secrets never leave your device.",
    "Generates and verifies sensitive tokens offline in tab memory.",
    "Runs cryptographic checks purely client-side without network logging.",
  ],
  media: [
    "Processes audio and video buffers locally using Web APIs.",
    "Trims, inspects, and converts media offline in your browser.",
    "Keeps recordings and media files private on your own device.",
  ],
};

function withSentenceEnding(text: string): string {
  const trimmed = text.trim();
  if (!trimmed) return "";
  return /[.!?]$/.test(trimmed) ? trimmed : `${trimmed}.`;
}

function truncateAtWord(text: string, maxLen: number): string {
  if (text.length <= maxLen) return text;
  const sliced = text.slice(0, maxLen - 1);
  const lastSpace = sliced.lastIndexOf(" ");
  if (lastSpace > Math.floor(maxLen * 0.55)) {
    return `${sliced.slice(0, lastSpace).trimEnd()}…`;
  }
  return `${sliced.trimEnd()}…`;
}

function hashSlug(slug: string): number {
  let h = 0;
  for (let i = 0; i < slug.length; i += 1) {
    h = (h * 31 + slug.charCodeAt(i)) >>> 0;
  }
  return h;
}

export function formatToolSeoTitle(tool: ToolMetadata): string {
  const candidates = [
    `${tool.name} — Free Online Tool | ${siteConfig.name}`,
    `${tool.name} — Local Tool | ${siteConfig.name}`,
    `${tool.name} — ${siteConfig.name}`,
    `${tool.name} | ${siteConfig.name}`,
  ];
  for (const candidate of candidates) {
    if (candidate.length <= 60) return candidate;
  }
  const suffix = ` | ${siteConfig.name}`;
  const maxNameLen = 60 - suffix.length;
  return `${truncateAtWord(tool.name, maxNameLen)}${suffix}`;
}

export function formatToolSeoDescription(
  tool: ToolMetadata,
  categoryName: string
): string {
  const base = withSentenceEnding(tool.description);
  const baseLower = `${tool.name} ${base}`.toLowerCase();
  const distinctKeywords = (tool.keywords ?? [])
    .map((kw) => kw.trim())
    .filter((kw) => kw.length >= 2 && !baseLower.includes(kw.toLowerCase()))
    .slice(0, 3);

  const noun = CATEGORY_SEO_NOUN[tool.category] ?? categoryName.toLowerCase();
  const phrases = CATEGORY_EXECUTION_PHRASES[tool.category] ?? [
    `Browser-based ${noun} utility running privately in your tab.`,
  ];
  const closing = phrases[hashSlug(tool.id) % phrases.length]!;

  const capabilitySentence =
    distinctKeywords.length >= 2
      ? `Supports ${distinctKeywords.join(", ")}.`
      : distinctKeywords.length === 1
        ? `Built for ${distinctKeywords[0]} workflows.`
        : "";

  const candidates = [
    capabilitySentence ? `${base} ${capabilitySentence} ${closing}` : `${base} ${closing}`,
    `${base} ${closing}`,
    capabilitySentence
      ? `${base} ${capabilitySentence} Runs offline in your browser.`
      : `${base} Local ${noun} utility running offline in your browser.`,
    `${base} ${noun.charAt(0).toUpperCase()}${noun.slice(1)} tool running privately in browser memory.`,
  ];

  for (const candidate of candidates) {
    const clean = candidate.replace(/\s+/g, " ").trim();
    if (clean.length >= 120 && clean.length <= 160) {
      return clean;
    }
  }

  // Fit comfortably inside 120-160 characters without repetitive boilerplate.
  let assembled = `${base}${capabilitySentence ? ` ${capabilitySentence}` : ""} ${closing}`
    .replace(/\s+/g, " ")
    .trim();

  if (assembled.length > 160) {
    assembled = `${base} ${closing}`.replace(/\s+/g, " ").trim();
  }
  if (assembled.length > 160) {
    return truncateAtWord(assembled, 160);
  }
  if (assembled.length < 120) {
    const extra = ` Ideal for fast, private ${noun} tasks without accounts.`;
    if (assembled.length + extra.length <= 160) {
      assembled = `${assembled}${extra}`;
    } else {
      assembled = truncateAtWord(
        `${assembled} Built for private ${noun} tasks on your device.`,
        160
      );
    }
  }
  return assembled;
}

export function formatCategorySeoTitle(category: CategoryMetadata): string {
  const rich = `${category.title} — ${siteConfig.name} | ${category.count} Browser Tools`;
  if (rich.length <= 60) return rich;
  const medium = `${category.title} — ${category.count} Tools | ${siteConfig.name}`;
  if (medium.length <= 60) return medium;
  const compact = `${category.title} — Free Tools | ${siteConfig.name}`;
  if (compact.length <= 60) return compact;
  return `${category.title} | ${siteConfig.name}`;
}

export function formatCategorySeoDescription(category: CategoryMetadata): string {
  const noun = CATEGORY_SEO_NOUN[category.id] ?? category.name.toLowerCase();
  const base = withSentenceEnding(category.description);
  const enriched = `${base} Browse ${category.count} free local ${noun} tools that run directly in your browser with zero uploads.`;
  if (enriched.length >= 120 && enriched.length <= 160) return enriched;
  const compact = `${base} ${category.count} free local browser tools with zero uploads.`;
  if (compact.length <= 160) return compact;
  return truncateAtWord(enriched, 160);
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
