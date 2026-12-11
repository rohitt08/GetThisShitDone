"use client";

import { Search, X } from "lucide-react";
import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { Kbd } from "@frontend/components/Kbd";
import { Chip } from "@frontend/components/Toggle";
import { toast } from "@frontend/components/Toaster";
import { ToolCard } from "@frontend/components/ToolCard";
import { useHotkey } from "@frontend/hooks/useHotkey";
import {
  featuredInCategory,
  POPULAR,
  popularTools,
  toolsInCategory,
  topAcceptKindsInCategory,
} from "@backend/catalog";
import {
  CATEGORIES,
  categoryHref,
  categoryIndex,
  FILE_KIND_LABEL,
  getCategory,
} from "@backend/catalog/categories";
import { searchTools } from "@backend/catalog/search";
import type { CategoryId, FileKind } from "@backend/catalog/types";
import { useFavorites } from "@backend/storage/favorites";
import { useRecentTools } from "@backend/storage/recents";
import { DesktopBreadcrumbBar } from "./AppShell";
import { MobileCategoryStrip } from "./MobileCategoryStrip";

export type SortMode = "recommended" | "popular" | "recent" | "az";

export interface CategoryViewProps {
  categoryId: CategoryId;
}

export function CategoryView({ categoryId }: CategoryViewProps) {
  const category = getCategory(categoryId);
  const catIdx = categoryIndex(categoryId);
  const CategoryIcon = category.icon;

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

      <div className="mx-auto w-full max-w-[1280px] px-4 py-6 sm:px-6 lg:px-8">
        <MobileCategoryStrip activeCategory={categoryId} />

        {/* Compact Left-Aligned Functional Header */}
        <section
          aria-label={category.title}
          className="studio-panel flex flex-col gap-4 p-5 md:flex-row md:items-end md:justify-between md:p-6"
        >
          <div className="min-w-0 flex-1 space-y-2.5">
            <div className="flex flex-wrap items-center gap-2 text-[12px] font-medium text-[var(--ink-3)]">
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-[var(--r-xs)] border border-[var(--edge-strong)] bg-[var(--paper)] text-[var(--accent-ink)]">
                <CategoryIcon className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              </span>
              <span className="font-mono text-[11px] font-medium">
                {String(catIdx + 1).padStart(2, "0")} / {String(CATEGORIES.length).padStart(2, "0")}
              </span>
              <span aria-hidden="true">·</span>
              <span className="rounded-[var(--r-xs)] border border-[var(--edge-strong)] bg-[var(--paper)] px-2 py-0.5 font-mono text-[11px] font-medium text-[var(--ink)]">
                {allCategoryTools.length} tools
              </span>
              <span className="local-note">Everything runs locally</span>
            </div>

            <h1 className="font-display text-[28px] font-bold leading-tight tracking-[-0.025em] text-[var(--ink)] md:text-[34px]">
              {category.title}
            </h1>

            <p className="max-w-2xl text-[14.5px] leading-relaxed text-[var(--ink-2)]">
              {category.description}
            </p>
          </div>

          <div className="w-full shrink-0 md:w-80">
            <div className="field flex h-10 w-full items-center gap-2 px-3">
              <Search
                className="h-4 w-4 shrink-0 text-[var(--ink-3)]"
                strokeWidth={1.75}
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
                  className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-[var(--r)] text-[var(--ink-3)] hover:bg-[var(--surface-2)] hover:text-[var(--ink)]"
                >
                  <X className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                </button>
              ) : (
                <Kbd combo="/" />
              )}
            </div>
          </div>
        </section>

        {/* Featured Section */}
        {!isFiltering && featured.length > 0 ? (
          <section className="mt-8" aria-labelledby="cat-featured-heading">
            <div className="mb-4 flex items-center justify-between gap-4">
              <h2
                id="cat-featured-heading"
                className="font-display text-[20px] font-bold tracking-[-0.02em] text-[var(--ink)]"
              >
                Featured
              </h2>
              <span className="h-px flex-1 bg-[var(--edge)]" aria-hidden="true" />
            </div>

            <div
              className={`grid grid-cols-1 gap-4 ${
                featured.length === 2
                  ? "md:grid-cols-2"
                  : featured.length >= 4
                    ? "md:grid-cols-2 lg:grid-cols-4"
                    : "md:grid-cols-3"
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

        {/* Popular Section */}
        {!isFiltering && popular.length > 0 ? (
          <section className="mt-8" aria-labelledby="cat-popular-heading">
            <div className="mb-4 flex items-center justify-between gap-4">
              <h2
                id="cat-popular-heading"
                className="font-display text-[20px] font-bold tracking-[-0.02em] text-[var(--ink)]"
              >
                Popular
              </h2>
              <span className="h-px flex-1 bg-[var(--edge)]" aria-hidden="true" />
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
        <section className="mt-8" aria-labelledby="cat-all-heading">
          <div className="mb-4 flex items-center justify-between gap-4">
            <h2
              id="cat-all-heading"
              className="font-display text-[20px] font-bold tracking-[-0.02em] text-[var(--ink)]"
            >
              All {category.name} tools
            </h2>
            <span className="h-px flex-1 bg-[var(--edge)]" aria-hidden="true" />
            <span className="font-mono text-[12px] text-[var(--ink-3)]">
              {filteredTools.length} shown
            </span>
          </div>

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

          {filteredTools.length === 0 ? (
            <div className="studio-card p-8 text-center">
              <p className="font-display text-[16px] font-bold text-[var(--ink)]">
                No tools match &ldquo;{query.trim() || selectedKind}&rdquo;
              </p>
              <p className="mt-1.5 text-[13.5px] text-[var(--ink-3)]">
                Try a different keyword, or search everything with ⌘K.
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
              className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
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
        <section className="mt-12 border-t border-[var(--edge)] pt-6" aria-label="Other categories">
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
                  <Icon className="h-3.5 w-3.5 text-[var(--ink-2)]" strokeWidth={1.75} aria-hidden="true" />
                  <span>{cat.name}</span>
                </Link>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
