import type { Metadata } from "next";
import { ArrowRight, Briefcase, Flame, History, LayoutGrid } from "lucide-react";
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
  "pdf-merge",
  "image-compress",
  "json-studio",
  "photo-editor",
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
              <h1 className="font-display text-[32px] font-bold leading-[1.1] tracking-[-0.03em] text-[var(--ink)] sm:text-[38px]">
                Local tools for files, data &amp; code
              </h1>

              <p className="max-w-xl text-[15px] leading-relaxed text-[var(--ink-2)]">
                Fast browser utilities that run on your device. Open a tool below or drop a file to start.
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
                className="inline-flex items-center gap-2 font-display text-[20px] font-bold tracking-[-0.02em] text-[var(--ink)]"
              >
                <LayoutGrid className="h-5 w-5 text-[var(--accent-ink)]" strokeWidth={1.75} aria-hidden="true" />
                Categories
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
                    className="studio-card-interactive group flex flex-col justify-start gap-3 p-4 no-underline"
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
                      <p className="mt-1 line-clamp-2 text-left text-[13px] leading-snug text-[var(--ink-3)]">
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
                  className="inline-flex items-center gap-2 font-display text-[20px] font-bold tracking-[-0.02em] text-[var(--ink)]"
                >
                  <Flame className="h-5 w-5 text-[var(--accent-ink)]" strokeWidth={1.75} aria-hidden="true" />
                  Most used tools
                </h2>
                <Link
                  href="/recent/"
                  prefetch={false}
                  className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[var(--accent-ink)] no-underline hover:opacity-80"
                >
                  <History className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                  View history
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
                <h2 className="inline-flex items-center gap-2 font-display text-[20px] font-bold tracking-[-0.02em] text-[var(--ink)]">
                  <Briefcase className="h-5 w-5 text-[var(--accent-ink)]" strokeWidth={1.75} aria-hidden="true" />
                  Career suite
                </h2>
                <span className="font-mono text-[11px] text-[var(--ink-3)]">Offline</span>
              </div>

              <Link
                href="/career/"
                prefetch={false}
                data-cat="career"
                className="studio-card-interactive border-transparent hover:border-[var(--edge-strong)] flex flex-col justify-between gap-4 overflow-hidden no-underline"
              >
                <div className="space-y-3 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--r)] border border-green-500/25 bg-green-500/10 text-green-600 dark:text-green-400">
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
        </div>
      </div>
    </>
  );
}
