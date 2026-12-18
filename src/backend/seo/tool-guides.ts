import { implOf } from "@backend/catalog";
import { FILE_KIND_LABEL } from "@backend/catalog/categories";
import type { CategoryId, CategoryMetadata, ToolMetadata } from "@backend/catalog/types";

export interface ToolGuideFaq {
  readonly question: string;
  readonly answer: string;
}

export interface ToolGuideContent {
  readonly overviewParagraphs: readonly string[];
  readonly steps: readonly string[];
  readonly specs: readonly { readonly label: string; readonly value: string }[];
  readonly privacyNotes: readonly string[];
  readonly faqs: readonly ToolGuideFaq[];
}

const CATEGORY_TECHNOLOGY: Record<CategoryId, { engine: string; limits: string }> = {
  images: {
    engine: "HTML5 Canvas 2D, OffscreenCanvas, and browser image codecs",
    limits: "Bounded by active browser tab RAM; large multi-megapixel images scale best one batch at a time.",
  },
  pdf: {
    engine: "PDF.js and pdf-lib running directly inside client-side memory and Web Workers",
    limits: "Bounded by browser ArrayBuffer limits; split massive multi-hundred-page PDFs before heavy rasterizing.",
  },
  data: {
    engine: "Pure TypeScript parsers, Web Workers, and structured table/tree serializers",
    limits: "Large datasets over 100 KB automatically offload cleanly inside browser memory without UI lockups.",
  },
  developer: {
    engine: "Zero-network TypeScript parsers, formatters, validators, and sandboxed previews",
    limits: "Runs in-tab with deterministic syntax diagnostics and instant clipboard copy or file download.",
  },
  text: {
    engine: "Client-side string, regex, and Unicode analyzers in browser memory",
    limits: "Processes long documents instantaneously without transmitting draft text over the network.",
  },
  design: {
    engine: "Deterministic color math, WCAG contrast formulas, CSS generators, and SVG sanitizers",
    limits: "Outputs production-ready CSS, tokens, or sanitized SVG directly to your clipboard or file system.",
  },
  files: {
    engine: "Binary ArrayBuffer inspection, magic-byte signatures, Web Crypto digests, and JSZip",
    limits: "Handles binary buffers locally inside browser memory without uploading archives or executables.",
  },
  utilities: {
    engine: "Client-side calculators, unit converters, QR encoders, and date/time arithmetic",
    limits: "Produces deterministic results offline; double-check critical calculations for regulated workflows.",
  },
  business: {
    engine: "Client-side financial formulas and printable pdf-lib document generation",
    limits: "Figures are informational estimates—verify tax, invoice, and loan terms with a qualified advisor.",
  },
  social: {
    engine: "Canvas 2D dimension presets, URL query builders, and Unicode text formatters",
    limits: "Generates platform-sized visual assets and campaign links locally without third-party logins.",
  },
  security: {
    engine: "Standard browser Web Crypto (crypto.subtle, CSPRNG) and local HMAC/TOTP verification",
    limits: "Secrets, keys, and tokens stay inside tab memory and are never transmitted or logged remotely.",
  },
  media: {
    engine: "Web Audio API, Canvas frame capture, and MediaRecorder browser streams",
    limits: "Format and codec support depends on your current browser engine and device memory limits.",
  },
};

function formatPresetSummary(tool: ToolMetadata): string | null {
  const preset = tool.preset;
  if (!preset) return null;
  const entries = Object.entries(preset);
  if (entries.length === 0) return null;

  const readable = entries
    .map(([key, val]) => `${key.replace(/([A-Z])/g, " $1").toLowerCase()}: ${String(val)}`)
    .join(", ");
  return readable;
}

function formatAcceptsList(tool: ToolMetadata): string {
  const accepts = tool.accepts ?? [];
  if (accepts.length === 0) return "Direct text, numeric, or interactive browser input";
  return accepts.map((k) => FILE_KIND_LABEL[k]).join(", ");
}

