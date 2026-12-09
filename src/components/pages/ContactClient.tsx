"use client";

import { ExternalLink, Mail } from "lucide-react";
import { DesktopBreadcrumbBar } from "@/components/shell/AppShell";
import { CopyButton } from "@/components/ui/CopyButton";
import { siteConfig } from "@/config/site";

export function ContactClient() {
  return (
    <div className="flex flex-col">
      <DesktopBreadcrumbBar backHref="/" backLabel="Home" eyebrow="Contact" />

      <div className="mx-auto w-full max-w-3xl space-y-6 px-4 py-6 md:px-10 md:py-10">
        <div className="card space-y-4 p-6 md:p-8">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--r-sm)] border border-[var(--edge)] bg-[var(--yellow)] text-[var(--on-cat)]">
              <Mail className="h-5 w-5" strokeWidth={2.25} aria-hidden="true" />
            </span>
            <div>
              <h1 className="text-[28px] font-extrabold tracking-[-0.03em] text-[var(--ink)]">
                Contact &amp; Feedback
              </h1>
              <p className="text-[13.5px] text-[var(--ink-3)]">
                Report a bug, request a local tool, or share feedback.
              </p>
            </div>
          </div>

          <p className="text-[14px] leading-relaxed text-[var(--ink-2)]">
            {siteConfig.name} runs completely locally in your browser without telemetry. When reporting an issue, include the tool slug, browser version, and a minimal non-sensitive sample payload.
          </p>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="card-flat flex flex-col justify-between gap-3 p-4">
              <div>
                <p className="label">Direct Email</p>
                <p className="mt-1 break-all font-mono text-[13px] font-semibold text-[var(--ink)]">
                  {siteConfig.contactEmail}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={`mailto:${siteConfig.contactEmail}?subject=UniKit%20Feedback`}
                  className="tactile-primary inline-flex h-8 items-center gap-1.5 rounded-[var(--r-sm)] px-3 text-[12.5px] font-semibold no-underline"
                >
                  <Mail className="h-3.5 w-3.5" strokeWidth={2.25} aria-hidden="true" />
                  <span>Send Email</span>
                </a>
                <CopyButton value={siteConfig.contactEmail} label="Copy email" />
              </div>
            </div>

            <div className="card-flat flex flex-col justify-between gap-3 p-4">
              <div>
                <p className="label">Bug Tracker &amp; Feature Requests</p>
                <p className="mt-1 break-all font-mono text-[12.5px] text-[var(--ink-2)]">
                  {siteConfig.issuesUrl}
                </p>
              </div>
              <div>
                <a
                  href={siteConfig.issuesUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="tactile inline-flex h-8 items-center gap-1.5 rounded-[var(--r-sm)] px-3 text-[12.5px] font-semibold no-underline"
                >
                  <ExternalLink className="h-3.5 w-3.5" strokeWidth={2.25} aria-hidden="true" />
                  <span>Open GitHub Issue</span>
                </a>
              </div>
            </div>
          </div>

          <div className="card-flat flex flex-wrap items-center justify-between gap-3 p-4">
            <div>
              <p className="label">Bug report template</p>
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

          <p className="border-t border-[var(--line-soft)] pt-4 text-[12px] font-medium text-[var(--ink-3)]">
            {siteConfig.copyright}
          </p>
        </div>
      </div>
    </div>
  );
}
