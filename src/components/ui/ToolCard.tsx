"use client";

import { ArrowRight, ArrowUpRight, KeyRound, Star } from "lucide-react";
import Link from "next/link";
import { FILE_KIND_LABEL, getCategory } from "@/lib/registry/categories";
import type { ToolMetadata } from "@/lib/registry/types";
import { ToolIcon } from "./ToolIcon";

export interface ToolCardProps {
  tool: ToolMetadata;
  variant?: "standard" | "compact" | "feature";
  favorited?: boolean;
  onToggleFavorite?: (toolId: string) => void;
  href?: string;
  className?: string;
}

function FeatureArtPreview({ tool }: { tool: ToolMetadata }) {
  if (tool.id === "regex-tester" || tool.visual === "regex") {
    return (
      <div className="flex w-full max-w-[260px] flex-col gap-2 rounded-[var(--r)] border border-[var(--edge)] bg-[var(--surface)] p-3 font-mono text-[11.5px] shadow-[var(--sh-sm)]">
        <div className="flex items-center gap-1.5 border-b border-[var(--line-soft)] pb-1.5">
          <span className="text-[var(--syn-keyword)]">/</span>
          <span className="text-[var(--syn-key)]">(?&lt;id&gt;[a-z0-9-]+)</span>
          <span className="text-[var(--syn-keyword)]">/gi</span>
        </div>
        <div className="flex flex-wrap items-center gap-1.5 text-[var(--ink-2)]">
          <span>slug:</span>
          <span className="rounded-[3px] bg-[var(--cat)] px-1.5 py-0.5 font-semibold text-[var(--on-cat)]">
            regex-tester
          </span>
          <span className="text-[var(--syn-comment)]">· 1 match</span>
        </div>
      </div>
    );
  }

  if (tool.id === "diff-checker" || tool.visual === "diff") {
    return (
      <div className="flex w-full max-w-[250px] flex-col overflow-hidden rounded-[var(--r)] border border-[var(--edge)] bg-[var(--surface)] font-mono text-[11px] shadow-[var(--sh-sm)]">
        <div className="flex items-center gap-2 bg-[var(--danger-soft)] px-2.5 py-1.5 text-[var(--danger)]">
          <span className="font-bold">−</span>
          <span>&quot;timeout&quot;: 1500</span>
        </div>
        <div className="flex items-center gap-2 bg-[var(--success-soft)] px-2.5 py-1.5 text-[var(--success)]">
          <span className="font-bold">+</span>
          <span>&quot;timeout&quot;: 3000</span>
        </div>
      </div>
    );
  }

  if (tool.id === "jwt-decoder" || tool.visual === "jwt") {
    return (
      <div className="flex items-center justify-center">
        <div className="flex -rotate-6 items-center gap-2.5 rounded-[var(--r)] border-[1.5px] border-[var(--edge-strong)] bg-[var(--cat)] px-3.5 py-2.5 text-[var(--on-cat)] shadow-[var(--sh)]">
          <KeyRound className="h-5 w-5" strokeWidth={2.25} aria-hidden="true" />
          <div className="font-mono text-[11px] font-bold tracking-tight">
            <span>eyJ</span>
            <span className="opacity-50">.</span>
            <span>eyJ</span>
            <span className="opacity-50">.</span>
            <span>sig</span>
          </div>
        </div>
      </div>
    );
  }

  return <ToolIcon icon={tool.icon} category={tool.category} size="lg" />;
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
        className="h-3.5 w-3.5 shrink-0 fill-current text-[var(--warning)]"
        strokeWidth={2.5}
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
      className={`relative z-10 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-[var(--r-sm)] transition-opacity hover:bg-[var(--hover)] focus-visible:opacity-100 group-focus-within:opacity-100 [@media(hover:none)]:opacity-75 ${
        favorited
          ? "text-[var(--warning)] opacity-100"
          : "text-[var(--ink-3)] opacity-0 group-hover:opacity-100"
      }`}
    >
      <Star
        className={`h-3.5 w-3.5 ${favorited ? "fill-current" : ""}`}
        strokeWidth={2.5}
        aria-hidden="true"
      />
    </button>
  );
}

