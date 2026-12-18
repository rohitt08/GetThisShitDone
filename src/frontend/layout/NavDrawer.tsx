"use client";

import {
  ChevronDown,
  ChevronRight,
  Clock,
  Home,
  Search,
  Star,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fragment, useEffect, useId, useRef, useState } from "react";
import { Wordmark } from "@frontend/components/BrandMark";
import { Kbd } from "@frontend/components/Kbd";
import { siteConfig } from "@backend/config/site";
import { uiActions, useUi } from "@frontend/hooks/useUi";
import { stripLocale, useLocale } from "@frontend/i18n/locales";
import { getTool } from "@backend/catalog";
import {
  CAREER_AFTER,
  CAREER_PROMO,
  CATEGORIES,
  categoryHref,
} from "@backend/catalog/categories";
import type { CategoryId } from "@backend/catalog/types";
import { useFavorites } from "@backend/storage/favorites";
import { usePreferences } from "@backend/storage/preferences";
import type { LucideIcon } from "lucide-react";

type ExpandableSectionId = CategoryId | "career";

interface DrawerQuickLink {
  name: string;
  href: string;
}

interface DrawerCategoryItemProps {
  name: string;
  href: string;
  count: number;
  icon: LucideIcon;
  active: boolean;
  expanded: boolean;
  compact: boolean;
  onNavigate: () => void;
  onToggleExpand: () => void;
  quickLinks: readonly DrawerQuickLink[];
}

