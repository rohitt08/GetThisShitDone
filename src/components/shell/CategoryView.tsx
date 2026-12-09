"use client";

import { Search, X } from "lucide-react";
import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { Kbd } from "@/components/ui/Kbd";
import { Chip } from "@/components/ui/Toggle";
import { toast } from "@/components/ui/Toaster";
import { ToolCard } from "@/components/ui/ToolCard";
import { useHotkey } from "@/lib/hooks/useHotkey";
import {
  featuredInCategory,
  POPULAR,
  popularTools,
  toolsInCategory,
  topAcceptKindsInCategory,
} from "@/lib/registry";
import {
  CATEGORIES,
  categoryHref,
  categoryIndex,
  FILE_KIND_LABEL,
  getCategory,
} from "@/lib/registry/categories";
import { searchTools } from "@/lib/registry/search";
import type { CategoryId, FileKind } from "@/lib/registry/types";
import { useFavorites } from "@/lib/storage/favorites";
import { useRecentTools } from "@/lib/storage/recents";
import { DesktopBreadcrumbBar } from "./AppShell";
import { MobileCategoryStrip } from "./MobileCategoryStrip";

export type SortMode = "recommended" | "popular" | "recent" | "az";

export interface CategoryViewProps {
  categoryId: CategoryId;
}