export function buildToolGuide(
  tool: ToolMetadata,
  category: CategoryMetadata
): ToolGuideContent {
  const impl = implOf(tool);
  const tech = CATEGORY_TECHNOLOGY[tool.category];
  const acceptsLabel = formatAcceptsList(tool);
  const presetSummary = formatPresetSummary(tool);
  const isHttpClient = impl === "http-client";
  const hasFileAccepts = Boolean(tool.accepts?.some((k) => k !== "any"));
  const keywordTags = tool.keywords.slice(0, 6).join(", ");

  const overviewParagraphs: string[] = [
    `${tool.name} is a dedicated ${category.name.toLowerCase()} utility built to ${tool.description.charAt(0).toLowerCase()}${tool.description.slice(1).replace(/\.$/, "")} directly inside your web browser. Instead of uploading private documents, snippets, or assets to an external server, all parsing, transformation, and rendering runs locally on your device.`,
    presetSummary
      ? `This workspace opens preconfigured for ${tool.name} (${presetSummary}) on top of the ${impl} engine, streamlining common tasks around ${keywordTags || category.name.toLowerCase()}.`
      : `Built on the ${impl} processing engine, ${tool.name} focuses specifically on ${keywordTags || category.name.toLowerCase()} workflows with immediate preview and export controls.`,
  ];

  if (tool.hint) {
    overviewParagraphs.push(`Workflow tip: ${tool.hint}`);
  }

  const steps: string[] = hasFileAccepts
    ? [
        `Open or drop your ${acceptsLabel} input into ${tool.name}, or load the built-in sample to inspect the expected output structure first.`,
        `Adjust options, presets, or filters in the toolbar—results update live in browser memory using ${tech.engine}.`,
        `Review the output preview or metrics, then copy the result to your clipboard or download the generated file directly to your device.`,
      ]
    : [
        `Enter or paste your values into ${tool.name}, or click the sample trigger (when available) to populate a realistic test case.`,
        `Configure the ${tool.name} parameters in the workspace controls to compute or transform your output immediately in-tab.`,
        `Verify the generated result and use Copy or Download to save it locally without creating an account.`,
      ];

  const specs: { label: string; value: string }[] = [
    { label: "Category", value: category.title },
    { label: "Accepted Inputs", value: acceptsLabel },
    { label: "Execution Model", value: isHttpClient ? "Browser-direct fetch on click" : "100% client-side, zero uploads" },
    { label: "Processing Engine", value: tech.engine },
    { label: "Offline Readiness", value: isHttpClient ? "UI cached; requests require network" : "Works offline once cached by Service Worker" },
    { label: "Practical Limits", value: tech.limits },
  ];

  const privacyNotes: string[] = isHttpClient
    ? [
        `${tool.name} executes directly inside your browser and only sends an outbound HTTP request when you explicitly click Send. Requests are subject to the destination server's CORS headers.`,
        `Preferences and recent tool counts stay locally in IndexedDB and localStorage on your device and can be erased anytime from Settings or the Privacy Center.`,
      ]
    : [
        `All files and text pasted into ${tool.name} remain strictly inside your browser's local memory (ArrayBuffer / Blob) and are never uploaded to backend servers.`,
        `After your first visit, the PWA Service Worker caches static assets so ${tool.name} continues functioning offline or in restricted environments.`,
      ];

  const faqs: ToolGuideFaq[] = [
    {
      question: `Does ${tool.name} upload my files or text to a server?`,
      answer: isHttpClient
        ? `No files are uploaded by GetThisShitDone; ${tool.name} only sends the request you configure directly from your browser to your target URL when you click Send.`
        : `No. ${tool.name} runs entirely in your browser tab using ${tech.engine}, so your files, code, and inputs never leave your device.`,
    },
    {
      question: `What inputs and workflows does ${tool.name} support?`,
      answer: `${tool.name} accepts ${acceptsLabel.toLowerCase()} and supports ${keywordTags || category.name.toLowerCase()} tasks with instant browser previews and local export.`,
    },
    {
      question: `Can I use ${tool.name} offline and for free?`,
      answer: isHttpClient
        ? `Yes, it is free with no account required, though sending live HTTP requests naturally requires an active network connection.`
        : `Yes. ${tool.name} is completely free without usage caps or sign-ups, and remains usable offline after being cached by the browser Service Worker.`,
    },
  ];

  return {
    overviewParagraphs,
    steps,
    specs,
    privacyNotes,
    faqs,
  };
}
