"use client";

import { Star, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { DesktopBreadcrumbBar } from "@frontend/layout/AppShell";
import { Button } from "@frontend/components/Button";
import { ConfirmDialog } from "@frontend/components/Popover";
import { toast } from "@frontend/components/Toaster";
import { ToolCard } from "@frontend/components/ToolCard";
import { getTool } from "@backend/catalog";
import type { ToolMetadata } from "@backend/catalog/types";
import { useFavorites } from "@backend/storage/favorites";

export function FavoritesClient() {
  const { favorites, toggleFavorite, clearFavorites } = useFavorites();
  const [confirmOpen, setConfirmOpen] = useState(false);

  const tools = favorites
    .map((f) => getTool(f.toolId))
    .filter((t): t is ToolMetadata => Boolean(t));

  return (
    <div className="flex flex-col">
      <DesktopBreadcrumbBar backHref="/" backLabel="Home" eyebrow="Favorites" />

      <div className="mx-auto w-full max-w-[1280px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--edge)] pb-5">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5">
              <h1 className="font-display text-[28px] font-bold tracking-[-0.025em] text-[var(--ink)] md:text-[32px]">
                Favorites
              </h1>
              <span className="rounded-[var(--r-xs)] border border-[var(--edge-strong)] bg-[var(--surface)] px-2 py-0.5 font-mono text-[12px] font-medium text-[var(--ink)]">
                {tools.length}
              </span>
            </div>
            <p className="text-[14px] text-[var(--ink-3)]">
              Starred tools stay pinned here and inside your navigation directory across sessions.
            </p>
          </div>

          {tools.length > 0 ? (
            <Button
              size="sm"
              variant="secondary"
              leftIcon={<Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />}
              onClick={() => setConfirmOpen(true)}
            >
              Clear favorites
            </Button>
          ) : null}
        </div>

        {tools.length === 0 ? (
          <div className="studio-card mt-8 flex flex-col items-center p-10 text-center">
            <span
              aria-hidden="true"
              className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-[var(--r)] border border-[var(--edge-strong)] bg-[var(--paper)] text-[var(--ink-3)]"
            >
              <Star className="h-5 w-5" strokeWidth={1.75} />
            </span>
            <p className="font-display text-[16px] font-bold text-[var(--ink)]">No favorite tools yet</p>
            <p className="mt-1 max-w-md text-[13.5px] text-[var(--ink-3)]">
              Click the star on any tool card or inside a tool header to pin it here.
            </p>
            <Link
              href="/"
              className="mt-5 inline-flex h-9 items-center rounded-[var(--r)] border border-[var(--accent)] bg-[var(--accent)] px-4 text-[13px] font-semibold text-[var(--accent-fg)] no-underline hover:bg-[var(--accent-hover)]"
            >
              Explore toolbox
            </Link>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {tools.map((tool) => (
              <ToolCard
                key={tool.id}
                tool={tool}
                variant="standard"
                favorited
                onToggleFavorite={(id) => {
                  void toggleFavorite(id).then(() => toast("Removed from favorites"));
                }}
              />
            ))}
          </div>
        )}
      </div>

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={() => {
          void clearFavorites().then(() => toast("Cleared all favorites"));
        }}
        title="Clear all favorites?"
        description="This removes every starred tool from your local browser database."
        confirmLabel="Clear favorites"
        tone="danger"
      />
    </div>
  );
}
