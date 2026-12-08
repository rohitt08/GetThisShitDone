"use client";

import { Mail } from "lucide-react";
import { DesktopBreadcrumbBar } from "@/components/shell/AppShell";
import { CopyButton } from "@/components/ui/CopyButton";
import { siteConfig } from "@/config/site";

export default function ContactPage() {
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
                Report a bug, request a developer tool, or share feedback.
              </p>
            </div>
          </div>

          <p className="text-[14px] leading-relaxed text-[var(--ink-2)]">
            {siteConfig.name} runs completely locally in your browser without telemetry. When reporting an issue, include the tool slug, browser version, and a minimal non-sensitive sample payload.
          </p>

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
                }\nIssue: `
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
