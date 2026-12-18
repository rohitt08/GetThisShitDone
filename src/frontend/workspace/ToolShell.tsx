"use client";

import { ArrowLeft, Lightbulb, Loader2, Search, Star, Waypoints, X } from "lucide-react";
import Link from "next/link";
import { useMemo, useState, type ReactNode } from "react";
import { IconButton } from "@frontend/components/Button";
import { Popover } from "@frontend/components/Popover";
import { toast } from "@frontend/components/Toaster";
import { ToolIcon } from "@frontend/components/ToolIcon";
import { uiActions } from "@frontend/hooks/useUi";
import { relatedTools } from "@backend/catalog";
import { categoryHref, getCategory } from "@backend/catalog/categories";
import type { ToolMetadata } from "@backend/catalog/types";
import { useFavorites } from "@backend/storage/favorites";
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
  ready: "bg-[var(--success)]",
  success: "bg-[var(--success)]",
  busy: "bg-[var(--accent)]",
  warning: "bg-[var(--warning)]",
  error: "bg-[var(--danger)]",
};

function ToolStatusFooter() {
  const { status } = useToolStatus();
  const tone: ToolStatusTone = status.tone ?? "ready";
  const isBusy = Boolean(status.busy || tone === "busy");

  return (
    <footer className="flex min-h-7 shrink-0 flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-[var(--edge)] bg-[var(--surface)] px-4 py-1.5 text-[11.5px] text-[var(--ink-3)]">
      <div className="flex items-center gap-2" aria-live="polite">
        {isBusy ? (
          <Loader2
            className="h-3 w-3 animate-spin text-[var(--accent-ink)]"
            strokeWidth={1.75}
            aria-hidden="true"
          />
        ) : (
          <span
            aria-hidden="true"
            className={`inline-block h-2 w-2 rounded-full ${TONE_DOT_CLASS[tone]}`}
          />
        )}
        <span>{status.text}</span>
      </div>
      <nav aria-label="Tool footer navigation" className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px]">
        <Link href="/about/" prefetch={false} className="text-[var(--ink-3)] no-underline hover:text-[var(--accent-ink)]">
          About
        </Link>
        <Link href="/privacy/" prefetch={false} className="text-[var(--ink-3)] no-underline hover:text-[var(--accent-ink)]">
          Privacy
        </Link>
        <Link href="/terms/" prefetch={false} className="text-[var(--ink-3)] no-underline hover:text-[var(--accent-ink)]">
          Terms
        </Link>
        <Link href="/contact/" prefetch={false} className="text-[var(--ink-3)] no-underline hover:text-[var(--accent-ink)]">
          Contact
        </Link>
        <span aria-hidden="true" className="max-sm:hidden">·</span>
        <span className="max-sm:hidden">Runs in this browser · nothing uploaded</span>
      </nav>
    </footer>
  );
}

export interface ToolShellProps {
  tool: ToolMetadata;
  children: ReactNode;
  guide?: ReactNode;
  className?: string;
}

export function ToolShell({ tool, children, guide, className = "" }: ToolShellProps) {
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
        className={`flex min-h-[calc(100dvh-var(--header-height))] flex-col bg-[var(--paper)] ${className}`.trim()}
      >
        {/* Workspace Sub-Header Toolbar */}
        <header className="sticky top-[var(--header-height)] z-10 flex h-[52px] w-full shrink-0 items-center gap-2.5 border-b border-[var(--edge)] bg-[var(--paper)] px-3 md:gap-3 md:px-6">
          <Link
            href={categoryPath}
            aria-label={`Back to ${category.title}`}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--r)] border border-[var(--edge-strong)] bg-[var(--surface)] text-[var(--ink-2)] no-underline hover:border-[var(--accent)] hover:text-[var(--ink)] md:hidden"
          >
            <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" strokeWidth={1.75} aria-hidden="true" />
          </Link>

          <ToolIcon
            icon={tool.icon}
            category={tool.category}
            size="sm"
            className="max-md:hidden"
          />

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-[var(--ink-3)] max-md:hidden">
              <Link
                href={categoryPath}
                className="font-mono uppercase tracking-wider text-[var(--accent-ink)] no-underline hover:underline"
              >
                {category.name}
              </Link>
            </div>
            <h1 className="truncate font-display text-[16px] font-bold leading-tight tracking-[-0.02em] text-[var(--ink)]">
              {tool.name}
            </h1>
          </div>

          <IconButton
            size="sm"
            variant="secondary"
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
              strokeWidth={1.75}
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
                className="inline-flex h-8 items-center gap-1.5 rounded-[var(--r)] border border-[var(--edge-strong)] bg-[var(--surface)] px-2.5 text-[12.5px] font-medium text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:bg-[var(--surface-hover)]"
              >
                <Waypoints className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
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
                      className="flex items-center gap-2.5 rounded-[var(--r)] px-2 py-1.5 text-[13px] font-medium text-[var(--ink)] no-underline hover:bg-[var(--surface-2)]"
                    >
                      <ToolIcon icon={rel.icon} category={rel.category} size="sm" />
                      <span className="truncate">{rel.name}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              <div className="mt-2.5 border-t border-[var(--edge)] pt-2">
                <Link
                  href={categoryPath}
                  onClick={() => setRelatedOpen(false)}
                  className="block text-[12px] font-semibold text-[var(--accent-ink)] no-underline hover:underline"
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

          <IconButton
            size="sm"
            variant="ghost"
            aria-label="Search tools"
            onClick={uiActions.openPalette}
            className="md:hidden"
          >
            <Search className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          </IconButton>
        </header>

        {/* Optional Hint Banner */}
        {tool.hint && !hintDismissed ? (
          <div className="flex items-center justify-between gap-3 border-b border-[var(--edge)] border-l-2 border-l-[var(--accent)] bg-[var(--surface)] px-4 py-2 text-[12.5px] font-medium text-[var(--ink)] md:px-6">
            <div className="flex items-center gap-2">
              <Lightbulb className="h-4 w-4 shrink-0 text-[var(--accent-ink)]" strokeWidth={1.75} aria-hidden="true" />
              <span>{tool.hint}</span>
            </div>
            <button
              type="button"
              aria-label="Dismiss hint"
              onClick={() => setHintDismissed(true)}
              className="inline-flex h-6 w-6 items-center justify-center rounded-[var(--r)] hover:bg-[var(--surface-2)]"
            >
              <X className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>
        ) : null}

        {/* Fluid Workspace */}
        <div className="flex min-h-[calc(100dvh-var(--header-height)-9.5rem)] flex-1 flex-col">{children}</div>

        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-[var(--line-soft)] bg-[var(--surface)] px-4 py-2 text-[11.5px] text-[var(--ink-3)] md:px-6">
          <p className="min-w-0">
            {tool.description}
          </p>
          {related.length > 0 ? (
            <nav aria-label="Related tool links" className="flex flex-wrap items-center gap-x-3 gap-y-0.5">
              <span>Related:</span>
              {related.slice(0, 4).map((rel) => (
                <Link
                  key={rel.id}
                  href={`/tools/${rel.id}/`}
                  prefetch={false}
                  className="font-medium text-[var(--accent-ink)] no-underline hover:underline"
                >
                  {rel.name}
                </Link>
              ))}
            </nav>
          ) : null}
        </div>

        {guide}

        {/* Status & Compliance Footer */}
        <ToolStatusFooter />
      </div>
    </ToolShellProvider>
  );
}
