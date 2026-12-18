"use client";

import {
  Clock,
  CornerDownLeft,
  FileText,
  Home,
  Info,
  Keyboard,
  Mail,
  Scale,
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
import { Kbd } from "@frontend/components/Kbd";
import { Dialog } from "@frontend/components/Popover";
import { ToolIcon } from "@frontend/components/ToolIcon";
import { allTools, getTool, POPULAR, TOOL_COUNT } from "@backend/catalog";
import {
  CAREER_PROMO,
  CATEGORIES,
  categoryHref,
  getCategory,
} from "@backend/catalog/categories";
import { normalizeText, searchTools } from "@backend/catalog/search";
import type { CategoryId } from "@backend/catalog/types";
import { useUi } from "@frontend/hooks/useUi";
import { useFavorites } from "@backend/storage/favorites";
import { formatBytes } from "@backend/files/clipboard";
import { useRecentFiles, useRecentTools } from "@backend/storage/recents";

const MAX_IDLE_TOOLS = 24;
const MAX_SEARCH_RESULTS = 60;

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
  const { paletteOpen } = useUi();
  if (!paletteOpen) return null;
  return <OpenCommandPalette />;
}

function OpenCommandPalette() {
  const router = useRouter();
  const { closePalette, openShortcuts } = useUi();
  const { favorites } = useFavorites();
  const recentTools = useRecentTools();
  const recentFiles = useRecentFiles();

  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const keyboardNavRef = useRef(false);

  useEffect(() => {
    const id = requestAnimationFrame(() => inputRef.current?.focus());
    return () => cancelAnimationFrame(id);
  }, []);

  const { items, truncatedCount } = useMemo<{
    items: PaletteItem[];
    truncatedCount: number;
  }>(() => {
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
        icon: <Home className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />,
        onSelect: () => go("/"),
      },
      {
        id: "nav-recent",
        section: "Navigation",
        label: "Recent",
        hint: "Recently used tools & files",
        icon: <Clock className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />,
        onSelect: () => go("/recent/"),
      },
      {
        id: "nav-favorites",
        section: "Navigation",
        label: "Favorites",
        hint: "Starred tools",
        icon: <Star className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />,
        onSelect: () => go("/favorites/"),
      },
      {
        id: "nav-settings",
        section: "Navigation",
        label: "Settings",
        hint: "Theme & local storage preferences",
        icon: <Settings className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />,
        onSelect: () => go("/settings/"),
      },
      {
        id: "nav-about",
        section: "Navigation",
        label: "About",
        hint: "Local-first architecture and principles",
        icon: <Info className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />,
        onSelect: () => go("/about/"),
      },
      {
        id: "nav-privacy",
        section: "Navigation",
        label: "Privacy Center",
        hint: "Zero-upload architecture details",
        icon: <Shield className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />,
        onSelect: () => go("/privacy/"),
      },
      {
        id: "nav-terms",
        section: "Navigation",
        label: "Terms of Use",
        hint: "Disclaimers and usage policies",
        icon: <Scale className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />,
        onSelect: () => go("/terms/"),
      },
      {
        id: "nav-contact",
        section: "Navigation",
        label: "Contact",
        hint: "Bug reports and tool requests",
        icon: <Mail className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />,
        onSelect: () => go("/contact/"),
      },
      {
        id: "nav-shortcuts",
        section: "Navigation",
        label: "Keyboard shortcuts",
        hint: "View global shortcut directory",
        icon: <Keyboard className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />,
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
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--r)] border border-[var(--edge-strong)] bg-[var(--paper)] text-[var(--ink)]"
          >
            <CAREER_PROMO.icon className="h-4 w-4" strokeWidth={1.75} />
          </span>
        ),
        onSelect: () => go(CAREER_PROMO.href),
      },
    ];

    const registered = allTools();
    const normQuery = normalizeText(query);

    if (normQuery) {
      const matched = searchTools(query, registered);
      const matchedTools: PaletteItem[] = matched
        .slice(0, MAX_SEARCH_RESULTS)
        .map((tool) => ({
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

      return {
        items: [...matchedTools, ...matchedCats, ...matchedNav],
        truncatedCount: Math.max(0, matched.length - MAX_SEARCH_RESULTS),
      };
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
        icon: <FileText className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />,
        onSelect: () => go("/recent/"),
      });
    }

    list.push(...categoryItems);

    let addedPopular = 0;
    for (const slug of POPULAR) {
      if (addedPopular >= MAX_IDLE_TOOLS) break;
      const tool = getTool(slug);
      if (!tool || seenToolIds.has(tool.id)) continue;
      seenToolIds.add(tool.id);
      addedPopular += 1;
      list.push({
        id: `tool-${tool.id}`,
        section: "Popular tools",
        label: tool.name,
        hint: tool.description,
        category: tool.category,
        icon: <ToolIcon icon={tool.icon} category={tool.category} size="sm" />,
        onSelect: () => go(`/tools/${tool.id}/`),
      });
    }

    list.push(...navItems);
    return { items: list, truncatedCount: 0 };
  }, [closePalette, favorites, openShortcuts, query, recentFiles, recentTools, router]);

  const clampedIndex = items.length === 0 ? 0 : Math.min(activeIndex, items.length - 1);
  const activeItem = items[clampedIndex];

  useEffect(() => {
    if (!keyboardNavRef.current || !activeItem) return;
    keyboardNavRef.current = false;
    const el = document.getElementById(`cp-opt-${activeItem.id}`);
    el?.scrollIntoView?.({ block: "nearest" });
  }, [activeItem, clampedIndex]);

  const groupedSections = useMemo(() => {
    const groups: Array<{ section: string; entries: Array<{ item: PaletteItem; flatIdx: number }> }> = [];
    for (let i = 0; i < items.length; i += 1) {
      const item = items[i]!;
      const last = groups[groups.length - 1];
      if (!last || last.section !== item.section) {
        groups.push({ section: item.section, entries: [{ item, flatIdx: i }] });
      } else {
        last.entries.push({ item, flatIdx: i });
      }
    }
    return groups;
  }, [items]);

  const onInputKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    if (items.length === 0) return;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      keyboardNavRef.current = true;
      setActiveIndex((clampedIndex + 1) % items.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      keyboardNavRef.current = true;
      setActiveIndex((clampedIndex - 1 + items.length) % items.length);
    } else if (event.key === "Home") {
      event.preventDefault();
      keyboardNavRef.current = true;
      setActiveIndex(0);
    } else if (event.key === "End") {
      event.preventDefault();
      keyboardNavRef.current = true;
      setActiveIndex(items.length - 1);
    } else if (event.key === "Enter") {
      event.preventDefault();
      activeItem?.onSelect();
    }
  };

  return (
    <Dialog
      open
      onClose={closePalette}
      hideHeader
      title="Command palette"
      maxWidthClass="w-[min(94vw,720px)] mt-[11vh] mb-auto max-md:mt-3"
      className="overflow-hidden"
    >
      <div className="flex h-14 items-center gap-3 border-b border-[var(--edge)] bg-[var(--field)] px-4">
        <Search className="h-5 w-5 shrink-0 text-[var(--ink-3)]" strokeWidth={1.75} aria-hidden="true" />
        <input
          ref={inputRef}
          type="text"
          role="combobox"
          aria-expanded
          aria-controls="command-palette-listbox"
          aria-activedescendant={activeItem ? `cp-opt-${activeItem.id}` : undefined}
          aria-label="Search tools, categories, recent files"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActiveIndex(0);
          }}
          onKeyDown={onInputKeyDown}
          placeholder="Search tools, categories, recent files…"
          className="min-w-0 flex-1 bg-transparent text-[15px] font-medium text-[var(--ink)] outline-none placeholder:text-[var(--ink-4)]"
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
          <div className="studio-card p-8 text-center">
            <p className="font-display text-[14px] font-semibold text-[var(--ink)]">
              No matches for &ldquo;{query}&rdquo;
            </p>
            <p className="mt-1 text-[12.5px] text-[var(--ink-3)]">
              Try a category name like Developer, Data, Security, or Settings.
            </p>
          </div>
        ) : (
          groupedSections.map((group) => {
            const groupId = `cp-group-${group.section.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
            return (
              <div key={group.section} role="group" aria-labelledby={groupId}>
                <div
                  id={groupId}
                  className="label flex items-center gap-1.5 px-2.5 pt-2.5 pb-1"
                >
                  {group.section === "Favorites" ? (
                    <Star className="h-3 w-3" strokeWidth={1.75} aria-hidden="true" />
                  ) : null}
                  <span>{group.section}</span>
                </div>
                {group.entries.map(({ item, flatIdx }) => {
                  const active = flatIdx === clampedIndex;
                  return (
                    <button
                      key={item.id}
                      id={`cp-opt-${item.id}`}
                      type="button"
                      role="option"
                      aria-selected={active}
                      onMouseEnter={() => setActiveIndex(flatIdx)}
                      onClick={item.onSelect}
                      className={`flex h-12 w-full items-center gap-3 rounded-[var(--r)] border px-2.5 text-start transition-colors ${
                        active
                          ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]"
                          : "border-transparent text-[var(--ink)] hover:bg-[var(--surface-2)]"
                      }`}
                    >
                      <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center">
                        {item.icon}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-display text-[14px] font-semibold leading-tight">
                          {item.label}
                        </span>
                        <span
                          className={`block truncate text-[12px] ${
                            active ? "text-[var(--accent-fg)] opacity-85" : "text-[var(--ink-3)]"
                          }`}
                        >
                          {item.hint}
                        </span>
                      </span>
                      {item.kbd ? (
                        <Kbd combo={item.kbd} />
                      ) : active ? (
                        <CornerDownLeft className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                      ) : null}
                    </button>
                  );
                })}
              </div>
            );
          })
        )}
        {truncatedCount > 0 ? (
          <p className="px-3 py-2 text-center font-mono text-[11px] text-[var(--ink-3)]">
            Showing top {MAX_SEARCH_RESULTS} tool matches (+{truncatedCount} more — refine your query)
          </p>
        ) : null}
      </div>

      <div className="flex h-10 items-center justify-between border-t border-[var(--edge)] bg-[var(--surface-2)] px-4 text-[12px] font-medium text-[var(--ink-3)]">
        <div className="flex items-center gap-3">
          <span>↑ ↓ navigate</span>
          <span>↵ open</span>
        </div>
        <span className="local-note">{TOOL_COUNT} tools · runs locally</span>
      </div>
    </Dialog>
  );
}
