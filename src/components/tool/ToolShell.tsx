"use client";

import { ArrowLeft, Lightbulb, Loader2, Search, Star, Waypoints, X } from "lucide-react";
import Link from "next/link";
import { useMemo, useState, type ReactNode } from "react";
import { IconButton } from "@/components/ui/Button";
import { Popover } from "@/components/ui/Popover";
import { StatusPill } from "@/components/ui/StatusPill";
import { toast } from "@/components/ui/Toaster";
import { ToolIcon } from "@/components/ui/ToolIcon";
import { uiActions } from "@/lib/hooks/useUi";
import { relatedTools } from "@/lib/registry";
import { categoryHref, getCategory } from "@/lib/registry/categories";
import type { ToolMetadata } from "@/lib/registry/types";
import { useFavorites } from "@/lib/storage/favorites";
import {
  ToolActions,
  ToolShellProvider,
  useSyncToolStatus,
  useToolStatus,
  type ToolStatusState,
  type ToolStatusTone,
} from "./ToolStatus";

export { ToolActions, useSyncToolStatus, useToolStatus };
export type { ToolStatusState, ToolStatusTone };

const TONE_DOT_CLASS: Record<ToolStatusTone, string> = {
  ready: "bg-[var(--mint)]",
  success: "bg-[var(--mint)]",
  busy: "bg-[var(--cat)]",
  warning: "bg-[var(--warning)]",
  error: "bg-[var(--danger)]",
};

function ToolStatusFooter() {
  const { status } = useToolStatus();
  const tone: ToolStatusTone = status.tone ?? "ready";
  const isBusy = Boolean(status.busy || tone === "busy");

  return (
    <footer className="hidden h-7 shrink-0 items-center justify-between border-t border-[var(--edge)] bg-[var(--surface)] px-4 text-[11.5px] text-[var(--ink-3)] md:flex">
      <div className="flex items-center gap-2" aria-live="polite">
        {isBusy ? (
          <Loader2
            className="h-3 w-3 animate-spin text-[var(--ink-2)]"
            strokeWidth={2.5}
            aria-hidden="true"
          />
        ) : (
          <span
            aria-hidden="true"
            className={`inline-block h-2 w-2 rounded-full border border-[var(--edge-strong)] ${TONE_DOT_CLASS[tone]}`}
          />
        )}
        <span>{status.text}</span>
      </div>
      <span>Runs in this browser · nothing uploaded</span>
    </footer>
  );
}

export interface ToolShellProps {
  tool: ToolMetadata;
  children: ReactNode;
  className?: string;
}