export function CategoryView({ categoryId }: CategoryViewProps) {
  const category = getCategory(categoryId);
  const catIdx = categoryIndex(categoryId);
  const HeroIcon = category.icon;

  const allCategoryTools = useMemo(() => toolsInCategory(categoryId), [categoryId]);
  const featured = useMemo(() => featuredInCategory(categoryId), [categoryId]);
  const popular = useMemo(() => popularTools(categoryId, 8), [categoryId]);
  const topAcceptKinds = useMemo(
    () => topAcceptKindsInCategory(categoryId, 6),
    [categoryId]
  );

  const { isFavorite, toggleFavorite } = useFavorites();
  const recentTools = useRecentTools();

  const [query, setQuery] = useState("");
  const [sortMode, setSortMode] = useState<SortMode>("recommended");
  const [selectedKind, setSelectedKind] = useState<
    "all" | Exclude<FileKind, "unknown" | "any">
  >("all");
  const searchInputRef = useRef<HTMLInputElement>(null);

  useHotkey("/", () => {
    searchInputRef.current?.focus();
    searchInputRef.current?.select();
  });

  const handleToggleFavorite = async (toolId: string) => {
    const added = await toggleFavorite(toolId);
    toast(added ? "Added to favorites" : "Removed from favorites");
  };

  const isFiltering = query.trim().length > 0 || selectedKind !== "all";

  const filteredTools = useMemo(() => {
    let base = allCategoryTools;

    if (selectedKind !== "all") {
      base = base.filter((tool) => tool.accepts?.includes(selectedKind));
    }

    if (query.trim()) {
      return searchTools(query, base);
    }

    const sorted = [...base];
    if (sortMode === "az") {
      sorted.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortMode === "popular") {
      const popRank = new Map(POPULAR.map((id, idx) => [id, idx]));
      sorted.sort((a, b) => {
        const ra = popRank.get(a.id) ?? Number.MAX_SAFE_INTEGER;
        const rb = popRank.get(b.id) ?? Number.MAX_SAFE_INTEGER;
        if (ra !== rb) return ra - rb;
        return (b.priority ?? 0) - (a.priority ?? 0);
      });
    } else if (sortMode === "recent") {
      const recentMap = new Map(recentTools.map((r) => [r.toolId, r.usedAt]));
      sorted.sort((a, b) => {
        const ta = recentMap.get(a.id) ?? 0;
        const tb = recentMap.get(b.id) ?? 0;
        if (tb !== ta) return tb - ta;
        return (b.priority ?? 0) - (a.priority ?? 0);
      });
    }
    return sorted;
  }, [allCategoryTools, query, recentTools, selectedKind, sortMode]);

  const eyebrow = `${String(catIdx + 1).padStart(2, "0")} / ${String(
    CATEGORIES.length
  ).padStart(2, "0")} · ${category.name}`;
  const otherCategories = CATEGORIES.filter((c) => c.id !== categoryId);

  return (
    <div data-cat={categoryId} className="flex flex-col">
      <DesktopBreadcrumbBar backHref="/" backLabel="Home" eyebrow={eyebrow} />

      <div className="mx-auto w-full max-w-[1320px] px-4 py-5 md:px-10 md:py-8">
        <MobileCategoryStrip activeCategory={categoryId} />

        {/* Hero Banner */}
        <section
          aria-label={category.title}
          className="card relative overflow-hidden p-6 md:p-10"
          style={{
            backgroundColor: "color-mix(in srgb, var(--cat) 30%, var(--surface))",
          }}
        >
          <HeroIcon
            aria-hidden="true"
            className="pointer-events-none absolute -right-6 -bottom-10 h-44 w-44 text-[var(--ink)] opacity-[0.07] md:h-72 md:w-72"
            strokeWidth={1.75}
          />

          <div className="relative z-10 flex flex-col gap-4">
            <div className="inline-flex items-center gap-2 text-[12.5px] font-semibold text-[var(--ink-2)]">
              <span className="rounded-[4px] border border-[var(--edge-strong)] bg-[var(--surface)] px-1.5 py-0.5 font-mono text-[11px] font-bold text-[var(--ink)]">
                {String(catIdx + 1).padStart(2, "0")}
              </span>
              <span>Category</span>
            </div>

            <h1 className="text-[48px] font-extrabold leading-[0.95] tracking-[-0.04em] text-[var(--ink)] md:text-[64px] lg:text-[80px]">
              {category.title}
            </h1>

            <p className="max-w-2xl text-[17px] font-medium leading-snug text-[var(--ink-2)] md:text-[19px]">
              {category.description}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <span className="inline-flex items-center rounded-[var(--r-sm)] bg-[var(--ink)] px-3 py-1.5 text-[13px] font-semibold text-[var(--paper)]">
                {allCategoryTools.length} tools
              </span>
              <span className="local-note">Everything runs locally</span>
            </div>
          </div>
        </section>

        {/* Featured Section (hidden while searching or filtering by type) */}
        {!isFiltering && featured.length > 0 ? (
          <section className="mt-12" aria-labelledby="cat-featured-heading">
            <div className="mb-4 flex items-center gap-4">
              <h2
                id="cat-featured-heading"
                className="text-[24px] font-extrabold leading-none tracking-[-0.03em] text-[var(--ink)]"
              >
                Featured
              </h2>
              <span aria-hidden="true" className="h-px flex-1 bg-[var(--edge)]" />
            </div>

            <div
              className={`grid grid-cols-1 gap-5 ${
                featured.length === 2
                  ? "md:grid-cols-2"
                  : featured.length >= 4
                    ? "md:grid-cols-2 lg:grid-cols-4"
                    : "md:grid-cols-[1.3fr_1fr_1fr]"
              }`}
            >
              {featured.map((tool) => (
                <ToolCard
                  key={tool.id}
                  tool={tool}
                  variant="feature"
                  favorited={isFavorite(tool.id)}
                  onToggleFavorite={(id) => void handleToggleFavorite(id)}
                />
              ))}
            </div>
          </section>
        ) : null}

        {/* Popular Section (hidden while searching or filtering by type) */}
        {!isFiltering && popular.length > 0 ? (
          <section className="mt-12" aria-labelledby="cat-popular-heading">
            <div className="mb-4 flex items-center gap-4">
              <h2
                id="cat-popular-heading"
                className="text-[24px] font-extrabold leading-none tracking-[-0.03em] text-[var(--ink)]"
              >
                Popular
              </h2>
              <span aria-hidden="true" className="h-px flex-1 bg-[var(--edge)]" />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {popular.map((tool) => (
                <ToolCard
                  key={tool.id}
                  tool={tool}
                  variant="compact"
                  favorited={isFavorite(tool.id)}
                  onToggleFavorite={(id) => void handleToggleFavorite(id)}
                />
              ))}
            </div>
          </section>
        ) : null}

        {/* All Tools Directory + Filter / Sort Controls */}
        <section className="mt-12" aria-labelledby="cat-all-heading">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
            <div className="flex flex-1 items-center gap-4">
              <h2
                id="cat-all-heading"
                className="text-[24px] font-extrabold leading-none tracking-[-0.03em] text-[var(--ink)]"
              >
                All {category.name} tools
              </h2>
              <span aria-hidden="true" className="h-px flex-1 bg-[var(--edge)]" />
            </div>

            <div className="field flex h-10 w-full items-center gap-2 px-3 sm:w-72">
              <Search
                className="h-4 w-4 shrink-0 text-[var(--ink-3)]"
                strokeWidth={2.25}
                aria-hidden="true"
              />
              <input
                ref={searchInputRef}
                id="cat-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={`Filter ${allCategoryTools.length} tools`}
                aria-label={`Filter ${category.title}`}
                className="min-w-0 flex-1 bg-transparent text-[13.5px] text-[var(--ink)] outline-none placeholder:text-[var(--ink-4)]"
              />
              {query ? (
                <button
                  type="button"
                  aria-label="Clear filter"
                  onClick={() => {
                    setQuery("");
                    searchInputRef.current?.focus();
                  }}
                  className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-[var(--r-sm)] text-[var(--ink-3)] hover:bg-[var(--hover)] hover:text-[var(--ink)]"
                >
                  <X className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />
                </button>
              ) : (
                <Kbd combo="/" />
              )}
            </div>
          </div>

          {/* Sort Bar */}
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <span className="label mr-1">Sort</span>
            {(
              [
                { id: "recommended", label: "Recommended" },
                { id: "popular", label: "Popular" },
                { id: "recent", label: "Recently used" },
                { id: "az", label: "A–Z" },
              ] as const
            ).map((option) => (
              <Chip
                key={option.id}
                active={sortMode === option.id}
                onClick={() => setSortMode(option.id)}
              >
                {option.label}
              </Chip>
            ))}
          </div>

          {/* Works with Type Filter Bar */}
          <div className="mb-5 flex flex-wrap items-center gap-2">
            <Chip
              active={selectedKind === "all"}
              count={allCategoryTools.length}
              onClick={() => setSelectedKind("all")}
            >
              All
            </Chip>
            {topAcceptKinds.map(({ kind, count }) => (
              <Chip
                key={kind}
                active={selectedKind === kind}
                count={count}
                onClick={() =>
                  setSelectedKind((prev) => (prev === kind ? "all" : kind))
                }
              >
                Works with {FILE_KIND_LABEL[kind]}
              </Chip>
            ))}
          </div>

          {/* Tool Grid or Empty State */}
          {filteredTools.length === 0 ? (
            <div className="card-flat stripes p-8 text-center">
              <p className="text-[16px] font-bold text-[var(--ink)]">
                No tools match &ldquo;{query.trim() || selectedKind}&rdquo;
              </p>
              <p className="mt-1.5 text-[13.5px] text-[var(--ink-3)]">
                Try a different word, or search everything with ⌘K.
              </p>
              <div className="mt-4">
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setSelectedKind("all");
                  }}
                  className="chip"
                >
                  Clear filters
                </button>
              </div>
            </div>
          ) : (
            <div
              data-testid="category-tools-grid"
              className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
            >
              {filteredTools.map((tool) => (
                <ToolCard
                  key={tool.id}
                  tool={tool}
                  variant="standard"
                  favorited={isFavorite(tool.id)}
                  onToggleFavorite={(id) => void handleToggleFavorite(id)}
                />
              ))}
            </div>
          )}
        </section>

        {/* Other Categories Footer Strip */}
        <footer className="mt-16 border-t border-[var(--edge)] pt-6">
          <p className="label mb-3">Other categories</p>
          <div className="flex flex-wrap items-center gap-2">
            {otherCategories.map((cat) => {
              const Icon = cat.icon;
              return (
                <Link
                  key={cat.id}
                  href={categoryHref(cat.id)}
                  prefetch={false}
                  data-cat={cat.id}
                  className="chip no-underline"
                >
                  <span
                    aria-hidden="true"
                    className="inline-flex h-5 w-5 items-center justify-center rounded-[4px] border border-[var(--edge)] bg-[var(--cat)] text-[var(--on-cat)]"
                  >
                    <Icon className="h-3 w-3" strokeWidth={2.5} />
                  </span>
                  <span>{cat.name}</span>
                </Link>
              );
            })}
          </div>
        </footer>
      </div>
    </div>
  );
}
