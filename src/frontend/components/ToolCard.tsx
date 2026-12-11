"use client";

import { ArrowRight, ArrowUpRight, Star } from "lucide-react";
import Link from "next/link";
import { getTool } from "@backend/catalog";
import { FILE_KIND_LABEL, getCategory } from "@backend/catalog/categories";
import type { ToolMetadata } from "@backend/catalog/types";
import { ToolIcon } from "./ToolIcon";

export interface ToolCardProps {
  tool?: ToolMetadata;
  toolId?: string;
  variant?: "standard" | "compact" | "feature";
  favorited?: boolean;
  onToggleFavorite?: (toolId: string) => void;
  href?: string;
  className?: string;
}

function getFeatureSpecBadge(tool: ToolMetadata): string {
  const v = tool.visual ?? "";
  if (tool.id === "regex-tester" || v === "regex") return "/pattern/gi · live capture";
  if (tool.id === "diff-checker" || v === "diff") return "−/+ unified line diff";
  if (tool.id === "jwt-decoder" || v === "jwt") return "eyJ · header + claims";
  if (v === "screenshot") return "16:9 · frame export";
  if (v === "photo") return "crop · filter · export";
  if (v === "compress" || v === "pdf-compress" || v === "zip" || v === "file") {
    return "local batch squeeze";
  }
  if (v === "sign" || v === "pages" || v === "merge" || v === "split") {
    return "page-level PDF engine";
  }
  if (v === "json" || v === "csv") return "schema · tree · table";
  if (v === "color" || v === "gradient" || v === "svg") return "palette · contrast · SVG";
  if (v === "qr" || v === "password" || v === "redact") return "zero-network security";
  if (v === "invoice" || v === "receipt" || v === "quote" || v === "calculator" || v === "finance" || v === "units") {
    return "instant calculation";
  }
  if (v === "waveform" || v === "frames" || v === "gif") return "media frame engine";
  if (v === "markdown" || v === "counter" || v === "case" || v === "social") {
    return "live text transform";
  }
  return "runs locally in browser";
}

function FavoriteAction({
  toolName,
  favorited,
  onToggle,
}: {
  toolName: string;
  favorited: boolean;
  onToggle?: () => void;
}) {
  if (!onToggle) {
    return favorited ? (
      <Star
        className="h-3.5 w-3.5 shrink-0 fill-current text-[var(--accent-ink)]"
        strokeWidth={1.75}
        aria-label="Favorited"
      />
    ) : null;
  }

  return (
    <button
      type="button"
      aria-label={favorited ? `Remove ${toolName} from favorites` : `Favorite ${toolName}`}
      aria-pressed={favorited}
      onClick={onToggle}
      className={`relative z-10 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-[var(--r)] border transition-colors hover:border-[var(--accent)] hover:bg-[var(--paper)] focus-visible:opacity-100 group-focus-within:opacity-100 [@media(hover:none)]:opacity-90 ${
        favorited
          ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-ink)] opacity-100"
          : "border-transparent text-[var(--ink-3)] opacity-0 group-hover:opacity-100"
      }`}
    >
      <Star
        className={`h-3.5 w-3.5 ${favorited ? "fill-current" : ""}`}
        strokeWidth={1.75}
        aria-hidden="true"
      />
    </button>
  );
}

