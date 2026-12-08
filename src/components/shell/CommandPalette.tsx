"use client";

import {
  Clock,
  CornerDownLeft,
  FileText,
  Home,
  Keyboard,
  Search,
  Settings,
  Shield,
  Star,
} from "lucide-react";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from "react";
import { Kbd } from "@/components/ui/Kbd";
import { Dialog } from "@/components/ui/Popover";
import { ToolIcon } from "@/components/ui/ToolIcon";
import { siteConfig } from "@/config/site";
import { formatBytes } from "@/lib/file/clipboard";
import { useUi } from "@/lib/hooks/useUi";
import {
  CAREER_PROMO,
  CATEGORIES,
  categoryHref,
  getCategory,
} from "@/lib/registry/categories";
import { allTools, getTool } from "@/lib/registry";
import { normalizeText, searchTools } from "@/lib/registry/search";
import type { CategoryId } from "@/lib/registry/types";
import { useFavorites } from "@/lib/storage/favorites";
import { useRecentFiles, useRecentTools } from "@/lib/storage/recents";

interface PaletteItem {
  id: string;
  section: string;
  label: string;
  hint: string;
  category?: CategoryId | "career";
  icon: ReactNode;
  kbd?: string;
  onSelect: () => void;
}

export function CommandPalette() {
  const router = useRouter();
  const { paletteOpen, closePalette, openShortcuts } = useUi();
  const { favorites } = useFavorites();
  const recentTools = useRecentTools();
  const recentFiles = useRecentFiles();

  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!paletteOpen) return;
    setQuery("");
    setActiveIndex(0);
    const id = requestAnimationFrame(() => inputRef.current?.focus());
    return () => cancelAnimationFrame(id);
  }, [paletteOpen]);

  const items = useMemo<PaletteItem[]>(() => {
    const go = (href: string) => {
      closePalette();
      router.push(href);
    };

    const navItems: PaletteItem[] = [
      {
        id: "nav-home",
        section: "Navigation",
        label: "Home",
        hint: "Universal dropzone & categories",
        icon: <Home className="h-4 w-4" strokeWidth={2.25} aria-hidden="true" />,
        onSelect: () => go("/"),
      },
      {
        id: "nav-recent",
        section: "Navigation",
        label: "Recent",
        hint: "Recently used tools & files",
        icon: <Clock className="h-4 w-4" strokeWidth={2.25} aria-hidden="true" />,
        onSelect: () => go("/recent/"),
      },
      {
        id: "nav-favorites",
        section: "Navigation",
        label: "Favorites",
        hint: "Starred tools",
        icon: <Star className="h-4 w-4" strokeWidth={2.25} aria-hidden="true" />,
        onSelect: () => go("/favorites/"),
      },
      {
        id: "nav-settings",
        section: "Navigation",
        label: "Settings",
        hint: "Theme & local storage preferences",
        icon: <Settings className="h-4 w-4" strokeWidth={2.25} aria-hidden="true" />,
        onSelect: () => go("/settings/"),
      },
      {
        id: "nav-privacy",
        section: "Navigation",
        label: "Privacy Center",
        hint: "Zero-upload architecture details",
        icon: <Shield className="h-4 w-4" strokeWidth={2.25} aria-hidden="true" />,
        onSelect: () => go("/privacy/"),
      },
      {
        id: "nav-shortcuts",
        section: "Navigation",
        label: "Keyboard shortcuts",
        hint: "View global shortcut directory",
        icon: <Keyboard className="h-4 w-4" strokeWidth={2.25} aria-hidden="true" />,
        kbd: "shift+?",
        onSelect: () => {
          closePalette();
          openShortcuts();
        },
      },
    ];

    const categoryItems: PaletteItem[] = [
      ...CATEGORIES.map((cat) => ({
        id: `cat-${cat.id}`,
        section: "Categories",
        label: cat.title,
        hint: `${cat.count} tools · ${cat.description}`,
        category: cat.id,
        icon: <ToolIcon icon={cat.icon} category={cat.id} size="sm" />,
        onSelect: () => go(categoryHref(cat.id)),
      })),
      {
        id: "cat-career",
        section: "Categories",
        label: CAREER_PROMO.name,
        hint: `${CAREER_PROMO.count} tool`,
        category: "career",
        icon: (
          <span
            data-cat="career"
            aria-hidden="true"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--r-sm)] border-[1.5px] border-[var(--edge)] bg-[var(--cat)] text-[var(--on-cat)]"
          >
            <CAREER_PROMO.icon className="h-4 w-4" strokeWidth={2.25} />
          </span>
        ),
        onSelect: () => go(CAREER_PROMO.href),
      },
    ];

    const registered = allTools();

    const normQuery = normalizeText(query);
    if (normQuery) {
      const matchedTools: PaletteItem[] = searchTools(query, registered).map((tool) => ({
        id: `tool-${tool.id}`,
        section: "Tools",
        label: tool.name,
        hint: `${getCategory(tool.category).name} · ${tool.description}`,
        category: tool.category,
        icon: <ToolIcon icon={tool.icon} category={tool.category} size="sm" />,
        onSelect: () => go(`/tools/${tool.id}/`),
      }));

      const matchedCats = categoryItems.filter((c) =>
        normalizeText(`${c.label} ${c.hint}`).includes(normQuery)
      );
      const matchedNav = navItems.filter((n) =>
        normalizeText(`${n.label} ${n.hint}`).includes(normQuery)
      );

      return [...matchedTools, ...matchedCats, ...matchedNav];
    }

    const list: PaletteItem[] = [];
    const seenToolIds = new Set<string>();

    for (const fav of favorites) {
      const tool = getTool(fav.toolId);
      if (!tool) continue;
      seenToolIds.add(tool.id);
      list.push({
        id: `fav-${tool.id}`,
        section: "Favorites",
        label: tool.name,
        hint: tool.description,
        category: tool.category,
        icon: <ToolIcon icon={tool.icon} category={tool.category} size="sm" />,
        onSelect: () => go(`/tools/${tool.id}/`),
      });
    }

    for (const rec of recentTools.slice(0, 5)) {
      const tool = getTool(rec.toolId);
      if (!tool) continue;
      seenToolIds.add(tool.id);
      list.push({
        id: `recent-${tool.id}`,
        section: "Recent",
        label: tool.name,
        hint: tool.description,
        category: tool.category,
        icon: <ToolIcon icon={tool.icon} category={tool.category} size="sm" />,
        onSelect: () => go(`/tools/${tool.id}/`),
      });
    }

    for (const file of recentFiles.slice(0, 4)) {
      list.push({
        id: `file-${file.id}`,
        section: "Recent files",
        label: file.name,
        hint: `${file.format.toUpperCase()} · ${formatBytes(file.size)}`,
        icon: <FileText className="h-4 w-4" strokeWidth={2.25} aria-hidden="true" />,
        onSelect: () => go("/recent/"),
      });
    }

    list.push(...categoryItems);

    for (const tool of registered) {
      if (seenToolIds.has(tool.id)) continue;
      list.push({
        id: `tool-${tool.id}`,
        section: "Tools",
        label: tool.name,
        hint: tool.description,
        category: tool.category,
        icon: <ToolIcon icon={tool.icon} category={tool.category} size="sm" />,
        onSelect: () => go(`/tools/${tool.id}/`),
      });
    }

    list.push(...navItems);
    return list;
  }, [closePalette, favorites, openShortcuts, query, recentFiles, recentTools, router]);

  const clampedIndex = items.length === 0 ? 0 : Math.min(activeIndex, items.length - 1);

  const onInputKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    if (items.length === 0) return;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((clampedIndex + 1) % items.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((clampedIndex - 1 + items.length) % items.length);
    } else if (event.key === "Home") {
      event.preventDefault();
      setActiveIndex(0);
    } else if (event.key === "End") {
      event.preventDefault();
      setActiveIndex(items.length - 1);
    } else if (event.key === "Enter") {
      event.preventDefault();
      items[clampedIndex]?.onSelect();
    }
  };

  let lastSection = "";

  return (
    <Dialog
      open={paletteOpen}
      onClose={closePalette}
      hideHeader
      title="Command palette"
      maxWidthClass="w-[min(94vw,720px)] mt-[11vh] mb-auto max-md:mt-3"
      className="overflow-hidden"
    >
      <div className="flex h-16 items-center gap-3 border-b border-[var(--edge)] px-5">
        <Search className="h-5 w-5 shrink-0 text-[var(--ink-3)]" strokeWidth={2.25} aria-hidden="true" />
        <input
          ref={inputRef}
          type="text"
          role="combobox"
          aria-expanded={paletteOpen}
          aria-controls="command-palette-listbox"
          aria-activedescendant={items[clampedIndex] ? `cp-opt-${items[clampedIndex]!.id}` : undefined}
          aria-label="Search tools, categories, recent files"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActiveIndex(0);
          }}
          onKeyDown={onInputKeyDown}
          placeholder="Search tools, categories, recent files…"
          className="min-w-0 flex-1 bg-transparent text-[17px] font-medium text-[var(--ink)] outline-none placeholder:text-[var(--ink-4)] md:text-[18px]"
        />
        <Kbd combo="esc" />
      </div>

      <div
        id="command-palette-listbox"
        role="listbox"
        aria-label="Search results"
        className="max-h-[min(60vh,460px)] overflow-y-auto p-2"
      >
        {items.length === 0 ? (
          <div className="stripes rounded-[var(--r)] border border-[var(--edge)] p-8 text-center">
            <p className="text-[14px] font-bold text-[var(--ink)]">
              No matches for &ldquo;{query}&rdquo;
            </p>
            <p className="mt-1 text-[12.5px] text-[var(--ink-3)]">
              Try a category name like Developer, Data, Security, or Settings.
            </p>
          </div>
        ) : (
          items.map((item, idx) => {
            const showHeader = item.section !== lastSection;
            lastSection = item.section;
            const active = idx === clampedIndex;

            return (
              <div key={item.id}>
                {showHeader ? (
                  <div className="flex items-center gap-1.5 px-2.5 pt-2.5 pb-1 text-[11px] font-bold uppercase tracking-[0.04em] text-[var(--ink-3)]">
                    {item.section === "Favorites" ? (
                      <Star className="h-3 w-3" strokeWidth={2.5} aria-hidden="true" />
                    ) : null}
                    <span>{item.section}</span>
                  </div>
                ) : null}
                <button
                  id={`cp-opt-${item.id}`}
                  type="button"
                  role="option"
                  aria-selected={active}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={item.onSelect}
                  className={`flex h-12 w-full items-center gap-3 rounded-[var(--r-sm)] border-2 px-2.5 text-left ${
                    active
                      ? "border-[var(--edge)] bg-[var(--yellow)] text-[var(--on-cat)]"
                      : "border-transparent text-[var(--ink)] hover:bg-[var(--hover)]"
                  }`}
                >
                  <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center">
                    {item.icon}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[14.5px] font-bold leading-tight">
                      {item.label}
                    </span>
                    <span
                      className={`block truncate text-[12px] ${
                        active ? "text-[var(--on-cat)] opacity-75" : "text-[var(--ink-3)]"
                      }`}
                    >
                      {item.hint}
                    </span>
                  </span>
                  {item.kbd ? (
                    <Kbd combo={item.kbd} />
                  ) : active ? (
                    <CornerDownLeft className="h-4 w-4 shrink-0" strokeWidth={2.5} aria-hidden="true" />
                  ) : null}
                </button>
              </div>
            );
          })
        )}
      </div>

      <div className="flex h-11 items-center justify-between border-t border-[var(--edge)] bg-[var(--surface-2)] px-5 text-[12px] font-semibold text-[var(--ink-3)]">
        <div className="flex items-center gap-3">
          <span>↑ ↓ navigate</span>
          <span>↵ open</span>
        </div>
        <span className="local-note">{siteConfig.totalPlatformTools} tools · runs locally</span>
      </div>
    </Dialog>
  );
}
