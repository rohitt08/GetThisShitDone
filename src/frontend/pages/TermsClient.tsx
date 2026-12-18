"use client";

import { FileText, Mail } from "lucide-react";
import Link from "next/link";
import { DesktopBreadcrumbBar } from "@frontend/layout/AppShell";
import { siteConfig } from "@backend/config/site";

export function TermsClient() {
  return (
    <div className="flex flex-col">
      <DesktopBreadcrumbBar backHref="/" backLabel="Home" eyebrow="Terms of Use" />

      <article className="mx-auto w-full max-w-[1180px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <header className="studio-panel mb-8 border-l-2 border-l-[var(--accent)] p-5 md:p-6">
          <div className="flex flex-wrap items-center gap-2 text-[12px] font-medium text-[var(--ink-3)]">
            <FileText className="h-4 w-4 text-[var(--accent-ink)]" strokeWidth={1.75} aria-hidden="true" />
            <span className="font-mono uppercase tracking-wider">Terms &amp; Disclaimers</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono">Last updated: December 18, 2026</span>
          </div>
          <h1 className="mt-2 font-display text-[28px] font-bold leading-tight tracking-[-0.025em] text-[var(--ink)] md:text-[34px]">
            Terms of Use
          </h1>
          <p className="mt-2 max-w-2xl text-[14.5px] leading-relaxed text-[var(--ink-2)]">
            By accessing or using {siteConfig.name} ({siteConfig.domain}), you agree to the terms below governing our free browser-based utilities, documentation, and site services.
          </p>
        </header>

        <section className="grid gap-4 border-t border-[var(--edge)] py-6 md:grid-cols-[220px_minmax(0,1fr)] md:gap-8">
          <h2 className="font-display text-[16px] font-bold uppercase tracking-[0.02em] text-[var(--ink)]">
            1. Local Processing &amp; Your Data
          </h2>
          <div className="space-y-3 text-[14.5px] leading-relaxed text-[var(--ink-2)]">
            <p>
              Tools on {siteConfig.name} execute locally inside your web browser. You retain full ownership and responsibility for all files, text, code, and inputs you load into any tool, as well as any resulting downloads or outputs.
            </p>
            <p>
              Because standard utilities do not upload or back up your files to our servers, you are solely responsible for keeping backups of original files and clearing local browser storage via{" "}
              <Link href="/settings/" prefetch={false} className="font-medium text-[var(--accent-ink)] underline underline-offset-4">
                Settings
              </Link>{" "}
              or the{" "}
              <Link href="/privacy/" prefetch={false} className="font-medium text-[var(--accent-ink)] underline underline-offset-4">
                Privacy Center
              </Link>{" "}
              when using shared devices.
            </p>
          </div>
        </section>

        <section className="grid gap-4 border-t border-[var(--edge)] py-6 md:grid-cols-[220px_minmax(0,1fr)] md:gap-8">
          <h2 className="font-display text-[16px] font-bold uppercase tracking-[0.02em] text-[var(--ink)]">
            2. &ldquo;As-Is&rdquo; Tool Disclaimer
          </h2>
          <div className="space-y-3 text-[14.5px] leading-relaxed text-[var(--ink-2)]">
            <p>
              All utilities, calculators, converters, document generators, and reference tables are provided on an &ldquo;as-is&rdquo; and &ldquo;as-available&rdquo; basis without warranties of any kind, express or implied, including fitness for a particular purpose or non-infringement.
            </p>
            <p>
              Financial, tax, loan, mortgage, CAGR, or compensation outputs are informational estimates and do not constitute licensed financial, accounting, or legal advice. Always verify critical PDF redactions, cryptographic keys, invoices, and code outputs before relying on them in production or legal workflows.
            </p>
          </div>
        </section>

        <section className="grid gap-4 border-t border-[var(--edge)] py-6 md:grid-cols-[220px_minmax(0,1fr)] md:gap-8">
          <h2 className="font-display text-[16px] font-bold uppercase tracking-[0.02em] text-[var(--ink)]">
            3. Acceptable Use
          </h2>
          <div className="space-y-3 text-[14.5px] leading-relaxed text-[var(--ink-2)]">
            <p>
              You agree to use {siteConfig.name} only for lawful purposes. You must not attempt to disrupt hosting infrastructure, bypass security headers, probe unauthorized endpoints, or use the browser-based HTTP Client tool to attack, spam, or overload third-party systems without authorization.
            </p>
          </div>
        </section>

        <section className="grid gap-4 border-t border-[var(--edge)] py-6 md:grid-cols-[220px_minmax(0,1fr)] md:gap-8">
          <h2 className="font-display text-[16px] font-bold uppercase tracking-[0.02em] text-[var(--ink)]">
            4. Advertising &amp; External Links
          </h2>
          <div className="space-y-3 text-[14.5px] leading-relaxed text-[var(--ink-2)]">
            <p>
              {siteConfig.name} displays third-party advertisements (including Google AdSense) to keep utilities free without subscriptions. Third-party ad networks and external links operate under their own privacy policies and terms, for which we are not responsible.
            </p>
          </div>
        </section>

        <section className="grid gap-4 border-t border-[var(--edge)] py-6 md:grid-cols-[220px_minmax(0,1fr)] md:gap-8">
          <h2 className="font-display text-[16px] font-bold uppercase tracking-[0.02em] text-[var(--ink)]">
            5. Intellectual Property &amp; Changes
          </h2>
          <div className="space-y-3 text-[14.5px] leading-relaxed text-[var(--ink-2)]">
            <p>
              The {siteConfig.name} name, interface design, branding, and custom documentation remain the property of {siteConfig.name}. We may update tools, add or retire utilities, or revise these Terms of Use from time to time by updating the effective date on this page.
            </p>
          </div>
        </section>

        <section className="grid gap-4 border-t border-[var(--edge)] py-6 md:grid-cols-[220px_minmax(0,1fr)] md:gap-8">
          <h2 className="font-display text-[16px] font-bold uppercase tracking-[0.02em] text-[var(--ink)]">
            6. Limitation of Liability &amp; Contact
          </h2>
          <div className="space-y-3 text-[14.5px] leading-relaxed text-[var(--ink-2)]">
            <p>
              To the maximum extent permitted by applicable law, {siteConfig.name} and its contributors shall not be liable for any indirect, incidental, or consequential damages, data loss, or business interruption resulting from use of the site or browser outputs.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href={`mailto:${siteConfig.contactEmail}?subject=GetThisShitDone%20Terms`}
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
