import type { LucideIcon } from "lucide-react";

export type CategoryId =
  | "images"
  | "pdf"
  | "data"
  | "developer"
  | "text"
  | "design"
  | "files"
  | "utilities"
  | "business"
  | "social"
  | "security"
  | "media";

export type FileKind =
  | "image"
  | "svg"
  | "pdf"
  | "csv"
  | "json"
  | "zip"
  | "markdown"
  | "text"
  | "sql"
  | "yaml"
  | "xml"
  | "html"
  | "font"
  | "audio"
  | "video"
  | "any"
  | "unknown";

export type ToolImplId =
  | "base64"
  | "browser-info"
  | "case-converter"
  | "chmod-calculator"
  | "clamp-generator"
  | "code-format"
  | "code-playground"
  | "code-to-image"
  | "color-tools"
  | "contrast-checker"
  | "cron-helper"
  | "diff-checker"
  | "encoding-converter"
  | "favicon-generator"
  | "formula-calculator"
  | "git-tools"
  | "hash-generator"
  | "hex-viewer"
  | "html-entities"
  | "http-client"
  | "http-status"
  | "json-studio"
  | "json-transform"
  | "jwt-decoder"
  | "jwt-generator"
  | "key-generator"
  | "keyboard-tester"
  | "mime-lookup"
  | "mock-data"
  | "network-tools"
  | "number-tools"
  | "password-generator"
  | "placeholder-image"
  | "reference"
  | "regex-tester"
  | "regex-tools"
  | "slug-generator"
  | "social-image"
  | "sprite-sheet"
  | "sql-formatter"
  | "sql-tools"
  | "text-to-pdf"
  | "timestamp-converter"
  | "totp-generator"
  | "url-encoder"
  | "url-tools"
  | "user-agent"
  | "uuid-generator"
  | "whitespace-visualizer"
  | "xml-formatter"
  | "yaml-formatter";

export type ToolPreset = Record<string, string | number | boolean>;

export interface ToolMetadata<P extends ToolPreset = ToolPreset> {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly category: CategoryId;
  readonly alsoIn?: readonly CategoryId[];
  readonly icon: LucideIcon;
  readonly impl?: ToolImplId;
  readonly preset?: P;
  readonly accepts?: readonly Exclude<FileKind, "unknown">[];
  readonly action?: string;
  readonly hint?: string;
  readonly priority?: number;
  readonly multiPriority?: number;
  readonly featured?: boolean;
  readonly quick?: boolean;
  readonly multiple?: boolean;
  readonly visual?: string;
  readonly keywords: readonly string[];
  readonly related?: readonly string[];
}

export interface ToolEngineProps<P extends ToolPreset = ToolPreset> {
  tool: ToolMetadata<P>;
  preset?: P;
  initialFiles?: File[];
  initialText?: string;
}

export interface CategoryMetadata {
  readonly id: CategoryId;
  readonly name: string;
  readonly title: string;
  readonly description: string;
  readonly icon: LucideIcon;
  readonly color: string;
  readonly count: number;
  readonly quickLinks?: readonly { readonly id: string; readonly name: string }[];
}

export interface ToolErrorDetail {
  title: string;
  reason: string;
  action: string;
  line?: number;
  column?: number;
}

export type ToolResult<T, M = Record<string, unknown>> =
  | { ok: true; data: T; meta?: M }
  | { ok: false; error: ToolErrorDetail };
