import type { Metadata } from "next";
import { WifiOff } from "lucide-react";
import Link from "next/link";
import { DesktopBreadcrumbBar } from "@frontend/layout/AppShell";
import { siteConfig } from "@backend/config/site";
import { buildPageMetadata } from "@backend/seo/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: `Offline — ${siteConfig.name}`,
  description: "This route has not been cached for offline use yet.",
  path: "/offline/",
  noIndex: true,
  noFollow: true,
});

export default function OfflinePage() {
  return (
    <div className="flex flex-col">
      <DesktopBreadcrumbBar backHref="/" backLabel="Home" eyebrow="Offline" />

      <div className="mx-auto w-full max-w-2xl px-4 py-12 sm:px-6">
        <div className="studio-panel space-y-4 p-6 md:p-8">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--r)] border border-[var(--edge-strong)] bg-[var(--paper)] text-[var(--accent-ink)]">
              <WifiOff className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
            </span>
            <div>
              <h1 className="font-display text-[22px] font-bold tracking-[-0.02em] text-[var(--ink)]">
                You are offline
              </h1>
              <p className="text-[13.5px] text-[var(--ink-3)]">
                This tool page has not been cached on your device yet.
              </p>
            </div>
          </div>
          <p className="text-[14px] leading-relaxed text-[var(--ink-2)]">
            Previously visited tools and all category directories remain available offline. Return Home or open any cached category to continue working locally.
          </p>
          <Link
            href="/"
            className="inline-flex h-9 items-center rounded-[var(--r)] border border-[var(--accent)] bg-[var(--accent)] px-4 text-[13px] font-semibold text-[var(--accent-fg)] no-underline hover:bg-[var(--accent-hover)]"
          >
            Go to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
