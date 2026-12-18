"use client";

import Link from "next/link";
import { Wordmark } from "@frontend/components/BrandMark";
import { siteConfig } from "@backend/config/site";
import { uiActions } from "@frontend/hooks/useUi";
import { TOOL_COUNT } from "@backend/catalog";

export function AppFooter() {
  return (
    <footer className="mt-auto border-t border-[var(--edge)] bg-[var(--surface)]">
      <div className="mx-auto flex w-full max-w-[1280px] flex-wrap items-center justify-between gap-4 px-4 py-6 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center gap-3 text-[12.5px] text-[var(--ink-3)]">
          <Link href="/" prefetch={false} className="no-underline">
            <Wordmark size="sm" />
          </Link>
          <span aria-hidden="true">·</span>
          <span>{siteConfig.copyright}</span>
        </div>

        <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-4 text-[12.5px] font-medium text-[var(--ink-2)]">
          <Link href="/about/" prefetch={false} className="no-underline hover:text-[var(--accent-ink)]">
            About
          </Link>
          <Link href="/privacy/" prefetch={false} className="no-underline hover:text-[var(--accent-ink)]">
            Privacy Center
          </Link>
          <Link href="/terms/" prefetch={false} className="no-underline hover:text-[var(--accent-ink)]">
            Terms
          </Link>
          <Link href="/contact/" prefetch={false} className="no-underline hover:text-[var(--accent-ink)]">
            Contact
          </Link>
          <Link href="/settings/" prefetch={false} className="no-underline hover:text-[var(--accent-ink)]">
            Settings
          </Link>
          <button
            type="button"
            onClick={uiActions.openShortcuts}
            className="cursor-pointer bg-transparent p-0 text-[12.5px] font-medium text-[var(--ink-2)] hover:text-[var(--accent-ink)]"
          >
            Shortcuts
          </button>
          <span className="font-mono text-[11px] text-[var(--ink-3)]">
            {TOOL_COUNT} offline tools
          </span>
        </nav>
      </div>
    </footer>
  );
}
