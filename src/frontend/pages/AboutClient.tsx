"use client";

import { Cpu, Globe, Lock, Mail, ShieldCheck, Wrench } from "lucide-react";
import Link from "next/link";
import { DesktopBreadcrumbBar } from "@frontend/layout/AppShell";
import { siteConfig } from "@backend/config/site";
import { TOOL_COUNT } from "@backend/catalog";
import { CATEGORIES } from "@backend/catalog/categories";

export function AboutClient() {
  return (
    <div className="flex flex-col">
      <DesktopBreadcrumbBar backHref="/" backLabel="Home" eyebrow="About" />

      <article className="mx-auto w-full max-w-[1180px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <header className="studio-panel mb-8 border-l-2 border-l-[var(--accent)] p-5 md:p-6">
          <div className="flex flex-wrap items-center gap-2 text-[12px] font-medium text-[var(--ink-3)]">
            <Wrench className="h-4 w-4 text-[var(--accent-ink)]" strokeWidth={1.75} aria-hidden="true" />
            <span className="font-mono uppercase tracking-wider">About {siteConfig.name}</span>
          </div>
          <h1 className="mt-2 font-display text-[28px] font-bold leading-tight tracking-[-0.025em] text-[var(--ink)] md:text-[34px]">
            Fast browser utilities with zero file uploads.
          </h1>
          <p className="mt-2 max-w-2xl text-[14.5px] leading-relaxed text-[var(--ink-2)]">
            {siteConfig.name} is a local-first web utility studio providing {TOOL_COUNT} browser tools across {CATEGORIES.length} categories plus a private Career &amp; Resume Toolkit—engineered so everyday document, image, data, and developer workflows run directly on your own device.
          </p>
        </header>

        <section className="grid gap-4 border-t border-[var(--edge)] py-6 md:grid-cols-[220px_minmax(0,1fr)] md:gap-8">
          <h2 className="font-display text-[16px] font-bold uppercase tracking-[0.02em] text-[var(--ink)]">
            Why we built it
          </h2>
          <div className="space-y-3 text-[14.5px] leading-relaxed text-[var(--ink-2)]">
            <p>
              Most online converters, PDF editors, and developer utilities force you to upload confidential invoices, API tokens, resumes, or personal photos to remote servers—often behind aggressive popups, file-size paywalls, or opaque retention policies.
            </p>
            <p>
              {siteConfig.name} replaces server round-trips with modern browser APIs. Whether you are redacting a sensitive PDF, formatting production JSON, decoding a JWT, or calculating compound returns, computation happens inside your own tab memory.
            </p>
          </div>
        </section>

        <section className="grid gap-4 border-t border-[var(--edge)] py-6 md:grid-cols-[220px_minmax(0,1fr)] md:gap-8">
          <h2 className="font-display text-[16px] font-bold uppercase tracking-[0.02em] text-[var(--ink)]">
            How local execution works
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="studio-card space-y-1.5 p-4">
              <div className="flex items-center gap-2 font-display text-[14px] font-bold text-[var(--ink)]">
                <Cpu className="h-4 w-4 text-[var(--accent-ink)]" strokeWidth={1.75} aria-hidden="true" />
                <span>In-browser processing</span>
              </div>
              <p className="text-[13px] leading-relaxed text-[var(--ink-2)]">
                Files are read into memory via <code className="font-mono text-[12px]">ArrayBuffer</code> and <code className="font-mono text-[12px]">Blob</code> objects and processed with TypeScript, Web Workers, Canvas 2D, Web Audio, PDF.js, and pdf-lib.
              </p>
            </div>
            <div className="studio-card space-y-1.5 p-4">
              <div className="flex items-center gap-2 font-display text-[14px] font-bold text-[var(--ink)]">
                <Lock className="h-4 w-4 text-[var(--accent-ink)]" strokeWidth={1.75} aria-hidden="true" />
                <span>Web Crypto &amp; zero accounts</span>
              </div>
              <p className="text-[13px] leading-relaxed text-[var(--ink-2)]">
                Passwords, SHA hashes, AES-GCM encryption, and TOTP verification use standard browser cryptography. No account registration or cloud workspace sync is ever required.
              </p>
            </div>
            <div className="studio-card space-y-1.5 p-4">
              <div className="flex items-center gap-2 font-display text-[14px] font-bold text-[var(--ink)]">
                <Globe className="h-4 w-4 text-[var(--accent-ink)]" strokeWidth={1.75} aria-hidden="true" />
                <span>Offline PWA support</span>
              </div>
              <p className="text-[13px] leading-relaxed text-[var(--ink-2)]">
                A dedicated Service Worker precaches category hubs, core pages, and PDF worker assets so visited tools continue operating cleanly even when your connection drops.
              </p>
            </div>
            <div className="studio-card space-y-1.5 p-4">
              <div className="flex items-center gap-2 font-display text-[14px] font-bold text-[var(--ink)]">
                <ShieldCheck className="h-4 w-4 text-[var(--accent-ink)]" strokeWidth={1.75} aria-hidden="true" />
                <span>Verified zero-upload guarantee</span>
              </div>
              <p className="text-[13px] leading-relaxed text-[var(--ink-2)]">
                Automated ESLint network restrictions and Playwright E2E checks verify that tool engines make zero outbound file uploads. The sole explicit exception is the interactive HTTP Client tool when you click Send.
              </p>
            </div>
          </div>
        </section>

        <section className="grid gap-4 border-t border-[var(--edge)] py-6 md:grid-cols-[220px_minmax(0,1fr)] md:gap-8">
          <h2 className="font-display text-[16px] font-bold uppercase tracking-[0.02em] text-[var(--ink)]">
            How tools stay free
          </h2>
          <div className="space-y-3 text-[14.5px] leading-relaxed text-[var(--ink-2)]">
            <p>
              Every utility on {siteConfig.name} is free to use without daily file caps, watermarks, or sign-up gates. Infrastructure and ongoing maintenance are supported by display advertisements served through Google AdSense.
            </p>
            <p>
              Advertising scripts never inspect, read, or receive your local file contents or pasted tool inputs. Review full cookie and consent controls in the{" "}
              <Link href="/privacy/" prefetch={false} className="font-medium text-[var(--accent-ink)] underline underline-offset-4">
                Privacy Center
              </Link>{" "}
              and usage boundaries in our{" "}
              <Link href="/terms/" prefetch={false} className="font-medium text-[var(--accent-ink)] underline underline-offset-4">
                Terms of Use
              </Link>
              .
            </p>
          </div>
        </section>

        <section className="grid gap-4 border-t border-[var(--edge)] py-6 md:grid-cols-[220px_minmax(0,1fr)] md:gap-8">
          <h2 className="font-display text-[16px] font-bold uppercase tracking-[0.02em] text-[var(--ink)]">
            Contact &amp; feedback
          </h2>
          <div className="space-y-3 text-[14.5px] leading-relaxed text-[var(--ink-2)]">
            <p>
              Spotted a browser edge case, conversion quirk, or missing utility? Reach us directly or use our guided bug report template on the{" "}
              <Link href="/contact/" prefetch={false} className="font-medium text-[var(--accent-ink)] underline underline-offset-4">
                Contact page
              </Link>
              .
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href={`mailto:${siteConfig.contactEmail}?subject=GetThisShitDone%20Inquiry`}
                className="inline-flex h-9 items-center gap-2 rounded-[var(--r)] border border-[var(--edge-strong)] bg-[var(--surface)] px-3.5 text-[13px] font-medium text-[var(--ink)] no-underline hover:border-[var(--accent)]"
              >
                <Mail className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                <span>{siteConfig.contactEmail}</span>
              </a>
            </div>
          </div>
        </section>
      </article>
    </div>
  );
}
