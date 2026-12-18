import type { Metadata } from "next";
import { ArrowRight, Briefcase, Terminal } from "lucide-react";
import Link from "next/link";
import { HomeDropzone } from "@frontend/pages/HomeDropzone";
import { MobileCategoryStrip } from "@frontend/layout/MobileCategoryStrip";
import { ToolCard } from "@frontend/components/ToolCard";
import { ToolIcon } from "@frontend/components/ToolIcon";
import { siteConfig } from "@backend/config/site";
import { getTool, TOOL_COUNT } from "@backend/catalog";
import { CATEGORIES, categoryHref } from "@backend/catalog/categories";
import { buildHomeJsonLd } from "@backend/seo/jsonld";
import { buildPageMetadata } from "@backend/seo/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: `${siteConfig.name} — ${siteConfig.tagline} (${TOOL_COUNT} Free Browser Tools)`,
  description:
    `${TOOL_COUNT} free offline browser tools for images, PDFs, JSON, data converters, text, and security. Runs locally on your device with zero uploads.`,
  path: "/",
  keywords: [
    "browser tools",
    "online developer tools",
    "offline pdf tools",
    "json formatter",
    "image compressor",
    "privacy-first utilities",
    "client-side web tools",
  ],
});

const QUICK_LAUNCH_IDS = [
  "json-studio",
  "pdf-merge",
  "photo-editor",
  "regex-tester",
  "word-counter",
  "password-generator",
] as const;

