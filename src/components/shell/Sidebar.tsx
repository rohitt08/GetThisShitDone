"use client";

import {
  ChevronDown,
  ChevronRight,
  Clock,
  Home,
  Mail,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Settings,
  Shield,
  Star,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fragment, useState } from "react";
import { BrandMark, Wordmark } from "@/components/ui/BrandMark";
import { IconButton } from "@/components/ui/Button";
import { Kbd } from "@/components/ui/Kbd";
import { Tooltip } from "@/components/ui/Popover";
import { siteConfig } from "@/config/site";
import { useHydrated } from "@/lib/hooks/useHydrated";
import { uiActions } from "@/lib/hooks/useUi";
import { stripLocale, useLocale } from "@/lib/i18n/locales";
import {
  CAREER_AFTER,
  CAREER_PROMO,
  CATEGORIES,
  categoryHref,
} from "@/lib/registry/categories";
import { getTool } from "@/lib/registry";
import type { LucideIcon } from "lucide-react";
import type { CategoryId } from "@/lib/registry/types";
import { useFavorites } from "@/lib/storage/favorites";
import { usePreferences } from "@/lib/storage/preferences";

type ExpandableSectionId = CategoryId | "career";

interface SidebarCategoryQuickLink {
  name: string;
  href: string;
}

interface SidebarCategoryItemProps {
  id: ExpandableSectionId;
  name: string;
  href: string;
  count: number;
  icon: LucideIcon;
  collapsed: boolean;
  active: boolean;
  expanded: boolean;
  onToggleExpand: () => void;
  quickLinks: readonly SidebarCategoryQuickLink[];
}

