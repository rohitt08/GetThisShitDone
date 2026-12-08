import type { Metadata } from "next";
import { ShieldCheck } from "lucide-react";
import { DesktopBreadcrumbBar } from "@/components/shell/AppShell";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: `Privacy Center — ${siteConfig.name}`,
  description:
    "How UnitKit processes files, text and keys locally in your browser with zero uploads.",
  alternates: {
    canonical: `${siteConfig.baseUrl}/privacy/`,
  },
  openGraph: {
    type: "website",
    siteName: siteConfig.name,
    title: `Privacy Center — ${siteConfig.name}`,
    description:
      "How UnitKit processes files, text and keys locally in your browser with zero uploads.",
    url: `${siteConfig.baseUrl}/privacy/`,
    images: ["/og.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: `Privacy Center — ${siteConfig.name}`,
    description:
      "How UnitKit processes files, text and keys locally in your browser with zero uploads.",
    images: ["/og.png"],
  },
};

export default function PrivacyPage() {
  return (
    <div className="flex flex-col">
      <DesktopBreadcrumbBar backHref="/" backLabel="Home" eyebrow="Privacy Center" />

      <div className="mx-auto w-full max-w-4xl space-y-6 px-4 py-6 md:px-10 md:py-10">
        <div className="card p-6 md:p-8">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--r-sm)] border border-[var(--edge)] bg-[var(--mint)] text-[var(--on-cat)]">
              <ShieldCheck className="h-5 w-5" strokeWidth={2.25} aria-hidden="true" />
            </span>
            <div>
              <h1 className="text-[28px] font-extrabold tracking-[-0.03em] text-[var(--ink)]">
                Privacy &amp; Local-First Architecture
              </h1>
              <p className="text-[13.5px] text-[var(--ink-3)]">
                Everything runs in this browser. Nothing is uploaded.
              </p>
            </div>
          </div>

          <div className="mt-6 space-y-5 text-[14px] leading-relaxed text-[var(--ink-2)]">
            <section>
              <h2 className="text-[16px] font-bold text-[var(--ink)]">
                1. Zero Server Uploads
              </h2>
              <p className="mt-1">
                All {siteConfig.name} tool computations run exclusively inside your browser using TypeScript modules, Web Workers, Canvas 2D, and Web Crypto APIs. There are no backend file-processing endpoints or third-party analytics scripts.
              </p>
            </section>

            <section>
              <h2 className="text-[16px] font-bold text-[var(--ink)]">
                2. Local Browser Storage
              </h2>
              <p className="mt-1">
                Favorites, recent tools, preferences, and optional small file metadata live strictly inside your browser&apos;s IndexedDB (<code className="font-mono text-[12.5px]">everything-local</code>) and theme choice in <code className="font-mono text-[12.5px]">localStorage[&quot;everything-theme&quot;]</code>. File copy saving is disabled by default and capped at 25 MB.
              </p>
            </section>

            <section>
              <h2 className="text-[16px] font-bold text-[var(--ink)]">
                3. Explicit HTTP Client Exception
              </h2>
              <p className="mt-1">
                The <code className="font-mono text-[12.5px]">HTTP Client</code> tool sends network requests only when you explicitly click Send. Requests go directly from your browser to the target URL without cookies or proxy servers (subject to target CORS headers).
              </p>
            </section>

            <p className="border-t border-[var(--line-soft)] pt-4 text-[12px] font-medium text-[var(--ink-3)]">
              {siteConfig.copyright}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