export function ToolShell({ tool, children, className = "" }: ToolShellProps) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const [relatedOpen, setRelatedOpen] = useState(false);
  const [hintDismissed, setHintDismissed] = useState(false);
  const [actionsTarget, setActionsTarget] = useState<HTMLDivElement | null>(null);

  const category = getCategory(tool.category);
  const categoryPath = categoryHref(tool.category);
  const favorited = isFavorite(tool.id);
  const related = useMemo(() => relatedTools(tool, 6), [tool]);

  return (
    <ToolShellProvider actionsTarget={actionsTarget}>
      <div
        data-cat={tool.category}
        className={`flex min-h-dvh flex-col bg-[var(--paper)] ${className}`.trim()}
      >
        {/* 56px Workspace Header */}
        <header className="sticky top-0 z-10 flex h-[56px] w-full shrink-0 items-center gap-2 border-b border-[var(--edge)] bg-[var(--surface)] px-2 md:gap-3 md:px-4">
          <Link
            href={categoryPath}
            aria-label={`Back to ${category.title}`}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--r-sm)] text-[var(--ink-2)] no-underline hover:bg-[var(--hover)] hover:text-[var(--ink)] md:hidden"
          >
            <ArrowLeft className="h-4 w-4 rtl:rotate-180" strokeWidth={2.5} aria-hidden="true" />
          </Link>

          <ToolIcon
            icon={tool.icon}
            category={tool.category}
            size="md"
            className="max-md:hidden"
          />

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 text-[11.5px] font-semibold text-[var(--ink-3)] max-md:hidden">
              <Link
                href={categoryPath}
                className="text-[var(--ink-3)] no-underline hover:text-[var(--ink)]"
              >
                {category.name}
              </Link>
            </div>
            <h1 className="truncate text-[17px] font-bold leading-[1.25] tracking-[-0.02em] text-[var(--ink)]">
              {tool.name}
            </h1>
          </div>

          <IconButton
            size="sm"
            variant="ghost"
            active={favorited}
            aria-label={favorited ? "Remove from favorites" : "Add to favorites"}
            onClick={() => {
              void toggleFavorite(tool.id).then((added) =>
                toast(added ? "Added to favorites" : "Removed from favorites")
              );
            }}
          >
            <Star
              className={`h-4 w-4 ${favorited ? "fill-current" : ""}`}
              strokeWidth={2.25}
              aria-hidden="true"
            />
          </IconButton>

          <Popover
            open={relatedOpen}
            onOpenChange={setRelatedOpen}
            align="end"
            trigger={(props) => (
              <button
                {...props}
                type="button"
                className="tactile inline-flex h-8 items-center gap-1.5 rounded-[var(--r-sm)] px-2.5 text-[12.5px] font-semibold"
              >
                <Waypoints className="h-3.5 w-3.5" strokeWidth={2.25} aria-hidden="true" />
                <span className="max-sm:hidden">Related</span>
              </button>
            )}
          >
            <div className="w-[260px]">
              <p className="label mb-2">Related tools</p>
              <ul className="space-y-1">
                {related.map((rel) => (
                  <li key={rel.id}>
                    <Link
                      href={`/tools/${rel.id}/`}
                      onClick={() => setRelatedOpen(false)}
                      className="flex items-center gap-2.5 rounded-[var(--r-sm)] px-2 py-1.5 text-[13px] font-semibold text-[var(--ink)] no-underline hover:bg-[var(--hover)]"
                    >
                      <ToolIcon icon={rel.icon} category={rel.category} size="sm" />
                      <span className="truncate">{rel.name}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              <div className="mt-2.5 border-t border-[var(--line-soft)] pt-2">
                <Link
                  href={categoryPath}
                  onClick={() => setRelatedOpen(false)}
                  className="block text-[12px] font-bold text-[var(--ink-2)] no-underline hover:text-[var(--ink)]"
                >
                  All {category.name} tools <span className="rtl:inline-block rtl:rotate-180">→</span>
                </Link>
              </div>
            </div>
          </Popover>

          <div
            ref={setActionsTarget}
            data-testid="tool-actions-slot"
            className="ms-auto flex items-center gap-1.5 empty:hidden"
          />

          <StatusPill className="max-md:hidden" />

          <IconButton
            size="sm"
            variant="ghost"
            aria-label="Search tools"
            onClick={uiActions.openPalette}
            className="md:hidden"
          >
            <Search className="h-4 w-4" strokeWidth={2.25} aria-hidden="true" />
          </IconButton>
        </header>

        {/* Optional Hint Banner */}
        {tool.hint && !hintDismissed ? (
          <div className="flex items-center justify-between gap-3 border-b border-[var(--edge)] bg-[var(--cat)] px-4 py-2 text-[12.5px] font-semibold text-[var(--on-cat)]">
            <div className="flex items-center gap-2">
              <Lightbulb className="h-4 w-4 shrink-0" strokeWidth={2.5} aria-hidden="true" />
              <span>{tool.hint}</span>
            </div>
            <button
              type="button"
              aria-label="Dismiss hint"
              onClick={() => setHintDismissed(true)}
              className="inline-flex h-6 w-6 items-center justify-center rounded-[4px] hover:bg-[var(--active)]"
            >
              <X className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />
            </button>
          </div>
        ) : null}

        {/* Fluid Workspace */}
        <div className="flex min-h-0 flex-1 flex-col">{children}</div>

        <p className="border-t border-[var(--line-soft)] bg-[var(--paper-2)] px-4 py-1 text-[11.5px] text-[var(--ink-3)]">
          {tool.description}
        </p>

        {/* Desktop 28px Status Footer */}
        <ToolStatusFooter />
      </div>
    </ToolShellProvider>
  );
}