function SidebarCategoryItem({
  id,
  name,
  href,
  count,
  icon: Icon,
  collapsed,
  active,
  expanded,
  onToggleExpand,
  quickLinks,
}: SidebarCategoryItemProps) {
  return (
    <li data-cat={id}>
      {collapsed ? (
        <Tooltip content={`${name} (${count})`} side="right">
          <Link
            href={href}
            prefetch={false}
            aria-label={name}
            aria-current={active ? "page" : undefined}
            className={`flex h-9 w-9 items-center justify-center rounded-[var(--r-sm)] border transition-colors ${
              active
                ? "border-[var(--edge-strong)] bg-[var(--cat)] text-[var(--on-cat)] shadow-[var(--sh-sm)]"
                : "border-transparent text-[var(--ink-2)] hover:bg-[var(--hover)] hover:text-[var(--ink)]"
            }`}
          >
            <span
              aria-hidden="true"
              className={`inline-flex h-6 w-6 items-center justify-center rounded-[4px] border-[1.5px] border-[var(--edge)] ${
                active ? "bg-[var(--surface)] text-[var(--ink)]" : "bg-[var(--cat)] text-[var(--on-cat)]"
              }`}
            >
              <Icon className="h-3.5 w-3.5" strokeWidth={2.5} />
            </span>
          </Link>
        </Tooltip>
      ) : (
        <div>
          <div
            className={`group flex items-center gap-1 rounded-[var(--r-sm)] pr-1 transition-colors ${
              active
                ? "bg-[var(--cat)] text-[var(--on-cat)] shadow-[var(--sh-sm)]"
                : "text-[var(--ink-2)] hover:bg-[var(--hover)] hover:text-[var(--ink)]"
            }`}
          >
            <Link
              href={href}
              prefetch={false}
              aria-current={active ? "page" : undefined}
              className="flex min-w-0 flex-1 items-center gap-2.5 px-2.5 py-1.5 text-[13.5px] font-semibold no-underline text-inherit"
            >
              <span
                aria-hidden="true"
                className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-[4px] border-[1.5px] border-[var(--edge)] ${
                  active ? "bg-[var(--surface)] text-[var(--ink)]" : "bg-[var(--cat)] text-[var(--on-cat)]"
                }`}
              >
                <Icon className="h-3 w-3" strokeWidth={2.75} />
              </span>
              <span className="truncate">{name}</span>
              <span className="ml-auto font-mono text-[11px] tabular-nums opacity-70">
                {count}
              </span>
            </Link>

            <button
              type="button"
              aria-label={`${expanded ? "Collapse" : "Expand"} ${name} tools`}
              aria-expanded={expanded}
              onClick={onToggleExpand}
              className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-[4px] opacity-70 transition-opacity hover:bg-[var(--active)] hover:opacity-100"
            >
              {expanded ? (
                <ChevronDown className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />
              ) : (
                <ChevronRight className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />
              )}
            </button>
          </div>

          {expanded ? (
            <ul className="mt-1 ml-[18px] space-y-0.5 border-l border-[var(--edge)] pb-1 pl-2.5 pr-1">
              {quickLinks.map((quick) => (
                <li key={quick.href}>
                  <Link
                    href={quick.href}
                    prefetch={false}
                    className="block truncate rounded-[4px] px-2 py-1 text-[12px] font-medium text-[var(--ink-3)] no-underline hover:bg-[var(--hover)] hover:text-[var(--ink)]"
                  >
                    {quick.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href={href}
                  prefetch={false}
                  className="block rounded-[4px] px-2 py-1 text-[12px] font-bold text-[var(--ink-2)] no-underline hover:bg-[var(--hover)] hover:text-[var(--ink)]"
                >
                  All {count} →
                </Link>
              </li>
            </ul>
          ) : null}
        </div>
      )}
    </li>
  );
}

export function Sidebar() {
  const rawPathname = usePathname() ?? "/";
  const pathname = stripLocale(rawPathname);
  const hydrated = useHydrated();
  const { messages } = useLocale();
  const { preferences, toggleSidebarCollapsed } = usePreferences();
  const { favorites } = useFavorites();
  const collapsed = preferences.sidebarCollapsed;
  const [expandedCats, setExpandedCats] = useState<Partial<Record<ExpandableSectionId, boolean>>>(
    {}
  );

  const toggleCategoryExpand = (id: ExpandableSectionId, currentlyExpanded: boolean) => {
    setExpandedCats((prev) => ({ ...prev, [id]: !currentlyExpanded }));
  };

  const isActivePath = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <aside
      aria-label="Primary sidebar"
      data-collapsed={collapsed ? "true" : "false"}
      className={`sticky top-0 z-10 flex h-dvh shrink-0 flex-col border-r border-[var(--edge)] bg-[var(--paper-2)] transition-[width] duration-[var(--dur)] ease-[var(--ease)] max-md:hidden ${
        collapsed ? "w-[64px] items-center" : "w-[248px]"
      }`}
    >
      {/* Brand + Collapse Toggle */}
      <div
        className={`flex h-[56px] w-full shrink-0 items-center border-b border-[var(--edge)] ${
          collapsed ? "justify-center gap-1 px-1.5" : "justify-between px-3"
        }`}
      >
        <Link
          href="/"
          prefetch={false}
          aria-label={siteConfig.name}
          className="inline-flex items-center rounded-[var(--r-sm)] no-underline"
        >
          {collapsed ? <BrandMark size={28} /> : <Wordmark />}
        </Link>

        <Tooltip
          content={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          side="right"
        >
          <IconButton
            size="sm"
            variant="ghost"
            disabled={!hydrated}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-expanded={!collapsed}
            onClick={() => void toggleSidebarCollapsed()}
            className={collapsed ? "h-6 w-6" : ""}
          >
            {collapsed ? (
              <PanelLeftOpen className="h-4 w-4" strokeWidth={2.25} aria-hidden="true" />
            ) : (
              <PanelLeftClose className="h-4 w-4" strokeWidth={2.25} aria-hidden="true" />
            )}
          </IconButton>
        </Tooltip>
      </div>

      {/* Command Palette Search Trigger */}
      <div className={`w-full shrink-0 ${collapsed ? "flex justify-center pt-2 pb-1.5" : "px-3 pt-3 pb-2"}`}>
        {collapsed ? (
          <Tooltip content={messages.searchEverything} side="right">
            <button
              type="button"
              aria-label={messages.searchEverything}
              onClick={uiActions.openPalette}
              className="tactile inline-flex h-10 w-10 items-center justify-center rounded-[var(--r-sm)] text-[var(--ink-2)]"
            >
              <Search className="h-4 w-4" strokeWidth={2.25} aria-hidden="true" />
            </button>
          </Tooltip>
        ) : (
          <button
            type="button"
            onClick={uiActions.openPalette}
            className="field flex h-10 w-full items-center justify-between gap-2 px-2.5 text-[13px] font-medium text-[var(--ink-3)] hover:border-[var(--edge-strong)] hover:text-[var(--ink)]"
          >
            <span className="inline-flex items-center gap-2 truncate">
              <Search className="h-4 w-4 shrink-0" strokeWidth={2.25} aria-hidden="true" />
              <span className="truncate">{messages.searchEverything}</span>
            </span>
            <Kbd combo="mod+k" />
          </button>
        )}
      </div>

      {/* Primary Links + Categories */}
      <nav
        aria-label="Main navigation"
        className={`flex-1 overflow-y-auto ${
          collapsed ? "flex w-full flex-col items-center gap-0.5 px-1.5 py-0.5" : "space-y-4 px-2 py-1"
        }`}
      >
        {/* Home / Recent / Favorites */}
        <ul className={collapsed ? "flex flex-col items-center gap-0.5" : "space-y-0.5"}>
          <li>
            <Tooltip content={messages.home} side="right" disabled={!collapsed}>
              <Link
                href="/"
                prefetch={false}
                aria-current={isActivePath("/") ? "page" : undefined}
                className={`flex items-center rounded-[var(--r-sm)] font-semibold no-underline transition-colors ${
                  collapsed ? "h-8 w-9 justify-center" : "gap-2.5 px-2.5 py-2 text-[13.5px]"
                } ${
                  isActivePath("/")
                    ? "border border-[var(--edge)] bg-[var(--ink)] text-[var(--paper)] shadow-[var(--sh-sm)]"
                    : "border border-transparent text-[var(--ink-2)] hover:bg-[var(--hover)] hover:text-[var(--ink)]"
                }`}
              >
                <Home className="h-4 w-4 shrink-0" strokeWidth={2.25} aria-hidden="true" />
                {collapsed ? null : <span>{messages.home}</span>}
              </Link>
            </Tooltip>
          </li>

          <li>
            <Tooltip content={messages.recent} side="right" disabled={!collapsed}>
              <Link
                href="/recent/"
                prefetch={false}
                aria-current={isActivePath("/recent/") ? "page" : undefined}
                className={`flex items-center rounded-[var(--r-sm)] font-semibold no-underline transition-colors ${
                  collapsed ? "h-8 w-9 justify-center" : "gap-2.5 px-2.5 py-2 text-[13.5px]"
                } ${
                  isActivePath("/recent/")
                    ? "border border-[var(--edge)] bg-[var(--ink)] text-[var(--paper)] shadow-[var(--sh-sm)]"
                    : "border border-transparent text-[var(--ink-2)] hover:bg-[var(--hover)] hover:text-[var(--ink)]"
                }`}
              >
                <Clock className="h-4 w-4 shrink-0" strokeWidth={2.25} aria-hidden="true" />
                {collapsed ? null : <span>{messages.recent}</span>}
              </Link>
            </Tooltip>
          </li>

          <li>
            <Tooltip content={messages.favorites} side="right" disabled={!collapsed}>
              <Link
                href="/favorites/"
                prefetch={false}
                aria-current={isActivePath("/favorites/") ? "page" : undefined}
                className={`flex items-center rounded-[var(--r-sm)] font-semibold no-underline transition-colors ${
                  collapsed
                    ? "relative h-8 w-9 justify-center"
                    : "justify-between gap-2 px-2.5 py-2 text-[13.5px]"
                } ${
                  isActivePath("/favorites/")
                    ? "border border-[var(--edge)] bg-[var(--ink)] text-[var(--paper)] shadow-[var(--sh-sm)]"
                    : "border border-transparent text-[var(--ink-2)] hover:bg-[var(--hover)] hover:text-[var(--ink)]"
                }`}
              >
                <span className="inline-flex items-center gap-2.5">
                  <Star className="h-4 w-4 shrink-0" strokeWidth={2.25} aria-hidden="true" />
                  {collapsed ? null : <span>{messages.favorites}</span>}
                </span>
                {favorites.length > 0 ? (
                  <span
                    className={`font-mono text-[11px] tabular-nums ${
                      collapsed
                        ? "absolute top-1 right-1 rounded-full bg-[var(--ink)] px-1 text-[9px] text-[var(--paper)]"
                        : "rounded-full bg-[var(--surface-2)] px-1.5 py-0.5 text-[var(--ink-3)]"
                    }`}
                  >
                    {favorites.length}
                  </span>
                ) : null}
              </Link>
            </Tooltip>

            {!collapsed && favorites.length > 0 ? (
              <ul className="mt-0.5 space-y-0.5 pl-6">
                {favorites.slice(0, 5).map((fav) => {
                  const found = getTool(fav.toolId);
                  return (
                    <li key={fav.toolId}>
                      <Link
                        href={`/tools/${fav.toolId}/`}
                        prefetch={false}
                        className="block truncate rounded-[4px] px-2 py-1 text-[12px] font-medium text-[var(--ink-3)] no-underline hover:bg-[var(--hover)] hover:text-[var(--ink)]"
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

        {/* Tools Categories */}
        <div className={collapsed ? "w-full border-t border-[var(--edge)] pt-1.5" : ""}>
          {collapsed ? null : (
            <p className="px-2.5 pb-1.5 text-[12px] font-semibold text-[var(--ink-3)]">
              {messages.tools}
            </p>
          )}
          <ul className={collapsed ? "flex flex-col items-center gap-0.5" : "space-y-0.5"}>
            {CATEGORIES.map((cat) => {
              const href = categoryHref(cat.id);
              const active = isActivePath(href);
              const isExpanded = expandedCats[cat.id] ?? active;
              const careerActive = isActivePath(CAREER_PROMO.href);
              const careerExpanded = expandedCats.career ?? careerActive;

              return (
                <Fragment key={cat.id}>
                  <SidebarCategoryItem
                    id={cat.id}
                    name={cat.name}
                    href={href}
                    count={cat.count}
                    icon={cat.icon}
                    collapsed={collapsed}
                    active={active}
                    expanded={isExpanded}
                    onToggleExpand={() => toggleCategoryExpand(cat.id, isExpanded)}
                    quickLinks={(cat.quickLinks ?? []).map((q) => ({
                      name: q.name,
                      href: `/tools/${q.id}/`,
                    }))}
                  />

                  {cat.id === CAREER_AFTER ? (
                    <SidebarCategoryItem
                      id="career"
                      name={CAREER_PROMO.name}
                      href={CAREER_PROMO.href}
                      count={CAREER_PROMO.count}
                      icon={CAREER_PROMO.icon}
                      collapsed={collapsed}
                      active={careerActive}
                      expanded={careerExpanded}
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

      {/* Pinned Footer */}
      <div
        className={`w-full shrink-0 border-t border-[var(--edge)] ${
          collapsed ? "flex flex-col items-center gap-1 px-1.5 py-2" : "space-y-2.5 px-3 py-2.5"
        }`}
      >
        {collapsed ? (
          <div className="flex flex-col items-center gap-0.5">
            <Tooltip content={messages.contact} side="right">
              <Link
                href="/contact/"
                prefetch={false}
                aria-label={messages.contact}
                className="inline-flex h-7 w-7 items-center justify-center rounded-[var(--r-sm)] text-[var(--ink-3)] hover:bg-[var(--hover)] hover:text-[var(--ink)]"
              >
                <Mail className="h-3.5 w-3.5" strokeWidth={2.25} aria-hidden="true" />
              </Link>
            </Tooltip>
            <Tooltip content={messages.privacy} side="right">
              <Link
                href="/privacy/"
                prefetch={false}
                aria-label={messages.privacy}
                className="inline-flex h-7 w-7 items-center justify-center rounded-[var(--r-sm)] text-[var(--ink-3)] hover:bg-[var(--hover)] hover:text-[var(--ink)]"
              >
                <Shield className="h-3.5 w-3.5" strokeWidth={2.25} aria-hidden="true" />
              </Link>
            </Tooltip>
            <Tooltip content={messages.settings} side="right">
              <Link
                href="/settings/"
                prefetch={false}
                aria-label={messages.settings}
                className="inline-flex h-7 w-7 items-center justify-center rounded-[var(--r-sm)] text-[var(--ink-3)] hover:bg-[var(--hover)] hover:text-[var(--ink)]"
              >
                <Settings className="h-3.5 w-3.5" strokeWidth={2.25} aria-hidden="true" />
              </Link>
            </Tooltip>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between px-1 text-[12px] font-semibold text-[var(--ink-3)]">
              <Link href="/contact/" prefetch={false} className="no-underline hover:text-[var(--ink)]">
                {messages.contact}
              </Link>
              <Link href="/privacy/" prefetch={false} className="no-underline hover:text-[var(--ink)]">
                {messages.privacy}
              </Link>
              <Link href="/settings/" prefetch={false} className="no-underline hover:text-[var(--ink)]">
                {messages.settings}
              </Link>
            </div>
            <p className="px-1 text-[11px] font-medium text-[var(--ink-3)]">
              {siteConfig.copyright}
            </p>
          </>
        )}
      </div>
    </aside>
  );
}