export function ToolCard({
  tool,
  variant = "standard",
  favorited = false,
  onToggleFavorite,
  href,
  className = "",
}: ToolCardProps) {
  const targetHref = href ?? `/tools/${tool.id}/`;
  const category = getCategory(tool.category);
  const toggleHandler = onToggleFavorite ? () => onToggleFavorite(tool.id) : undefined;

  if (variant === "feature") {
    return (
      <div
        data-cat={tool.category}
        className={`card press group relative flex min-w-0 flex-col overflow-hidden text-left ${className}`.trim()}
      >
        <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 border-b border-[var(--edge)] px-3 py-2 text-[11.5px] font-semibold text-[var(--ink-3)] lg:px-4">
          <span>{category.name}</span>
          <div className="ml-auto flex items-center gap-1.5">
            <span>Featured</span>
            <FavoriteAction
              toolName={tool.name}
              favorited={favorited}
              onToggle={toggleHandler}
            />
          </div>
        </div>

        <div className="stripes flex min-h-[150px] items-center justify-center overflow-hidden border-b border-[var(--edge)] bg-[var(--cat-soft)] p-3 lg:p-5">
          <div className="flex w-full min-w-0 items-center justify-center md:scale-[0.86] lg:scale-100">
            <FeatureArtPreview tool={tool} />
          </div>
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-2 p-3 lg:p-4">
          <div className="flex min-w-0 items-center gap-2 lg:gap-2.5">
            <ToolIcon icon={tool.icon} category={tool.category} size="sm" />
            <h3 className="min-w-0 flex-1 break-words text-[16px] font-extrabold leading-tight tracking-[-0.025em] text-[var(--ink)] lg:text-[21px] lg:leading-none">
              <Link
                href={targetHref}
                className="text-inherit no-underline after:absolute after:inset-0"
              >
                {tool.name}
              </Link>
            </h3>
          </div>
          <p className="line-clamp-2 text-[13px] leading-snug text-[var(--ink-2)] lg:text-[14px]">
            {tool.description}
          </p>
          <span className="mt-auto ml-auto inline-flex items-center gap-1 pt-2 text-[13px] font-bold text-[var(--ink)]">
            <span>Open</span>
            <ArrowRight
              className="h-3.5 w-3.5 transition-transform duration-[var(--dur-fast)] ease-[var(--ease)] group-hover:translate-x-0.5"
              strokeWidth={2.75}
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
        className={`card press group relative flex min-h-[64px] items-center gap-3 p-3 text-left ${className}`.trim()}
      >
        <ToolIcon icon={tool.icon} category={tool.category} size="sm" />
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <h3 className="truncate text-[13.5px] font-extrabold leading-tight tracking-[-0.01em] text-[var(--ink)]">
              <Link
                href={targetHref}
                className="text-inherit no-underline after:absolute after:inset-0"
              >
                {tool.name}
              </Link>
            </h3>
            <ArrowUpRight
              className="h-3.5 w-3.5 shrink-0 text-[var(--ink-3)] opacity-0 transition-opacity duration-[var(--dur-fast)] group-hover:opacity-100"
              strokeWidth={2.75}
              aria-hidden="true"
            />
          </div>
          <p className="mt-0.5 line-clamp-2 text-[12px] leading-snug text-[var(--ink-3)]">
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
      className={`card press group relative flex min-h-[148px] flex-col justify-between gap-3 p-4 text-left ${className}`.trim()}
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
            <span className="rounded-[3px] border-[1.5px] border-[var(--edge)] bg-[var(--surface-2)] px-1 text-[9.5px] font-semibold leading-4 text-[var(--ink-2)]">
              {acceptLabels.join(" · ")}
            </span>
          ) : (
            <ArrowUpRight
              className="h-4 w-4 text-[var(--ink-3)] opacity-60 transition-transform duration-[var(--dur-fast)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
              strokeWidth={2.75}
              aria-hidden="true"
            />
          )}
        </div>
      </div>

      <div>
        <h3 className="text-[16px] font-bold leading-[1.1] tracking-[-0.02em] text-[var(--ink)]">
          <Link
            href={targetHref}
            className="text-inherit no-underline after:absolute after:inset-0"
          >
            {tool.name}
          </Link>
        </h3>
        <p className="mt-1.5 line-clamp-2 text-[13px] leading-snug text-[var(--ink-3)]">
          {tool.description}
        </p>
      </div>
    </div>
  );
}