export function ToolCard({
  tool: toolProp,
  toolId,
  variant = "standard",
  favorited = false,
  onToggleFavorite,
  href,
  className = "",
}: ToolCardProps) {
  const tool = toolProp ?? (toolId ? getTool(toolId) : undefined);
  if (!tool) return null;
  const targetHref = href ?? `/tools/${tool.id}/`;
  const category = getCategory(tool.category);
  const toggleHandler = onToggleFavorite ? () => onToggleFavorite(tool.id) : undefined;

  if (variant === "feature") {
    return (
      <div
        data-cat={tool.category}
        className={`studio-card-interactive group relative flex min-w-0 flex-col overflow-hidden text-start ${className}`.trim()}
      >
        <div aria-hidden="true" className="h-[2px] w-full bg-[var(--accent)]" />

        <div className="flex items-center justify-between gap-2 border-b border-[var(--line-soft)] px-4 py-2.5 text-[11.5px] font-medium text-[var(--ink-3)]">
          <span className="truncate font-mono uppercase tracking-wider">{category.name}</span>
          <div className="ms-auto flex items-center gap-1.5">
            <span className="rounded-[4px] border border-[var(--edge-strong)] bg-[var(--paper)] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[var(--accent-ink)]">
              Featured
            </span>
            <FavoriteAction
              toolName={tool.name}
              favorited={favorited}
              onToggle={toggleHandler}
            />
          </div>
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-3 p-4">
          <div className="flex min-w-0 items-center gap-3">
            <ToolIcon icon={tool.icon} category={tool.category} size="md" />
            <div className="min-w-0 flex-1">
              <h3 className="min-w-0 break-words font-display text-[17px] font-bold leading-snug tracking-[-0.02em] text-[var(--ink)]">
                <Link
                  href={targetHref}
                  className="text-inherit no-underline after:absolute after:inset-0"
                >
                  {tool.name}
                </Link>
              </h3>
              <p className="mt-0.5 truncate font-mono text-[11px] text-[var(--ink-3)]">
                {getFeatureSpecBadge(tool)}
              </p>
            </div>
          </div>

          <p className="line-clamp-2 text-[13px] leading-relaxed text-[var(--ink-2)]">
            {tool.description}
          </p>

          <span className="mt-auto inline-flex items-center gap-1.5 pt-1 text-[12.5px] font-medium text-[var(--accent-ink)]">
            <span>Open tool</span>
            <ArrowRight
              className="h-3.5 w-3.5 transition-transform duration-[var(--dur-fast)] ease-[var(--ease)] group-hover:translate-x-0.5 rtl:rotate-180"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </span>
        </div>
      </div>
    );
  }

  if (variant === "compact") {
    return (
      <div
        data-cat={tool.category}
        className={`studio-card-interactive group relative flex min-h-[64px] items-center gap-3 p-3 text-start ${className}`.trim()}
      >
        <ToolIcon icon={tool.icon} category={tool.category} size="sm" />
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <h3 className="truncate font-display text-[13.5px] font-semibold leading-tight tracking-[-0.015em] text-[var(--ink)]">
              <Link
                href={targetHref}
                className="text-inherit no-underline after:absolute after:inset-0"
              >
                {tool.name}
              </Link>
            </h3>
            <div className="flex shrink-0 items-center gap-1">
              <FavoriteAction
                toolName={tool.name}
                favorited={favorited}
                onToggle={toggleHandler}
              />
              <ArrowUpRight
                className="h-3.5 w-3.5 shrink-0 text-[var(--accent-ink)] opacity-0 transition-opacity duration-[var(--dur-fast)] group-hover:opacity-100"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </div>
          </div>
          <p className="mt-0.5 line-clamp-1 text-[12px] leading-snug text-[var(--ink-3)]">
            {tool.description}
          </p>
        </div>
      </div>
    );
  }

  const acceptLabels = (tool.accepts ?? [])
    .filter((kind) => kind !== "any")
    .slice(0, 2)
    .map((kind) => FILE_KIND_LABEL[kind]);

  return (
    <div
      data-cat={tool.category}
      className={`studio-card-interactive group relative flex min-h-[136px] flex-col justify-between gap-3 p-4 text-start ${className}`.trim()}
    >
      <div className="flex items-start justify-between gap-2">
        <ToolIcon icon={tool.icon} category={tool.category} size="md" />
        <div className="flex items-center gap-1.5">
          <FavoriteAction
            toolName={tool.name}
            favorited={favorited}
            onToggle={toggleHandler}
          />
          {acceptLabels.length > 0 ? (
            <span className="rounded-[var(--r-xs)] border border-[var(--edge-strong)] bg-[var(--paper)] px-1.5 py-0.5 font-mono text-[10.5px] font-medium leading-none text-[var(--ink-2)]">
              {acceptLabels.join(" · ")}
            </span>
          ) : (
            <ArrowUpRight
              className="h-4 w-4 text-[var(--ink-3)] opacity-75 transition-colors duration-[var(--dur-fast)] group-hover:text-[var(--accent-ink)]"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          )}
        </div>
      </div>

      <div>
        <h3 className="font-display text-[15.5px] font-bold leading-snug tracking-[-0.02em] text-[var(--ink)]">
          <Link
            href={targetHref}
            className="text-inherit no-underline after:absolute after:inset-0"
          >
            {tool.name}
          </Link>
        </h3>
        <p className="mt-1 line-clamp-2 text-[13px] leading-snug text-[var(--ink-3)]">
          {tool.description}
        </p>
      </div>
    </div>
  );
}
