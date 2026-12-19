"use client";

import { Bug, ExternalLink, Info, Lightbulb, Mail, MessageCircle } from "lucide-react";
import Link from "next/link";
import { DesktopBreadcrumbBar } from "@frontend/layout/AppShell";
import { CopyButton } from "@frontend/components/CopyButton";
import { siteConfig } from "@backend/config/site";

export function ContactClient() {
  const hasIssuesTracker = Boolean(siteConfig.issuesUrl);

  return (
    <div className="flex flex-col">
      <DesktopBreadcrumbBar backHref="/" backLabel="Home" eyebrow="Contact" />

      <div className="mx-auto w-full max-w-[1280px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <header className="mb-8 border-b border-[var(--edge)] pb-5">
          <h1 className="inline-flex items-center gap-2.5 font-display text-[28px] font-bold leading-tight tracking-[-0.025em] text-[var(--ink)] md:text-[32px]">
            <Mail className="h-6 w-6 text-[var(--accent-ink)]" strokeWidth={1.75} aria-hidden="true" />
            Contact
          </h1>
        </header>

        {/* Primary Action Cards */}
        <div className={hasIssuesTracker ? "grid gap-4 md:grid-cols-2" : "grid gap-4"}>
          <div className="studio-panel flex flex-col justify-between gap-4 p-5">
            <div>
              <p className="label">Direct Email</p>
              <p className="mt-2 font-mono text-[15px] font-medium break-words [overflow-wrap:anywhere] text-[var(--ink)]">
                {siteConfig.contactEmail}
              </p>
              <p className="mt-1.5 text-[13.5px] text-[var(--ink-3)]">
                Best for direct feedback, tool ideas, bug reports, or private questions.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              <a
                href={`mailto:${siteConfig.contactEmail}?subject=GetThisShitDone%20Feedback`}
                className="inline-flex h-9 items-center gap-2 rounded-[var(--r)] border border-[var(--accent)] bg-[var(--accent)] px-4 text-[13px] font-semibold text-[var(--accent-fg)] no-underline hover:bg-[var(--accent-hover)]"
              >
                <Mail className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                <span>Send Email</span>
              </a>
              <CopyButton value={siteConfig.contactEmail} label="Copy email" size="md" />
            </div>
          </div>

          {hasIssuesTracker ? (
            <div className="studio-panel flex flex-col justify-between gap-4 p-5">
              <div>
                <p className="label">Bug Tracker &amp; Feature Requests</p>
                <p className="mt-2 font-mono text-[13.5px] font-medium break-words [overflow-wrap:anywhere] text-[var(--ink)]">
                  {siteConfig.issuesUrl}
                </p>
                <p className="mt-1.5 text-[13.5px] text-[var(--ink-3)]">
                  Track open bugs, browser edge cases, and public roadmap requests.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 pt-2">
                <a
                  href={siteConfig.issuesUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-9 items-center gap-2 rounded-[var(--r)] border border-[var(--edge-strong)] bg-[var(--paper)] px-4 text-[13px] font-medium text-[var(--ink)] no-underline hover:border-[var(--accent)]"
                >
                  <ExternalLink className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                  <span>Open Issue Tracker</span>
                </a>
              </div>
            </div>
          ) : null}
        </div>

        {/* Three Editorial Guidance Cards */}
        <div className="mt-6 grid items-stretch gap-4 md:grid-cols-3">
          <section className="studio-card flex h-full flex-col gap-3 p-5">
            <div className="flex items-center gap-2.5">
              <Bug className="h-5 w-5 shrink-0 text-[var(--accent-ink)]" strokeWidth={1.75} aria-hidden="true" />
              <h2 className="font-display text-[17px] font-bold tracking-[-0.02em] text-[var(--ink)]">
                Report a bug
              </h2>
            </div>
            <p className="text-left text-[13.5px] leading-relaxed text-[var(--ink-2)]">
              Share the tool URL, what you clicked, expected output, and your browser/OS. Never attach private files; send a small non-sensitive sample instead.
            </p>
            {hasIssuesTracker ? (
              <a
                href={`${siteConfig.issuesUrl}/new`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-auto inline-flex items-center gap-1 pt-2 text-[13px] font-medium text-[var(--accent-ink)] no-underline hover:opacity-80"
              >
                <span>Open bug report →</span>
              </a>
            ) : (
              <a
                href={`mailto:${siteConfig.contactEmail}?subject=GetThisShitDone%20Bug%20Report`}
                className="mt-auto inline-flex items-center gap-1 pt-2 text-[13px] font-medium text-[var(--accent-ink)] no-underline hover:opacity-80"
              >
                <span>Email bug report →</span>
              </a>
            )}
          </section>

          <section className="studio-card flex h-full flex-col gap-3 p-5">
            <div className="flex items-center gap-2.5">
              <Lightbulb className="h-5 w-5 shrink-0 text-[var(--accent-ink)]" strokeWidth={1.75} aria-hidden="true" />
              <h2 className="font-display text-[17px] font-bold tracking-[-0.02em] text-[var(--ink)]">
                Request a tool
              </h2>
            </div>
            <p className="text-left text-[13.5px] leading-relaxed text-[var(--ink-2)]">
              Missing a formatter, inspector, file converter, or calculator? Describe the workflow and file format to see if it can run cleanly offline in browser APIs.
            </p>
            {hasIssuesTracker ? (
              <a
                href={siteConfig.issuesUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-auto inline-flex items-center gap-1 pt-2 text-[13px] font-medium text-[var(--accent-ink)] no-underline hover:opacity-80"
              >
                <span>Suggest a tool →</span>
              </a>
            ) : (
              <a
                href={`mailto:${siteConfig.contactEmail}?subject=GetThisShitDone%20Tool%20Request`}
                className="mt-auto inline-flex items-center gap-1 pt-2 text-[13px] font-medium text-[var(--accent-ink)] no-underline hover:opacity-80"
              >
                <span>Suggest via email →</span>
              </a>
            )}
          </section>

          <section className="studio-card flex h-full flex-col gap-3 p-5">
            <div className="flex items-center gap-2.5">
              <MessageCircle className="h-5 w-5 shrink-0 text-[var(--accent-ink)]" strokeWidth={1.75} aria-hidden="true" />
              <h2 className="font-display text-[17px] font-bold tracking-[-0.02em] text-[var(--ink)]">
                Say hi
              </h2>
            </div>
            <p className="text-left text-[13.5px] leading-relaxed text-[var(--ink-2)]">
              Feedback, UI suggestions, performance benchmarks, or workflows where GetThisShitDone saved you time are always welcome.
            </p>
            <a
              href={`mailto:${siteConfig.contactEmail}?subject=GetThisShitDone%20Feedback`}
              className="mt-auto inline-flex items-center gap-1 pt-2 text-[13px] font-medium text-[var(--accent-ink)] no-underline hover:opacity-80"
            >
              <span>Email me →</span>
            </a>
          </section>
        </div>

        {/* Bug Report Template */}
        <div className="studio-panel mt-6 flex flex-wrap items-center justify-between gap-4 p-5">
          <div>
            <p className="label">Quick bug report template</p>
            <p className="mt-1 font-mono text-[12.5px] text-[var(--ink)]">
              Tool route · Expected output · Browser &amp; OS
            </p>
          </div>
          <CopyButton
            value={() =>
              `Tool route: /tools/\nBrowser: ${
                typeof navigator !== "undefined" ? navigator.userAgent : "Desktop"
              }\nExpected output:\nActual output:\nSample input (non-sensitive): `
            }
            label="Copy template"
          />
        </div>

        <p className="mt-6 inline-flex items-center gap-2 text-[13px] text-[var(--ink-3)]">
          <Info className="h-4 w-4 shrink-0 text-[var(--ink-3)]" strokeWidth={1.75} aria-hidden="true" />
          <span>
            Read how your files stay strictly on device in the{" "}
            <Link
              href="/privacy/"
              prefetch={false}
              className="font-medium text-[var(--accent-ink)] no-underline hover:opacity-80"
            >
              Privacy Center
            </Link>
            .
          </span>
        </p>
      </div>
    </div>
  );
}
