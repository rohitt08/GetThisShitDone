import {
  Braces,
  Briefcase,
  Calculator,
  Database,
  FileText,
  Film,
  FolderOpen,
  Image,
  Megaphone,
  Palette,
  ShieldCheck,
  Sparkles,
  Type,
} from "lucide-react";
import type { CategoryId, CategoryMetadata, FileKind } from "./types";

export const CATEGORIES: readonly CategoryMetadata[] = [
  {
    id: "images",
    name: "Images",
    title: "Image tools",
    description: "Edit, compress, resize, crop, convert and inspect images locally.",
    icon: Image,
    color: "var(--blue)",
    count: 99,
    quickLinks: [
      { id: "photo-editor", name: "Photo Editor" },
      { id: "screenshot-studio", name: "Screenshot Studio" },
      { id: "image-compress", name: "Image Compressor" },
    ],
  },
  {
    id: "pdf",
    name: "PDF",
    title: "PDF tools",
    description: "Merge, split, compress, sign, reorder and convert PDFs offline.",
    icon: FileText,
    color: "var(--coral)",
    count: 62,
    quickLinks: [
      { id: "pdf-merge", name: "Merge PDF" },
      { id: "pdf-split", name: "Split PDF" },
      { id: "pdf-compress", name: "Compress PDF" },
    ],
  },
  {
    id: "data",
    name: "Data",
    title: "Data tools",
    description: "Inspect, clean, transform and convert JSON, CSV, YAML and SQL data.",
    icon: Database,
    color: "var(--acid)",
    count: 38,
    quickLinks: [
      { id: "json-studio", name: "JSON Studio" },
      { id: "csv-studio", name: "CSV Studio" },
      { id: "json-formatter", name: "JSON Formatter" },
    ],
  },
  {
    id: "developer",
    name: "Developer",
    title: "Developer tools",
    description: "Formatters, encoders, decoders, generators and references.",
    icon: Braces,
    color: "var(--lavender)",
    count: 134,
    quickLinks: [
      { id: "regex-tester", name: "Regex Tester" },
      { id: "diff-checker", name: "Diff Checker" },
      { id: "jwt-decoder", name: "JWT Decoder" },
    ],
  },
  {
    id: "text",
    name: "Text",
    title: "Text tools",
    description: "Compare, clean, convert case, count words and inspect text.",
    icon: Type,
    color: "var(--yellow)",
    count: 69,
    quickLinks: [
      { id: "word-counter", name: "Word Counter" },
      { id: "case-converter", name: "Case Converter" },
      { id: "diff-checker", name: "Diff Checker" },
    ],
  },
  {
    id: "design",
    name: "Design",
    title: "Design tools",
    description: "Pick colors, check contrast, build palettes, grids and icons.",
    icon: Palette,
    color: "var(--pink)",
    count: 45,
    quickLinks: [
      { id: "color-tools", name: "Color Picker" },
      { id: "contrast-checker", name: "Contrast Checker" },
      { id: "clamp-generator", name: "CSS clamp() Generator" },
    ],
  },
  {
    id: "files",
    name: "Files",
    title: "File tools",
    description: "Inspect bytes, verify checksums, archive and compare files.",
    icon: FolderOpen,
    color: "var(--mint)",
    count: 17,
    quickLinks: [
      { id: "hex-viewer", name: "Hex Viewer" },
      { id: "file-hash", name: "File Hash / Checksum" },
      { id: "mime-lookup", name: "MIME Type Lookup" },
    ],
  },
  {
    id: "utilities",
    name: "Utilities",
    title: "Utilities",
    description: "Calculators, converters, clocks, QR codes and everyday tools.",
    icon: Calculator,
    color: "var(--orange)",
    count: 91,
    quickLinks: [
      { id: "timestamp-converter", name: "Timestamp Converter" },
      { id: "unit-converter", name: "Unit Converter" },
      { id: "qr-generator", name: "QR Code Generator" },
    ],
  },
  {
    id: "business",
    name: "Business",
    title: "Business tools",
    description: "Invoices, quotes, margins, financial ratios and calculators.",
    icon: Briefcase,
    color: "var(--tan)",
    count: 32,
    quickLinks: [
      { id: "invoice-generator", name: "Invoice Generator" },
      { id: "profit-margin", name: "Profit Margin" },
    ],
  },
  {
    id: "social",
    name: "Social",
    title: "Social media tools",
    description: "Open Graph previews, crop presets and post formatters.",
    icon: Megaphone,
    color: "var(--rose)",
    count: 33,
    quickLinks: [
      { id: "og-image-maker", name: "Open Graph Image" },
      { id: "utm-builder", name: "UTM Link Builder" },
    ],
  },
  {
    id: "security",
    name: "Security",
    title: "Privacy & security",
    description: "Generate keys, hashes, passwords, TOTP tokens and JWTs.",
    icon: ShieldCheck,
    color: "var(--cyan)",
    count: 36,
    quickLinks: [
      { id: "password-generator", name: "Password Generator" },
      { id: "hash-generator", name: "Hash Generator" },
      { id: "totp-generator", name: "2FA Code Generator" },
    ],
  },
  {
    id: "media",
    name: "Media",
    title: "Media tools",
    description: "Record, trim, convert and inspect audio and video locally.",
    icon: Film,
    color: "var(--magenta)",
    count: 41,
    quickLinks: [
      { id: "tone-generator", name: "Tone Generator" },
      { id: "video-converter", name: "Video Converter" },
    ],
  },
];

export const CAREER_AFTER: CategoryId = "design";

export const CAREER_PROMO = {
  id: "career",
  name: "Career",
  href: "/career/",
  count: 1,
  icon: Sparkles,
  quickLinks: [
    { href: "/career/?tab=ats", name: "ATS Keyword Matcher" },
    { href: "/career/?tab=comp", name: "Offer & Comp Breakdown" },
    { href: "/career/?tab=bio", name: "LinkedIn & Bio Polisher" },
  ],
} as const;

export const FILE_KIND_LABEL: Record<FileKind, string> = {
  image: "Image",
  svg: "SVG",
  pdf: "PDF",
  csv: "CSV",
  json: "JSON",
  zip: "ZIP",
  markdown: "Markdown",
  text: "Text",
  sql: "SQL",
  yaml: "YAML",
  xml: "XML",
  html: "HTML",
  font: "Font",
  audio: "Audio",
  video: "Video",
  any: "Any file",
  unknown: "File",
};

export function getCategory(id: CategoryId): CategoryMetadata {
  const found = CATEGORIES.find((c) => c.id === id);
  if (!found) {
    throw new Error(`Unknown category: ${id}`);
  }
  return found;
}

export function categoryIndex(id: CategoryId): number {
  return CATEGORIES.findIndex((c) => c.id === id);
}

export function categoryHref(id: CategoryId): string {
  return `/${id}/`;
}
