import type { Metadata } from "next";
import { WifiOff } from "lucide-react";
import Link from "next/link";
import { DesktopBreadcrumbBar } from "@/components/shell/AppShell";
import { siteConfig } from "@/config/site";
import { buildPageMetadata } from "@/lib/seo/metadata";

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

      <div className="mx-auto w-full max-w-2xl px-4 py-12 md:px-10">
        <div className="card stripes space-y-4 p-6 md:p-8">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--r-sm)] border border-[var(--edge)] bg-[var(--orange)] text-[var(--on-cat)]">
              <WifiOff className="h-5 w-5" strokeWidth={2.25} aria-hidden="true" />
            </span>
            <div>
              <h1 className="text-[24px] font-extrabold tracking-[-0.03em] text-[var(--ink)]">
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
            className="tactile-primary inline-flex h-9 items-center rounded-[var(--r-sm)] px-4 text-[13px] font-semibold no-underline"
          >
            Go to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