export default function HomePage() {
  const quickLaunchTools = QUICK_LAUNCH_IDS.map((id) => getTool(id)).filter(
    (tool): tool is NonNullable<ReturnType<typeof getTool>> => Boolean(tool)
  );

  const homePopularIds = [
    "photo-editor",
    "pdf-merge",
    "pdf-compress",
    "json-studio",
    "regex-tester",
    "word-counter",
    "invoice-generator",
    "password-generator",
  ].filter((id) => Boolean(getTool(id)));

  const jsonLd = buildHomeJsonLd(TOOL_COUNT);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div data-cat="developer" className="flex flex-col">
        <div className="mx-auto w-full max-w-[1280px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <MobileCategoryStrip />

          {/* Compact Asymmetric Studio Header + Integrated Workbench Dropzone */}
          <section
            aria-label="Workspace launchpad"
            className="grid grid-cols-1 items-start gap-6 border-b border-[var(--edge)] pb-8 lg:grid-cols-12"
          >
            <div className="space-y-4 lg:col-span-7">
              <div className="flex flex-wrap items-center gap-2">
                <span className="local-note font-mono text-[11.5px]">
                  Runs in your browser · {TOOL_COUNT} tools
                </span>
                <span className="rounded-[var(--r-xs)] border border-[var(--edge-strong)] bg-[var(--surface)] px-2 py-0.5 font-mono text-[11px] font-medium text-[var(--ink-2)]">
                  Zero uploads
                </span>
              </div>

              <h1 className="font-display text-[32px] font-bold leading-[1.1] tracking-[-0.03em] text-[var(--ink)] sm:text-[38px]">
                Local tools for files, data &amp; code
              </h1>

              <p className="max-w-xl text-[15px] leading-relaxed text-[var(--ink-2)]">
                Immediate client-side utilities engineered to run entirely inside your browser. Launch a workflow directly or drop a file on the workbench panel.
              </p>

              {/* Immediate Quick-Launch Tool Bar */}
              <div className="pt-1">
                <p className="label mb-2">Quick launch</p>
                <div className="flex flex-wrap gap-2">
                  {quickLaunchTools.map((tool, index) => (
                    <Link
                      key={tool.id}
                      href={`/tools/${tool.id}/`}
                      prefetch={false}
                      className={`inline-flex h-8 items-center gap-1.5 rounded-[var(--r)] border px-3 text-[12.5px] font-medium no-underline transition-colors ${
                        index === 0
                          ? "border-[var(--accent)] bg-[var(--accent)] font-semibold text-[var(--accent-fg)] hover:bg-[var(--accent-hover)]"
                          : "border-[var(--edge-strong)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--accent)] hover:bg-[var(--surface-hover)]"
                      }`}
                    >
                      <tool.icon className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                      <span>{tool.name}</span>
                    </Link>
                  ))}
                  <Link
                    href="/developer/"
                    className="inline-flex h-8 items-center gap-1.5 rounded-[var(--r)] border border-transparent px-2.5 text-[12.5px] font-medium text-[var(--accent-ink)] no-underline hover:bg-[var(--surface)]"
                  >
                    <Terminal className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                    <span>All 134 Dev Tools →</span>
                  </Link>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <HomeDropzone />
            </div>
          </section>

          {/* 3-Column Category Directory Grid */}
          <section aria-labelledby="home-categories-heading" className="mt-8">
            <div className="mb-4 flex items-center justify-between gap-4">
              <h2
                id="home-categories-heading"
                className="font-display text-[20px] font-bold tracking-[-0.02em] text-[var(--ink)]"
              >
                Toolbox categories
              </h2>
              <span className="font-mono text-[11.5px] text-[var(--ink-3)]">
                {CATEGORIES.length} categories · {TOOL_COUNT} tools
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {CATEGORIES.map((cat, idx) => {
                const isDeveloper = cat.id === "developer";
                return (
                  <Link
                    key={cat.id}
                    href={categoryHref(cat.id)}
                    prefetch={isDeveloper ? undefined : false}
                    data-cat={cat.id}
                    className="studio-card-interactive group flex flex-col justify-between gap-3 p-4 no-underline"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <ToolIcon icon={cat.icon} category={cat.id} size="md" />
                        <span className="font-mono text-[11px] font-medium text-[var(--ink-3)]">
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                      </div>
                      <span className="rounded-[var(--r-xs)] border border-[var(--edge-strong)] bg-[var(--paper)] px-2 py-0.5 font-mono text-[11px] font-medium tabular-nums text-[var(--ink-2)]">
                        {cat.count} tools
                      </span>
                    </div>
                    <div>
                      <h3 className="font-display text-[16px] font-bold tracking-[-0.02em] text-[var(--ink)] group-hover:text-[var(--accent-ink)]">
                        {cat.title}
                      </h3>
                      <p className="mt-1 line-clamp-2 text-[13px] leading-snug text-[var(--ink-3)]">
                        {cat.description}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>

          {/* Popular Tools + Career Workbench Asymmetric Split */}
          <section
            aria-labelledby="home-popular-heading"
            className="mt-10 grid grid-cols-1 items-start gap-6 lg:grid-cols-12"
          >
            <div className="lg:col-span-8">
              <div className="mb-4 flex items-center justify-between gap-4">
                <h2
                  id="home-popular-heading"
                  className="font-display text-[20px] font-bold tracking-[-0.02em] text-[var(--ink)]"
                >
                  Most used tools
                </h2>
                <Link
                  href="/recent/"
                  prefetch={false}
                  className="text-[12.5px] font-medium text-[var(--accent-ink)] no-underline hover:underline"
                >
                  View history →
                </Link>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {homePopularIds.map((id) => (
                  <ToolCard key={id} toolId={id} variant="compact" />
                ))}
              </div>
            </div>

            <div className="lg:col-span-4">
              <div className="mb-4 flex items-center justify-between gap-4">
                <h2 className="font-display text-[20px] font-bold tracking-[-0.02em] text-[var(--ink)]">
                  Career suite
                </h2>
                <span className="font-mono text-[11px] text-[var(--ink-3)]">Offline</span>
              </div>

              <Link
                href="/career/"
                prefetch={false}
                data-cat="career"
                className="studio-card-interactive flex flex-col justify-between gap-4 overflow-hidden no-underline"
              >
                <div aria-hidden="true" className="h-[2px] w-full bg-[var(--accent)]" />
                <div className="space-y-3 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--r)] border border-[var(--edge-strong)] bg-[var(--paper)] text-[var(--ink)]">
                      <Briefcase className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                    </span>
                    <span className="rounded-[var(--r-xs)] border border-[var(--edge-strong)] bg-[var(--paper)] px-2 py-0.5 font-mono text-[11px] font-medium text-[var(--ink-2)]">
                      3 modules
                    </span>
                  </div>
                  <div>
                    <h3 className="font-display text-[17px] font-bold tracking-[-0.02em] text-[var(--ink)]">
                      Career &amp; Resume Toolkit
                    </h3>
                    <p className="mt-1 text-[13px] leading-relaxed text-[var(--ink-2)]">
                      ATS keyword matcher, total compensation offer breakdown &amp; LinkedIn bio polisher running privately in your browser.
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-[var(--r)] border border-[var(--accent)] bg-[var(--accent)] px-3 py-1.5 text-[12.5px] font-semibold text-[var(--accent-fg)]">
                    <span>Open Toolkit</span>
                    <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                  </span>
                </div>
              </Link>
            </div>
          </section>

          {/* Local-First Architecture & Workflow Overview */}
          <section
            aria-labelledby="home-architecture-heading"
            className="mt-10 border-t border-[var(--edge)] pt-8"
          >
            <div className="grid gap-6 lg:grid-cols-12">
              <div className="space-y-3 lg:col-span-5">
                <h2
                  id="home-architecture-heading"
                  className="font-display text-[20px] font-bold tracking-[-0.02em] text-[var(--ink)]"
                >
                  Why run file &amp; developer tools locally?
                </h2>
                <p className="text-[14px] leading-relaxed text-[var(--ink-2)]">
                  Traditional online utilities upload your PDFs, screenshots, JSON payloads, or financial spreadsheets to remote servers before returning a download link. {siteConfig.name} reverses that model: every image edit, PDF merge, cryptographic hash, and data transform executes directly inside your browser tab using Web Workers, Canvas 2D, PDF.js, pdf-lib, and Web Crypto.
                </p>
                <p className="text-[14px] leading-relaxed text-[var(--ink-2)]">
                  There are no accounts, no file-size paywalls, and no server upload queues. Once cached by the built-in Service Worker, core hubs and visited tools keep working offline. Read the technical breakdown in our{" "}
                  <Link href="/privacy/" prefetch={false} className="font-medium text-[var(--accent-ink)] underline underline-offset-4">
                    Privacy Center
                  </Link>{" "}
                  or learn about the studio on{" "}
                  <Link href="/about/" prefetch={false} className="font-medium text-[var(--accent-ink)] underline underline-offset-4">
                    About
                  </Link>
                  .
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
                <div className="studio-card space-y-1.5 p-4">
                  <h3 className="font-display text-[15px] font-bold text-[var(--ink)]">
                    Documents &amp; Images
                  </h3>
                  <p className="text-[13px] leading-relaxed text-[var(--ink-2)]">
                    Merge, split, compress, sign, watermark, or redact PDFs alongside lossless image compression, resizing, cropping, format conversion (PNG, JPG, WebP, AVIF), and EXIF metadata scrubbing.
                  </p>
                </div>
                <div className="studio-card space-y-1.5 p-4">
                  <h3 className="font-display text-[15px] font-bold text-[var(--ink)]">
                    Data, Code &amp; Security
                  </h3>
                  <p className="text-[13px] leading-relaxed text-[var(--ink-2)]">
                    Validate and convert JSON, CSV, YAML, XML, and SQL, test regular expressions, inspect binary hex buffers, generate high-entropy passwords, and sign or decode JWT tokens offline.
                  </p>
                </div>
                <div className="studio-card space-y-1.5 p-4">
                  <h3 className="font-display text-[15px] font-bold text-[var(--ink)]">
                    Design, Media &amp; Business
                  </h3>
                  <p className="text-[13px] leading-relaxed text-[var(--ink-2)]">
                    Check WCAG color contrast, build CSS gradients and shadows, trim audio or video in browser streams, generate printable PDF invoices, and model loan or CAGR calculations privately.
                  </p>
                </div>
                <div className="studio-card space-y-1.5 p-4">
                  <h3 className="font-display text-[15px] font-bold text-[var(--ink)]">
                    Universal Drop Detection
                  </h3>
                  <p className="text-[13px] leading-relaxed text-[var(--ink-2)]">
                    Drop any supported file or paste a code snippet into the universal workbench above—magic-byte and syntax inspection instantly recommends matching local tools without sending a single byte.
                  </p>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