function DrawerCategoryItem({
  name,
  href,
  count,
  icon: Icon,
  active,
  expanded,
  compact,
  onNavigate,
  onToggleExpand,
  quickLinks,
}: DrawerCategoryItemProps) {
  return (
    <li>
      <div
        className={`flex items-center gap-1 rounded-[var(--r)] pr-1 transition-colors duration-[var(--dur-fast)] ${
          active
            ? "border border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]"
            : "border border-transparent text-[var(--ink-2)] hover:bg-[var(--surface-2)] hover:text-[var(--ink)]"
        }`}
      >
        <Link
          href={href}
          prefetch={false}
          onClick={onNavigate}
          aria-current={active ? "page" : undefined}
          className={`flex min-w-0 flex-1 items-center gap-2.5 px-2.5 text-[13px] font-medium no-underline text-inherit ${
            compact ? "py-1" : "py-1.5"
          }`}
        >
          <span
            aria-hidden="true"
            className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-[4px] border ${
              active
                ? "border-[var(--accent-fg)]/20 bg-[var(--paper)] text-[var(--ink)]"
                : "border-[var(--edge-strong)] bg-[var(--paper)] text-[var(--ink-2)]"
            }`}
          >
            <Icon className="h-3.5 w-3.5" strokeWidth={1.75} />
          </span>
          <span className="truncate">{name}</span>
          <span className="ml-auto font-mono text-[11px] tabular-nums opacity-75">
            {count}
          </span>
        </Link>

        <button
          type="button"
          aria-label={`${expanded ? "Collapse" : "Expand"} ${name} tools`}
          aria-expanded={expanded}
          onClick={onToggleExpand}
          className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-[var(--r)] opacity-75 transition-opacity hover:bg-[var(--active)] hover:opacity-100"
        >
          {expanded ? (
            <ChevronDown className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
          ) : (
            <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
          )}
        </button>
      </div>

      {expanded ? (
        <ul className="mt-1 ml-4 space-y-0.5 border-l border-[var(--edge-strong)] pb-1 pl-2.5 pr-1">
          {quickLinks.map((quick) => (
            <li key={quick.href}>
              <Link
                href={quick.href}
                prefetch={false}
                onClick={onNavigate}
                className="block truncate rounded-[var(--r)] px-2 py-1 text-[12px] font-normal text-[var(--ink-3)] no-underline hover:bg-[var(--surface-2)] hover:text-[var(--ink)]"
              >
                {quick.name}
              </Link>
            </li>
          ))}
          <li>
            <Link
              href={href}
              prefetch={false}
              onClick={onNavigate}
              className="block rounded-[var(--r)] px-2 py-1 text-[12px] font-semibold text-[var(--accent-ink)] no-underline hover:bg-[var(--surface-2)]"
            >
              All {count} →
            </Link>
          </li>
        </ul>
      ) : null}
    </li>
  );
}

export interface DirectoryListProps {
  onNavigate?: () => void;
}

export function DirectoryList({ onNavigate = () => undefined }: DirectoryListProps) {
  const rawPathname = usePathname() ?? "/";
  const pathname = stripLocale(rawPathname);
  const { messages } = useLocale();
  const { preferences } = usePreferences();
  const { favorites } = useFavorites();
  const [expandedCats, setExpandedCats] = useState<Partial<Record<ExpandableSectionId, boolean>>>(
    {}
  );

  const compact = preferences.sidebarCollapsed;
  const isActivePath = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  const toggleCategoryExpand = (id: ExpandableSectionId, currentlyExpanded: boolean) => {
    setExpandedCats((prev) => ({ ...prev, [id]: !currentlyExpanded }));
  };

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <div className="shrink-0 px-3 pt-3 pb-2">
        <button
          type="button"
          onClick={() => {
            onNavigate();
            uiActions.openPalette();
          }}
          className="field flex h-9 w-full items-center justify-between gap-2 px-2.5 text-[13px] font-normal text-[var(--ink-3)] hover:border-[var(--accent)] hover:text-[var(--ink)]"
        >
          <span className="inline-flex items-center gap-2 truncate">
            <Search className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            <span className="truncate">{messages.searchEverything}</span>
          </span>
          <Kbd combo="mod+k" />
        </button>
      </div>

      <nav aria-label="Main navigation" className="flex-1 space-y-4 overflow-y-auto px-3 py-2">
        <ul className="space-y-0.5">
          <li>
            <Link
              href="/"
              prefetch={false}
              onClick={onNavigate}
              aria-current={isActivePath("/") ? "page" : undefined}
              className={`flex items-center gap-2.5 rounded-[var(--r)] px-2.5 py-1.5 text-[13px] font-medium no-underline transition-colors ${
                isActivePath("/")
                  ? "bg-[var(--accent)] font-semibold text-[var(--accent-fg)]"
                  : "text-[var(--ink-2)] hover:bg-[var(--surface-2)] hover:text-[var(--ink)]"
              }`}
            >
              <Home className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span>{messages.home}</span>
            </Link>
          </li>

          <li>
            <Link
              href="/recent/"
              prefetch={false}
              onClick={onNavigate}
              aria-current={isActivePath("/recent/") ? "page" : undefined}
              className={`flex items-center gap-2.5 rounded-[var(--r)] px-2.5 py-1.5 text-[13px] font-medium no-underline transition-colors ${
                isActivePath("/recent/")
                  ? "bg-[var(--accent)] font-semibold text-[var(--accent-fg)]"
                  : "text-[var(--ink-2)] hover:bg-[var(--surface-2)] hover:text-[var(--ink)]"
              }`}
            >
              <Clock className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span>{messages.recent}</span>
            </Link>
          </li>

          <li>
            <Link
              href="/favorites/"
              prefetch={false}
              onClick={onNavigate}
              aria-current={isActivePath("/favorites/") ? "page" : undefined}
              className={`flex items-center justify-between gap-2 rounded-[var(--r)] px-2.5 py-1.5 text-[13px] font-medium no-underline transition-colors ${
                isActivePath("/favorites/")
                  ? "bg-[var(--accent)] font-semibold text-[var(--accent-fg)]"
                  : "text-[var(--ink-2)] hover:bg-[var(--surface-2)] hover:text-[var(--ink)]"
              }`}
            >
              <span className="inline-flex items-center gap-2.5">
                <Star className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span>{messages.favorites}</span>
              </span>
              {favorites.length > 0 ? (
                <span className="rounded-[4px] border border-[var(--edge-strong)] bg-[var(--paper)] px-1.5 py-0.5 font-mono text-[11px] font-medium tabular-nums text-[var(--ink)]">
                  {favorites.length}
                </span>
              ) : null}
            </Link>

            {favorites.length > 0 ? (
              <ul className="mt-0.5 space-y-0.5 pl-6">
                {favorites.slice(0, 5).map((fav) => {
                  const found = getTool(fav.toolId);
                  return (
                    <li key={fav.toolId}>
                      <Link
                        href={`/tools/${fav.toolId}/`}
                        prefetch={false}
                        onClick={onNavigate}
                        className="block truncate rounded-[var(--r)] px-2 py-1 text-[12px] font-normal text-[var(--ink-3)] no-underline hover:bg-[var(--surface-2)] hover:text-[var(--ink)]"
                      >
                        {found?.name ?? fav.toolId}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            ) : null}
          </li>
        </ul>

        <div>
          <p className="label px-2.5 pb-1.5">{messages.tools}</p>
          <ul className="space-y-0.5">
            {CATEGORIES.map((cat) => {
              const href = categoryHref(cat.id);
              const active = isActivePath(href);
              const isExpanded = expandedCats[cat.id] ?? active;
              const careerActive = isActivePath(CAREER_PROMO.href);
              const careerExpanded = expandedCats.career ?? careerActive;

              return (
                <Fragment key={cat.id}>
                  <DrawerCategoryItem
                    name={cat.name}
                    href={href}
                    count={cat.count}
                    icon={cat.icon}
                    active={active}
                    expanded={isExpanded}
                    compact={compact}
                    onNavigate={onNavigate}
                    onToggleExpand={() => toggleCategoryExpand(cat.id, isExpanded)}
                    quickLinks={(cat.quickLinks ?? []).map((q) => ({
                      name: q.name,
                      href: `/tools/${q.id}/`,
                    }))}
                  />

                  {cat.id === CAREER_AFTER ? (
                    <DrawerCategoryItem
                      name={CAREER_PROMO.name}
                      href={CAREER_PROMO.href}
                      count={CAREER_PROMO.count}
                      icon={CAREER_PROMO.icon}
                      active={careerActive}
                      expanded={careerExpanded}
                      compact={compact}
                      onNavigate={onNavigate}
                      onToggleExpand={() => toggleCategoryExpand("career", careerExpanded)}
                      quickLinks={CAREER_PROMO.quickLinks}
                    />
                  ) : null}
                </Fragment>
              );
            })}
          </ul>
        </div>
      </nav>

      <div className="shrink-0 space-y-2 border-t border-[var(--edge)] bg-[var(--surface-2)] px-4 py-3">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[12px] font-medium text-[var(--ink-2)]">
          <Link href="/about/" prefetch={false} onClick={onNavigate} className="no-underline hover:text-[var(--ink)]">
            About
          </Link>
          <Link href="/privacy/" prefetch={false} onClick={onNavigate} className="no-underline hover:text-[var(--ink)]">
            {messages.privacy}
          </Link>
          <Link href="/terms/" prefetch={false} onClick={onNavigate} className="no-underline hover:text-[var(--ink)]">
            Terms
          </Link>
          <Link href="/contact/" prefetch={false} onClick={onNavigate} className="no-underline hover:text-[var(--ink)]">
            {messages.contact}
          </Link>
          <Link href="/settings/" prefetch={false} onClick={onNavigate} className="no-underline hover:text-[var(--ink)]">
            {messages.settings}
          </Link>
        </div>
        <p className="text-[11px] text-[var(--ink-3)]">{siteConfig.copyright}</p>
      </div>
    </div>
  );
}

export function NavDrawer() {
  const { browseOpen, closeBrowse } = useUi();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    if (!browseOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const dialog = dialogRef.current;
    if (dialog) {
      if (typeof dialog.showModal === "function") {
        if (!dialog.open) dialog.showModal();
      } else {
        dialog.setAttribute("open", "");
      }
    }
    return () => {
      document.body.style.overflow = prevOverflow;
      if (dialog) {
        if (typeof dialog.close === "function") {
          if (dialog.open) dialog.close();
        } else {
          dialog.removeAttribute("open");
        }
      }
    };
  }, [browseOpen]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!browseOpen || !dialog) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeBrowse();
      }
    };
    const onBackdropClick = (event: MouseEvent) => {
      if (event.target === dialog) closeBrowse();
    };
    window.addEventListener("keydown", onKeyDown);
    dialog.addEventListener("click", onBackdropClick);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      dialog.removeEventListener("click", onBackdropClick);
    };
  }, [browseOpen, closeBrowse]);

  if (!browseOpen) return null;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault();
        closeBrowse();
      }}
      className="m-0 mr-auto h-dvh max-h-dvh w-[min(88vw,312px)] rounded-none border-r border-[var(--edge-strong)] bg-[var(--surface)] p-0 text-[var(--ink)]"
    >
      <div className="flex h-dvh flex-col">
        <div className="flex h-[56px] shrink-0 items-center justify-between border-b border-[var(--edge)] px-4">
          <Link href="/" prefetch={false} onClick={closeBrowse} className="no-underline">
            <Wordmark size="sm" />
          </Link>
          <h2 id={titleId} className="sr-only">
            Browse categories
          </h2>
          <button
            type="button"
            aria-label="Close navigation drawer"
            onClick={closeBrowse}
            className="inline-flex h-8 w-8 items-center justify-center rounded-[var(--r)] border border-[var(--edge-strong)] bg-[var(--paper)] text-[var(--ink)] hover:border-[var(--accent)]"
          >
            <X className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>

        <DirectoryList onNavigate={closeBrowse} />
      </div>
    </dialog>
  );
}
