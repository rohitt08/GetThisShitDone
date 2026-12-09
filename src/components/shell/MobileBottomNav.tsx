"use client";

import { Clock, Home, LayoutGrid, Search, Settings, Star } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Wordmark } from "@/components/ui/BrandMark";
import { BottomSheet } from "@/components/ui/Popover";
import { siteConfig } from "@/config/site";
import { useUi } from "@/lib/hooks/useUi";
import { stripLocale, useLocale } from "@/lib/i18n/locales";
import { CAREER_PROMO, CATEGORIES, categoryHref } from "@/lib/registry/categories";

export function MobileBottomNav() {
  const pathname = stripLocale(usePathname() ?? "/");
  const { browseOpen, openBrowse, closeBrowse, openPalette } = useUi();
  const { messages } = useLocale();

  const isHome = pathname === "/";
  const isRecent = pathname.startsWith("/recent/");
  const isSettings = pathname.startsWith("/settings/");
  const isBrowse = browseOpen || CATEGORIES.some((c) => pathname.startsWith(categoryHref(c.id)));
  const CareerIcon = CAREER_PROMO.icon;

  const tabBase =
    "relative flex h-full flex-col items-center justify-center gap-0.5 text-[11px] font-semibold no-underline";
  const activeBar =
    "after:absolute after:top-0 after:left-3.5 after:right-3.5 after:h-1 after:rounded-b-[3px] after:bg-[var(--ink)]";

  return (
    <>
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-20 grid h-[calc(64px+env(safe-area-inset-bottom))] grid-cols-5 items-center border-t border-[var(--edge)] bg-[var(--surface)] pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        <Link
          href="/"
          prefetch={false}
          aria-current={isHome ? "page" : undefined}
          className={`${tabBase} ${
            isHome ? `text-[var(--ink)] ${activeBar}` : "text-[var(--ink-3)]"
          }`}
        >
          <Home className="h-5 w-5" strokeWidth={2.25} aria-hidden="true" />
          <span>{messages.home}</span>
        </Link>

        <button
          type="button"
          onClick={openBrowse}
          aria-expanded={browseOpen}
          className={`${tabBase} ${
            isBrowse ? `text-[var(--ink)] ${activeBar}` : "text-[var(--ink-3)]"
          }`}
        >
          <LayoutGrid className="h-5 w-5" strokeWidth={2.25} aria-hidden="true" />
          <span>{messages.browse}</span>
        </button>

        <div className="flex items-center justify-center">
          <button
            type="button"
            aria-label={messages.searchEverything}
            onClick={openPalette}
            className="press inline-flex h-10 w-10 items-center justify-center rounded-[var(--r)] border border-[var(--edge)] bg-[var(--yellow)] text-[var(--on-cat)] shadow-[var(--sh-sm)]"
          >
            <Search className="h-5 w-5" strokeWidth={2.5} aria-hidden="true" />
          </button>
        </div>

        <Link
          href="/recent/"
          prefetch={false}
          aria-current={isRecent ? "page" : undefined}
          className={`${tabBase} ${
            isRecent ? `text-[var(--ink)] ${activeBar}` : "text-[var(--ink-3)]"
          }`}
        >
          <Clock className="h-5 w-5" strokeWidth={2.25} aria-hidden="true" />
          <span>{messages.recent}</span>
        </Link>

        <Link
          href="/settings/"
          prefetch={false}
          aria-current={isSettings ? "page" : undefined}
          className={`${tabBase} ${
            isSettings ? `text-[var(--ink)] ${activeBar}` : "text-[var(--ink-3)]"
          }`}
        >
          <Settings className="h-5 w-5" strokeWidth={2.25} aria-hidden="true" />
          <span>{messages.settings}</span>
        </Link>
      </nav>

      <BottomSheet open={browseOpen} onClose={closeBrowse} title="Browse categories">
        <div className="grid grid-cols-2 gap-2.5">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            return (
              <Link
                key={cat.id}
                href={categoryHref(cat.id)}
                prefetch={false}
                data-cat={cat.id}
                onClick={closeBrowse}
                className="card-flat press flex items-center gap-2.5 p-3 no-underline"
              >
                <span
                  aria-hidden="true"
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--r-sm)] border-[1.5px] border-[var(--edge)] bg-[var(--cat)] text-[var(--on-cat)]"
                >
                  <Icon className="h-4 w-4" strokeWidth={2.25} />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-[13.5px] font-bold text-[var(--ink)]">
                    {cat.name}
                  </span>
                  <span className="block font-mono text-[11px] text-[var(--ink-3)]">
                    {cat.count} tools
                  </span>
                </span>
              </Link>
            );
          })}

          <Link
            href={CAREER_PROMO.href}
            prefetch={false}
            data-cat="career"
            onClick={closeBrowse}
            className="card-flat press flex items-center gap-2.5 p-3 no-underline"
          >
            <span
              aria-hidden="true"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--r-sm)] border-[1.5px] border-[var(--edge)] bg-[var(--cat)] text-[var(--on-cat)]"
            >
              <CareerIcon className="h-4 w-4" strokeWidth={2.25} />
            </span>
            <span className="min-w-0">
              <span className="block truncate text-[13.5px] font-bold text-[var(--ink)]">
                {CAREER_PROMO.name}
              </span>
              <span className="block font-mono text-[11px] text-[var(--ink-3)]">
                {CAREER_PROMO.count} tool
              </span>
            </span>
          </Link>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[var(--line-soft)] pt-3">
          <Link
            href="/favorites/"
            prefetch={false}
            onClick={closeBrowse}
            className="chip no-underline"
          >
            <Star className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />
            <span>{messages.favorites}</span>
          </Link>
          <Link
            href="/privacy/"
            prefetch={false}
            onClick={closeBrowse}
            className="chip no-underline"
          >
            <span>{messages.privacy}</span>
          </Link>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--line-soft)] pt-3">
          <Wordmark size="sm" />
          <span className="text-[11.5px] font-medium text-[var(--ink-3)]">
            {siteConfig.copyright}
          </span>
        </div>
      </BottomSheet>
    </>
  );
}
