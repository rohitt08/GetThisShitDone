"use client";

import { Bug, ExternalLink, Lightbulb, Mail, MessageCircle } from "lucide-react";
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
          <h1 className="font-display text-[28px] font-bold leading-tight tracking-[-0.025em] text-[var(--ink)] md:text-[32px]">
            Contact
          </h1>
          <p className="mt-1.5 max-w-2xl text-[14.5px] leading-relaxed text-[var(--ink-2)]">
            {siteConfig.name} runs completely locally in your browser without telemetry. Report bugs, suggest new tools, or send feedback by email
            {hasIssuesTracker ? " or GitHub Issues" : ""}.
          </p>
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
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          <section className="studio-card flex flex-col gap-3 p-5">
            <Bug className="h-5 w-5 text-[var(--accent-ink)]" strokeWidth={1.75} aria-hidden="true" />
            <h2 className="font-display text-[17px] font-bold tracking-[-0.02em] text-[var(--ink)]">
              Report a bug
            </h2>
            <p className="text-[13.5px] leading-relaxed text-[var(--ink-2)]">
              Share the tool slug, what you clicked, expected output, and browser/OS. Never attach private files—send a small non-sensitive sample instead.
            </p>
            {hasIssuesTracker ? (
              <a
                href={`${siteConfig.issuesUrl}/new`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-auto inline-flex items-center gap-1 pt-2 text-[13px] font-medium text-[var(--accent-ink)] hover:underline"
              >
                <span>Open bug report →</span>
              </a>
            ) : (
              <a
                href={`mailto:${siteConfig.contactEmail}?subject=GetThisShitDone%20Bug%20Report`}
                className="mt-auto inline-flex items-center gap-1 pt-2 text-[13px] font-medium text-[var(--accent-ink)] hover:underline"
              >
                <span>Email bug report →</span>
              </a>
            )}
          </section>

          <section className="studio-card flex flex-col gap-3 p-5">
            <Lightbulb className="h-5 w-5 text-[var(--accent-ink)]" strokeWidth={1.75} aria-hidden="true" />
            <h2 className="font-display text-[17px] font-bold tracking-[-0.02em] text-[var(--ink)]">
              Request a tool
            </h2>
            <p className="text-[13.5px] leading-relaxed text-[var(--ink-2)]">
              Missing a formatter, inspector, file converter, or calculator? Describe the workflow and file format to see if it can run cleanly offline in browser APIs.
            </p>
            {hasIssuesTracker ? (
              <a
                href={siteConfig.issuesUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-auto inline-flex items-center gap-1 pt-2 text-[13px] font-medium text-[var(--accent-ink)] hover:underline"
              >
                <span>Suggest a tool →</span>
              </a>
            ) : (
              <a
                href={`mailto:${siteConfig.contactEmail}?subject=GetThisShitDone%20Tool%20Request`}
                className="mt-auto inline-flex items-center gap-1 pt-2 text-[13px] font-medium text-[var(--accent-ink)] hover:underline"
              >
                <span>Suggest via email →</span>
              </a>
            )}
          </section>

          <section className="studio-card flex flex-col gap-3 p-5">
            <MessageCircle className="h-5 w-5 text-[var(--accent-ink)]" strokeWidth={1.75} aria-hidden="true" />
            <h2 className="font-display text-[17px] font-bold tracking-[-0.02em] text-[var(--ink)]">
              Say hi
            </h2>
            <p className="text-[13.5px] leading-relaxed text-[var(--ink-2)]">
              Feedback, UI suggestions, performance benchmarks, or workflows where GetThisShitDone saved you time are always welcome.
            </p>
            <a
              href={`mailto:${siteConfig.contactEmail}?subject=GetThisShitDone%20Feedback`}
              className="mt-auto inline-flex items-center gap-1 pt-2 text-[13px] font-medium text-[var(--accent-ink)] hover:underline"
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

        <section aria-labelledby="contact-faq-heading" className="mt-8 border-t border-[var(--edge)] pt-6">
          <h2
            id="contact-faq-heading"
            className="font-display text-[18px] font-bold tracking-[-0.02em] text-[var(--ink)]"
          >
            Support &amp; privacy questions
          </h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div className="studio-card space-y-1.5 p-4">
              <h3 className="font-display text-[14.5px] font-bold text-[var(--ink)]">
                Do I need to attach my private files when reporting a bug?
              </h3>
              <p className="text-[13px] leading-relaxed text-[var(--ink-2)]">
                No—never send sensitive documents, keys, or personal data. Use the copyable bug report template above with a small synthetic sample or describe the file type and browser version so we can reproduce the behavior safely.
              </p>
            </div>
            <div className="studio-card space-y-1.5 p-4">
              <h3 className="font-display text-[14.5px] font-bold text-[var(--ink)]">
                What kinds of tools can be added?
              </h3>
              <p className="text-[13px] leading-relaxed text-[var(--ink-2)]">
                Any deterministic workflow that can run cleanly in modern browser APIs—such as Canvas 2D, Web Audio, Web Crypto, PDF.js, pdf-lib, or pure TypeScript—is a great fit for offline execution without server dependencies.
              </p>
            </div>
          </div>
        </section>

        <p className="mt-6 text-[13px] text-[var(--ink-3)]">
          Read how your files stay strictly on device in the{" "}
          <Link
            href="/privacy/"
            prefetch={false}
            className="font-medium text-[var(--accent-ink)] underline underline-offset-4"
          >
            Privacy Center
          </Link>
          , learn more on our{" "}
          <Link
            href="/about/"
            prefetch={false}
            className="font-medium text-[var(--accent-ink)] underline underline-offset-4"
          >
            About page
          </Link>
          , or review our{" "}
          <Link
            href="/terms/"
            prefetch={false}
            className="font-medium text-[var(--accent-ink)] underline underline-offset-4"
          >
            Terms of Use
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
