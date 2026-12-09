import type { Metadata } from "next";
import { ArrowRight, Briefcase } from "lucide-react";
import Link from "next/link";
import { HomeDropzone } from "@/components/home/HomeDropzone";
import { DesktopBreadcrumbBar } from "@/components/shell/AppShell";
import { MobileCategoryStrip } from "@/components/shell/MobileCategoryStrip";
import { ToolCard } from "@/components/ui/ToolCard";
import { ToolIcon } from "@/components/ui/ToolIcon";
import { siteConfig } from "@/config/site";
import { getTool, TOOL_COUNT } from "@/lib/registry";
import { CATEGORIES, categoryHref } from "@/lib/registry/categories";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: `${siteConfig.name} — ${siteConfig.tagline}`,
  description: siteConfig.description,
  path: "/",
});

export default function HomePage() {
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

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        name: siteConfig.name,
        url: `${siteConfig.baseUrl}/`,
        description: siteConfig.description,
      },
      {
        "@type": "Organization",
        name: siteConfig.name,
        url: `${siteConfig.baseUrl}/`,
        logo: `${siteConfig.baseUrl}/icon-512.png`,
        email: siteConfig.contactEmail,
        sameAs: [siteConfig.issuesUrl.replace(/\/issues\/?$/, "")],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div data-cat="developer" className="flex flex-col">
      <DesktopBreadcrumbBar eyebrow={`Home · ${TOOL_COUNT} Tools`} />

      <div className="mx-auto w-full max-w-[1180px] px-4 py-6 md:px-10 md:py-10">
        <MobileCategoryStrip />

        <section className="mb-7">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="local-note">Runs in your browser · {TOOL_COUNT} tools</span>
            <span className="rounded-full border border-[var(--edge)] bg-[var(--surface)] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[var(--ink-2)]">
              Zero uploads
            </span>
          </div>
          <h1 className="mt-3 text-[36px] font-extrabold leading-[0.98] tracking-[-0.04em] text-[var(--ink)] sm:text-[44px] md:text-[56px]">
            Local tools for files, data &amp;{" "}
            <span data-cat="text" className="mark">
              code
            </span>
          </h1>
          <p className="mt-3 max-w-2xl text-[16px] font-medium leading-snug text-[var(--ink-2)] md:text-[18px]">
            Drop a file or paste anything below to jump straight into a matching tool, or browse the directory. Everything runs privately inside this browser.
          </p>
        </section>

        <HomeDropzone />

        {/* Categories Directory */}
        <section aria-labelledby="home-categories-heading">
          <div className="mb-4 flex items-center gap-4">
            <h2
              id="home-categories-heading"
              className="text-[24px] font-extrabold leading-none tracking-[-0.03em] text-[var(--ink)]"
            >
              Toolbox categories
            </h2>
            <span aria-hidden="true" className="h-px flex-1 bg-[var(--edge)]" />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {CATEGORIES.map((cat) => {
              const isDeveloper = cat.id === "developer";
              return (
                <Link
                  key={cat.id}
                  href={categoryHref(cat.id)}
                  prefetch={isDeveloper ? undefined : false}
                  data-cat={cat.id}
                  className="card press group flex flex-col justify-between gap-3 p-4 no-underline"
                >
                  <div className="flex items-start justify-between gap-2">
                    <ToolIcon
                      icon={cat.icon}
                      category={cat.id}
                      size="md"
                      className="transition-transform duration-[var(--dur-fast)] ease-[var(--ease)] group-hover:-rotate-6"
                    />
                    <span className="rounded-[3px] border border-[var(--edge)] bg-[var(--surface-2)] px-1.5 py-0.5 font-mono text-[11px] font-bold text-[var(--ink-2)]">
                      {cat.count} tools
                    </span>
                  </div>
                  <div>
                    <h3 className="text-[16px] font-bold tracking-[-0.02em] text-[var(--ink)]">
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

        {/* Popular Tools Strip */}
        <section aria-labelledby="home-popular-heading" className="mt-12">
          <div className="mb-4 flex items-center gap-4">
            <h2
              id="home-popular-heading"
              className="text-[24px] font-extrabold leading-none tracking-[-0.03em] text-[var(--ink)]"
            >
              Most used tools
            </h2>
            <span aria-hidden="true" className="h-px flex-1 bg-[var(--edge)]" />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {homePopularIds.map((id) => (
              <ToolCard key={id} toolId={id} variant="compact" />
            ))}
          </div>
        </section>

        {/* Local Career Toolkit Spotlight */}
        <section className="mt-10">
          <Link
            href="/career/"
            prefetch={false}
            data-cat="career"
            className="card press flex flex-wrap items-center justify-between gap-4 p-5 no-underline"
            style={{ backgroundColor: "color-mix(in srgb, var(--sky) 18%, var(--surface))" }}
          >
            <div className="flex items-center gap-3.5">
              <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--r-sm)] border border-[var(--edge)] bg-[var(--sky)] text-[var(--on-cat)] shadow-[var(--sh-sm)]">
                <Briefcase className="h-5 w-5" strokeWidth={2.25} aria-hidden="true" />
              </span>
              <div>
                <h3 className="text-[16px] font-extrabold tracking-[-0.02em] text-[var(--ink)]">
                  Career &amp; Resume Toolkit
                </h3>
                <p className="text-[13px] text-[var(--ink-2)]">
                  ATS keyword matcher, total compensation breakdown &amp; LinkedIn bio polisher — 100% offline.
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-[var(--r-sm)] border border-[var(--edge)] bg-[var(--surface)] px-3 py-1.5 text-[12.5px] font-bold text-[var(--ink)]">
              <span>Open Toolkit</span>
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />
            </span>
          </Link>
        </section>

        <footer className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--edge)] pt-6 text-[12.5px] text-[var(--ink-3)]">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-extrabold tracking-[-0.02em] text-[var(--ink)]">
              {siteConfig.name}
            </span>
            <span>·</span>
            <span>{siteConfig.copyright}</span>
          </div>
          <div className="flex flex-wrap items-center gap-4 font-semibold">
            <Link href="/privacy/" prefetch={false} className="text-[var(--ink-2)] no-underline hover:text-[var(--ink)]">
              Privacy Center
            </Link>
            <Link href="/contact/" prefetch={false} className="text-[var(--ink-2)] no-underline hover:text-[var(--ink)]">
              Contact
            </Link>
            <Link href="/settings/" prefetch={false} className="text-[var(--ink-2)] no-underline hover:text-[var(--ink)]">
              Settings
            </Link>
          </div>
        </footer>
      </div>
    </div>
    </>
  );
}
