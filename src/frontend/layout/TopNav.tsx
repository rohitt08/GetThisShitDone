"use client";

import {
  ChevronDown,
  Languages,
  Menu,
  Moon,
  Search,
  Settings,
  Star,
  Sun,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Wordmark } from "@frontend/components/BrandMark";
import { Kbd } from "@frontend/components/Kbd";
import { Popover } from "@frontend/components/Popover";
import { StatusPill } from "@frontend/components/StatusPill";
import { siteConfig } from "@backend/config/site";
import { useHydrated } from "@frontend/hooks/useHydrated";
import { useUi } from "@frontend/hooks/useUi";
import { LOCALES, stripLocale, useLocale } from "@frontend/i18n/locales";
import { TOOL_COUNT } from "@backend/catalog";
import { useFavorites } from "@backend/storage/favorites";
import { useThemeChoice } from "@backend/storage/theme";

export function TopNav() {
  const rawPathname = usePathname() ?? "/";
  const pathname = stripLocale(rawPathname);
  const hydrated = useHydrated();
  const { browseOpen, openBrowse, closeBrowse, openPalette } = useUi();
  const { locale, messages, setLocale } = useLocale();
  const { favorites } = useFavorites();
  const { resolved: resolvedTheme, setChoice } = useThemeChoice();
  const [langOpen, setLangOpen] = useState(false);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  const navLinkClass = (active: boolean) =>
    `inline-flex h-8 items-center gap-1.5 rounded-[var(--r)] px-2.5 text-[13px] font-medium no-underline transition-colors duration-[var(--dur-fast)] ease-[var(--ease)] ${
      active
        ? "bg-[var(--accent)] font-semibold text-[var(--accent-fg)]"
        : "text-[var(--ink-2)] hover:bg-[var(--surface-2)] hover:text-[var(--ink)]"
    }`;

  return (
    <header className="sticky top-0 z-20 flex h-[var(--header-height)] w-full shrink-0 items-center justify-between gap-2 border-b border-[var(--edge)] bg-[var(--surface)] px-3 sm:px-5 lg:px-6">
      {/* Left: Drawer Trigger + Brand + Primary Desktop Links */}
      <div className="flex min-w-0 items-center gap-2 lg:gap-3">
        <button
          type="button"
          aria-label="Browse categories"
          aria-expanded={browseOpen}
          onClick={() => (browseOpen ? closeBrowse() : openBrowse())}
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--r)] border border-[var(--edge-strong)] bg-[var(--paper)] text-[var(--ink)] transition-colors duration-[var(--dur-fast)] hover:border-[var(--accent)] hover:bg-[var(--surface-2)]"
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

        <nav aria-label="Primary navigation" className="hidden items-center gap-1 lg:flex">
          <Link
            href="/"
            prefetch={false}
            aria-current={isActive("/") ? "page" : undefined}
            className={navLinkClass(isActive("/"))}
          >
            {messages.home}
          </Link>

          <button
            type="button"
            onClick={() => (browseOpen ? closeBrowse() : openBrowse())}
            className={navLinkClass(browseOpen)}
          >
            <span>Categories</span>
          </button>

          <Link
            href="/recent/"
            prefetch={false}
            aria-current={isActive("/recent/") ? "page" : undefined}
            className={navLinkClass(isActive("/recent/"))}
          >
            {messages.recent}
          </Link>

          <Link
            href="/favorites/"
            prefetch={false}
            aria-current={isActive("/favorites/") ? "page" : undefined}
            className={navLinkClass(isActive("/favorites/"))}
          >
            <Star className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            <span>{messages.favorites}</span>
            {favorites.length > 0 ? (
              <span className="rounded-[4px] border border-[var(--edge-strong)] bg-[var(--paper)] px-1 font-mono text-[10.5px] font-semibold tabular-nums text-[var(--ink)]">
                {favorites.length}
              </span>
            ) : null}
          </Link>

          <Link
            href="/career/"
            prefetch={false}
            aria-current={isActive("/career/") ? "page" : undefined}
            className={navLinkClass(isActive("/career/"))}
          >
            <span>Career</span>
          </Link>
        </nav>
      </div>

      {/* Center: Integrated Command Search Trigger */}
      <div className="flex flex-1 items-center justify-end sm:justify-center">
        <button
          type="button"
          onClick={openPalette}
          className="field hidden h-9 w-full max-w-[360px] items-center justify-between gap-2 px-3 text-[13px] font-normal text-[var(--ink-3)] hover:border-[var(--accent)] hover:text-[var(--ink)] sm:flex"
        >
          <span className="inline-flex min-w-0 items-center gap-2 truncate">
            <Search className="h-4 w-4 shrink-0 text-[var(--ink-3)]" strokeWidth={1.75} aria-hidden="true" />
            <span className="truncate">Search {TOOL_COUNT} local tools…</span>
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

      {/* Right: Local Status, Theme Toggle, Language Picker & Settings */}
      <div className="flex shrink-0 items-center gap-1.5">
        <StatusPill className="max-sm:hidden" />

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

        <Popover
          open={langOpen}
          onOpenChange={setLangOpen}
          align="end"
          trigger={(props) => (
            <button
              {...props}
              type="button"
              aria-label={`Language: ${locale.nativeName}`}
              className="inline-flex h-8 items-center gap-1 rounded-[var(--r)] border border-[var(--edge-strong)] bg-[var(--paper)] px-2 font-mono text-[11px] font-medium text-[var(--ink)] transition-colors duration-[var(--dur-fast)] hover:border-[var(--accent)] hover:bg-[var(--surface-2)]"
            >
              <Languages className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              <span>{locale.label}</span>
              <ChevronDown className="h-3 w-3 opacity-75" strokeWidth={1.75} aria-hidden="true" />
            </button>
          )}
        >
          <div className="max-h-[280px] w-[220px] overflow-y-auto">
            <p className="label mb-2">
              {messages.language} ({LOCALES.length})
            </p>
            <div className="grid grid-cols-1 gap-0.5">
              {LOCALES.map((item) => {
                const selected = item.code === locale.code;
                return (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => {
                      setLocale(item.code);
                      setLangOpen(false);
                    }}
                    className={`flex items-center justify-between rounded-[var(--r)] px-2 py-1.5 text-left text-[12.5px] font-medium ${
                      selected
                        ? "bg-[var(--accent)] font-semibold text-[var(--accent-fg)]"
                        : "text-[var(--ink-2)] hover:bg-[var(--surface-2)] hover:text-[var(--ink)]"
                    }`}
                  >
                    <span>{item.nativeName}</span>
                    <span className="font-mono text-[10.5px] opacity-80">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </Popover>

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
