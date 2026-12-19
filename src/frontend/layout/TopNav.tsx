"use client";

import {
  Menu,
  Moon,
  Search,
  Settings,
  Sun,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Wordmark } from "@frontend/components/BrandMark";
import { Kbd } from "@frontend/components/Kbd";
import { siteConfig } from "@backend/config/site";
import { useHydrated } from "@frontend/hooks/useHydrated";
import { useUi } from "@frontend/hooks/useUi";
import { stripLocale, useLocale } from "@frontend/i18n/locales";
import { useThemeChoice } from "@backend/storage/theme";

export function TopNav() {
  const rawPathname = usePathname() ?? "/";
  const pathname = stripLocale(rawPathname);
  const hydrated = useHydrated();
  const { browseOpen, openBrowse, closeBrowse, openPalette } = useUi();
  const { messages } = useLocale();
  const { resolved: resolvedTheme, setChoice } = useThemeChoice();

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-20 flex h-[var(--header-height)] w-full shrink-0 items-center justify-between gap-2 border-b border-[var(--edge)] bg-[var(--surface)] px-3 sm:px-5 lg:px-6">
      {/* Left: Drawer Trigger + Brand */}
      <div className="flex min-w-0 items-center gap-2 lg:gap-3">
        <button
          type="button"
          aria-label="Browse categories"
          aria-expanded={browseOpen}
          onClick={() => (browseOpen ? closeBrowse() : openBrowse())}
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--r)] border border-[var(--edge-strong)] bg-[var(--paper)] text-[var(--ink)] transition-colors duration-[var(--dur-fast)] hover:border-[var(--accent)] hover:bg-[var(--surface-2)] lg:hidden"
        >
          <Menu className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
        </button>

        <Link
          href="/"
          prefetch={false}
          aria-label={siteConfig.name}
          className="inline-flex shrink-0 items-center rounded-[var(--r)] no-underline"
        >
          <Wordmark size="sm" />
        </Link>
      </div>

      {/* Right: Integrated Command Search Trigger + Theme Toggle & Settings */}
      <div className="flex flex-1 items-center justify-end gap-1.5">
        <button
          type="button"
          onClick={openPalette}
          className="field hidden h-9 w-full max-w-[360px] items-center justify-between gap-2 px-3 text-[13px] font-normal text-[var(--ink-3)] hover:border-[var(--accent)] hover:text-[var(--ink)] sm:flex"
        >
          <span className="inline-flex min-w-0 items-center gap-2 truncate">
            <Search className="h-4 w-4 shrink-0 text-[var(--ink-3)]" strokeWidth={1.75} aria-hidden="true" />
            <span className="truncate">Search tools...</span>
          </span>
          <Kbd combo="mod+k" />
        </button>

        <button
          type="button"
          aria-label={messages.searchEverything}
          onClick={openPalette}
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--r)] border border-[var(--edge-strong)] bg-[var(--field)] text-[var(--ink)] hover:border-[var(--accent)] sm:hidden"
        >
          <Search className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
        </button>
      </div>

      {/* Theme Toggle & Settings */}
      <div className="flex shrink-0 items-center gap-1.5">
        <button
          type="button"
          aria-label={
            hydrated && resolvedTheme === "dark"
              ? "Switch to light theme"
              : "Switch to dark theme"
          }
          onClick={() => setChoice(resolvedTheme === "dark" ? "light" : "dark")}
          className="inline-flex h-8 w-8 items-center justify-center rounded-[var(--r)] border border-[var(--edge-strong)] bg-[var(--paper)] text-[var(--ink)] transition-colors duration-[var(--dur-fast)] hover:border-[var(--accent)] hover:bg-[var(--surface-2)]"
        >
          {hydrated && resolvedTheme === "dark" ? (
            <Sun className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          ) : (
            <Moon className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          )}
        </button>

        <Link
          href="/settings/"
          prefetch={false}
          aria-label={messages.settings}
          aria-current={isActive("/settings/") ? "page" : undefined}
          className={`hidden h-8 w-8 items-center justify-center rounded-[var(--r)] border transition-colors duration-[var(--dur-fast)] sm:inline-flex ${
            isActive("/settings/")
              ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]"
              : "border-[var(--edge-strong)] bg-[var(--paper)] text-[var(--ink)] hover:border-[var(--accent)] hover:bg-[var(--surface-2)]"
          }`}
        >
          <Settings className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
        </Link>
      </div>
    </header>
  );
}
