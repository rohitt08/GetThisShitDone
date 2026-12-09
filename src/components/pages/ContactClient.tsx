"use client";

import { Bug, ExternalLink, Lightbulb, Mail, MessageCircle } from "lucide-react";
import Link from "next/link";
import { DesktopBreadcrumbBar } from "@/components/shell/AppShell";
import { CopyButton } from "@/components/ui/CopyButton";
import { siteConfig } from "@/config/site";

export function ContactClient() {
  return (
    <div className="flex flex-col">
      <DesktopBreadcrumbBar backHref="/" backLabel="Home" eyebrow="Contact" />

      <div className="mx-auto w-full max-w-[1180px] px-4 pt-8 pb-24 md:px-10 md:pt-12">
        <header className="mb-10 border-b border-[var(--edge)] pb-6">
          <h1 className="text-[52px] font-extrabold leading-[0.86] tracking-[-0.05em] text-[var(--ink)] md:text-[80px]">
            Contact
          </h1>
          <p className="mt-4 max-w-2xl text-[16px] font-medium leading-snug text-[var(--ink-2)] md:text-[17px]">
            {siteConfig.name} runs completely locally in your browser without telemetry. Report bugs, suggest new tools, or send feedback by email or GitHub Issues.
          </p>
        </header>

        {/* Primary Action Cards */}
        <div className="grid gap-4 md:grid-cols-2">
          <div className="card flex flex-col justify-between gap-4 p-6">
            <div>
              <p className="label">Direct Email</p>
              <p className="mt-2 font-mono text-[15px] font-bold break-words [overflow-wrap:anywhere] text-[var(--ink)] md:text-[17px]">
                {siteConfig.contactEmail}
              </p>
              <p className="mt-1.5 text-[13.5px] text-[var(--ink-3)]">
                Best for direct feedback, tool ideas, or private questions.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              <a
                href={`mailto:${siteConfig.contactEmail}?subject=UniKit%20Feedback`}
                className="tactile-primary inline-flex h-11 items-center gap-2 rounded-[var(--r)] px-5 text-[14px] font-black no-underline"
              >
                <Mail className="h-4 w-4" strokeWidth={2.5} aria-hidden="true" />
                <span>Send Email</span>
              </a>
              <CopyButton value={siteConfig.contactEmail} label="Copy email" size="lg" />
            </div>
          </div>

          <div className="card flex flex-col justify-between gap-4 p-6">
            <div>
              <p className="label">Bug Tracker &amp; Feature Requests</p>
              <p className="mt-2 font-mono text-[13.5px] font-semibold break-words [overflow-wrap:anywhere] text-[var(--ink)] md:text-[14.5px]">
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
                data-cat="text"
                className="press inline-flex h-11 items-center gap-2 rounded-[var(--r)] border border-[var(--edge)] bg-[var(--yellow)] px-5 text-[14px] font-black text-[var(--on-cat)] no-underline shadow-[var(--sh-sm)]"
              >
                <ExternalLink className="h-4 w-4" strokeWidth={2.5} aria-hidden="true" />
                <span>Open GitHub Issue</span>
              </a>
            </div>
          </div>
        </div>

        {/* Three Editorial Guidance Cards */}
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          <section className="card flex flex-col gap-3 p-6">
            <Bug className="h-6 w-6 text-[var(--ink)]" strokeWidth={2.25} aria-hidden="true" />
            <h2 className="text-[20px] font-black uppercase tracking-[-0.02em] text-[var(--ink)]">
              Report a bug
            </h2>
            <p className="text-[14px] leading-relaxed text-[var(--ink-2)]">
              Share the tool slug, what you clicked, expected output, and browser/OS. Never attach private files—send a small non-sensitive sample instead.
            </p>
            <a
              href={`${siteConfig.issuesUrl}/new`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-auto inline-flex items-center gap-1 pt-2 text-[13.5px] font-bold text-[var(--ink)] underline underline-offset-4 hover:text-[var(--accent)]"
            >
              <span>Open bug report →</span>
            </a>
          </section>

          <section className="card flex flex-col gap-3 p-6">
            <Lightbulb className="h-6 w-6 text-[var(--ink)]" strokeWidth={2.25} aria-hidden="true" />
            <h2 className="text-[20px] font-black uppercase tracking-[-0.02em] text-[var(--ink)]">
              Request a tool
            </h2>
            <p className="text-[14px] leading-relaxed text-[var(--ink-2)]">
              Missing a formatter, inspector, file converter, or calculator? Describe the workflow and file format to see if it can run cleanly offline in browser APIs.
            </p>
            <a
              href={siteConfig.issuesUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-auto inline-flex items-center gap-1 pt-2 text-[13.5px] font-bold text-[var(--ink)] underline underline-offset-4 hover:text-[var(--accent)]"
            >
              <span>Suggest on GitHub →</span>
            </a>
          </section>

          <section className="card flex flex-col gap-3 p-6">
            <MessageCircle className="h-6 w-6 text-[var(--ink)]" strokeWidth={2.25} aria-hidden="true" />
            <h2 className="text-[20px] font-black uppercase tracking-[-0.02em] text-[var(--ink)]">
              Say hi
            </h2>
            <p className="text-[14px] leading-relaxed text-[var(--ink-2)]">
              Feedback, UI suggestions, performance benchmarks, or workflows where UniKit saved you time are always welcome.
            </p>
            <a
              href={`mailto:${siteConfig.contactEmail}?subject=UniKit%20Feedback`}
              className="mt-auto inline-flex items-center gap-1 pt-2 text-[13.5px] font-bold text-[var(--ink)] underline underline-offset-4 hover:text-[var(--accent)]"
            >
              <span>Email me →</span>
            </a>
          </section>
        </div>

        {/* Bug Report Template */}
        <div className="card-flat mt-8 flex flex-wrap items-center justify-between gap-4 p-5">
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

        <footer className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--edge)] pt-5 text-[13px] text-[var(--ink-3)]">
          <p>
            Read how your files stay strictly on device in the{" "}
            <Link
              href="/privacy/"
              prefetch={false}
              className="font-semibold text-[var(--ink)] underline underline-offset-4 hover:text-[var(--accent)]"
            >
              Privacy Center
            </Link>
            .
          </p>
          <p className="font-medium">{siteConfig.copyright}</p>
        </footer>
      </div>
    </div>
  );
}
