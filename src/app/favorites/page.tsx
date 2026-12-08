"use client";

import { Star, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { DesktopBreadcrumbBar } from "@/components/shell/AppShell";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/Popover";
import { toast } from "@/components/ui/Toaster";
import { ToolCard } from "@/components/ui/ToolCard";
import { getTool } from "@/lib/registry";
import type { ToolMetadata } from "@/lib/registry/types";
import { useFavorites } from "@/lib/storage/favorites";

export default function FavoritesPage() {
  const { favorites, toggleFavorite, clearFavorites } = useFavorites();
  const [confirmOpen, setConfirmOpen] = useState(false);

  const tools = favorites
    .map((f) => getTool(f.toolId))
    .filter((t): t is ToolMetadata => Boolean(t));

  return (
    <div className="flex flex-col">
      <DesktopBreadcrumbBar backHref="/" backLabel="Home" eyebrow="Favorites" />

      <div className="mx-auto w-full max-w-[1180px] px-4 py-6 md:px-10 md:py-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <h1 className="text-[32px] font-extrabold tracking-[-0.03em] text-[var(--ink)]">
              Favorites
            </h1>
            <span className="rounded-full border border-[var(--edge)] bg-[var(--surface-2)] px-2.5 py-0.5 font-mono text-[12px] font-bold text-[var(--ink-2)]">
              {tools.length}
            </span>
          </div>

          {tools.length > 0 ? (
            <Button
              size="sm"
              variant="secondary"
              leftIcon={<Trash2 className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />}
              onClick={() => setConfirmOpen(true)}
            >
              Clear favorites
            </Button>
          ) : null}
        </div>

        <p className="mt-1.5 text-[14px] text-[var(--ink-3)]">
          Starred tools stay pinned here and in your sidebar across sessions.
        </p>

        {tools.length === 0 ? (
          <div className="card-flat stripes mt-8 flex flex-col items-center p-10 text-center">
            <span
              aria-hidden="true"
              className="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-[var(--r)] border border-[var(--edge)] bg-[var(--surface)] text-[var(--ink-3)]"
            >
              <Star className="h-5 w-5" strokeWidth={2.25} />
            </span>
            <p className="text-[16px] font-bold text-[var(--ink)]">No favorite tools yet</p>
            <p className="mt-1 max-w-md text-[13.5px] text-[var(--ink-3)]">
              Click the star on any tool card or inside a tool header to pin it here.
            </p>
            <Link
              href="/developer/"
              className="tactile-primary mt-5 inline-flex h-9 items-center rounded-[var(--r-sm)] px-4 text-[13px] font-semibold no-underline"
            >
              Browse Developer tools
            </Link>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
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
