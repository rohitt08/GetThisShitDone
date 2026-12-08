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
  | "aspect-ratio"
  | "audio-inspector"
  | "audio-joiner"
  | "audio-spectrogram"
  | "audio-tools"
  | "audio-trimmer"
  | "background-remover"
  | "barcode-generator"
  | "base64"
  | "batch-images"
  | "batch-rename"
  | "browser-info"
  | "cagr-calculator"
  | "case-converter"
  | "chmod-calculator"
  | "clamp-generator"
  | "code-format"
  | "code-playground"
  | "code-to-image"
  | "color-blindness-simulator"
  | "color-extractor"
  | "color-tools"
  | "compound-interest"
  | "contact-sheet"
  | "contrast-checker"
  | "cron-helper"
  | "css-generator"
  | "css-shadow"
  | "csv-convert"
  | "csv-studio"
  | "date-difference"
  | "date-tools"
  | "diff-checker"
  | "discount-calculator"
  | "document-generator"
  | "dpi-calculator"
  | "duplicate-files"
  | "encoding-converter"
  | "encryptor"
  | "fancy-text"
  | "favicon-generator"
  | "file-compare"
  | "file-inspector"
  | "file-size-analyzer"
  | "find-replace"
  | "font-inspector"
  | "font-pairing"
  | "formula-calculator"
  | "gif-frames"
  | "gif-maker"
  | "git-tools"
  | "gradient-generator"
  | "hash-generator"
  | "hex-viewer"
  | "html-entities"
  | "http-client"
  | "http-status"
  | "image-ascii"
  | "image-caption"
  | "image-combine"
  | "image-compare"
  | "image-compress"
  | "image-convert"
  | "image-effects"
  | "image-metadata"
  | "image-redact"
  | "image-resize"
  | "image-split"
  | "image-transform"
  | "image-viewer"
  | "image-watermark"
  | "images-to-pdf"
  | "json-csv"
  | "json-studio"
  | "json-transform"
  | "jwt-decoder"
  | "jwt-generator"
  | "key-generator"
  | "keyboard-tester"
  | "latex-editor"
  | "line-numbers"
  | "loan-calculator"
  | "lorem-ipsum"
  | "markdown-editor"
  | "markdown-tools"
  | "mime-lookup"
  | "mock-data"
  | "network-tools"
  | "number-tools"
  | "office-to-pdf"
  | "password-generator"
  | "pattern-generator"
  | "pdf-compare"
  | "pdf-compress"
  | "pdf-editor"
  | "pdf-flatten"
  | "pdf-images"
  | "pdf-inspector"
  | "pdf-layout"
  | "pdf-merge"
  | "pdf-page-numbers"
  | "pdf-password"
  | "pdf-present"
  | "pdf-redact"
  | "pdf-split"
  | "pdf-stamp"
  | "pdf-structure"
  | "pdf-studio"
  | "pdf-text-stats"
  | "pdf-to-images"
  | "pdf-to-text"
  | "pdf-viewer"
  | "pdf-watermark"
  | "percentage-calculator"
  | "photo-editor"
  | "placeholder-image"
  | "qr-generator"
  | "qr-scanner"
  | "random-generator"
  | "ratio-calculator"
  | "recorder"
  | "reference"
  | "regex-tester"
  | "regex-tools"
  | "scientific-calculator"
  | "scientific-calculator-pro"
  | "screenshot-studio"
  | "slug-generator"
  | "social-image"
  | "social-text"
  | "spacing-calculator"
  | "sprite-sheet"
  | "sql-formatter"
  | "sql-tools"
  | "statistics-calculator"
  | "svg-tools"
  | "text-analyzer"
  | "text-cleaner"
  | "text-redactor"
  | "text-repeats"
  | "text-to-pdf"
  | "thread-splitter"
  | "time-calculator"
  | "timer"
  | "timestamp-converter"
  | "timezone-converter"
  | "tip-calculator"
  | "tone-generator"
  | "totp-generator"
  | "type-scale"
  | "unit-converter"
  | "url-encoder"
  | "url-tools"
  | "user-agent"
  | "uuid-generator"
  | "video-editor"
  | "video-frames"
  | "video-to-gif"
  | "whitespace-visualizer"
  | "xml-formatter"
  | "yaml-formatter"
  | "zip-tool";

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

export type ToolResult<T, M = { statusNote?: string }> =
  | { ok: true; data: T; meta?: M & { statusNote?: string } }
  | { ok: false; error: ToolErrorDetail };
