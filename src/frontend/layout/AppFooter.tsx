"use client";

import Link from "next/link";
import { siteConfig } from "@backend/config/site";

export function AppFooter() {
  return (
    <footer className="mt-auto border-t border-[var(--edge)] bg-[var(--surface)]">
      <div className="mx-auto flex w-full max-w-[1280px] flex-wrap items-center justify-between gap-4 px-4 py-6 sm:px-6 lg:px-8">
        <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-4 text-[12.5px] font-medium text-[var(--ink-2)]">
          <Link href="/privacy/" prefetch={false} className="no-underline hover:text-[var(--accent-ink)]">
            Privacy
          </Link>
          <Link href="/contact/" prefetch={false} className="no-underline hover:text-[var(--accent-ink)]">
            Contact
          </Link>
          <Link href="/settings/" prefetch={false} className="no-underline hover:text-[var(--accent-ink)]">
            Settings
          </Link>
        </nav>

        <div className="flex flex-wrap items-center gap-3 text-[12.5px] text-[var(--ink-3)]">
          <span className="whitespace-nowrap">{siteConfig.copyright}</span>
        </div>
      </div>
    </footer>
  );
}
