"use client";

import { ArrowLeft, Layers, Sparkles } from "lucide-react";
import Link from "next/link";
import { CopyButton } from "@/components/ui/CopyButton";
import { ToolIcon } from "@/components/ui/ToolIcon";
import { formatBytes } from "@/lib/file/clipboard";
import { FILE_KIND_LABEL, getCategory } from "@/lib/registry/categories";
import type { ToolEngineProps } from "@/lib/registry/types";

export function ComingSoonEngine({
  tool,
  preset,
  initialFiles,
}: ToolEngineProps) {
  const category = getCategory(tool.category);
  const presetEntries = preset ? Object.entries(preset) : [];
  const accepts = (tool.accepts ?? []).map((kind) => FILE_KIND_LABEL[kind]);

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-5 px-4 py-8 md:px-8">
      <div className="card stripes flex flex-col gap-5 p-6 md:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <ToolIcon icon={tool.icon} category={tool.category} size="lg" />
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-[var(--r-sm)] border border-[var(--edge)] bg-[var(--cat)] px-2 py-0.5 text-[11.5px] font-bold text-[var(--on-cat)]">
                <Sparkles className="h-3 w-3" strokeWidth={2.5} aria-hidden="true" />
                <span>Coming soon · Phase 3 Engine</span>
              </span>
              <h2 className="mt-2 text-[22px] font-extrabold tracking-[-0.025em] text-[var(--ink)]">
                {tool.name}
              </h2>
              <p className="mt-1 max-w-2xl text-[14px] leading-relaxed text-[var(--ink-2)]">
                {tool.description}
              </p>
            </div>
          </div>

          <CopyButton value={`/tools/${tool.id}/`} label="Copy route" />
        </div>

        <div className="grid grid-cols-1 gap-3 border-t border-[var(--edge)] pt-4 sm:grid-cols-3">
          <div className="card-flat p-3.5">
            <p className="label">Primary category</p>
            <p className="mt-1 text-[13.5px] font-bold text-[var(--ink)]">
              {category.name}
            </p>
          </div>
          <div className="card-flat p-3.5">
            <p className="label">Engine module</p>
            <p className="mt-1 font-mono text-[12.5px] font-semibold text-[var(--ink)]">
              {tool.impl ?? tool.id}
            </p>
          </div>
          <div className="card-flat p-3.5">
            <p className="label">Accepted inputs</p>
            <p className="mt-1 text-[13px] font-semibold text-[var(--ink)]">
              {accepts.length > 0 ? accepts.join(" · ") : "Interactive input"}
            </p>
          </div>
        </div>

        {presetEntries.length > 0 ? (
          <div className="card-flat p-3.5">
            <div className="flex items-center gap-1.5 text-[12px] font-semibold text-[var(--ink-3)]">
              <Layers className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />
              <span>Engine preset configuration</span>
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              {presetEntries.map(([key, val]) => (
                <span
                  key={key}
                  className="rounded-[var(--r-sm)] border border-[var(--edge)] bg-[var(--surface-2)] px-2 py-0.5 font-mono text-[11.5px] text-[var(--ink-2)]"
                >
                  {key}: {String(val)}
                </span>
              ))}
            </div>
          </div>
        ) : null}

        {initialFiles && initialFiles.length > 0 ? (
          <div className="card-flat bg-[var(--cat-tint)] p-3.5">
            <p className="text-[12.5px] font-bold text-[var(--ink)]">
              Handed off file{initialFiles.length > 1 ? "s" : ""} ready locally:
            </p>
            <ul className="mt-1.5 space-y-1 font-mono text-[12px] text-[var(--ink-2)]">
              {initialFiles.map((f) => (
                <li key={`${f.name}-${f.size}`}>
                  {f.name} ({formatBytes(f.size)})
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <Link
            href="/developer/"
            className="tactile inline-flex h-9 items-center gap-2 rounded-[var(--r-sm)] px-3.5 text-[13px] font-semibold no-underline"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={2.5} aria-hidden="true" />
            <span>Back to Developer tools</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

export function createComingSoonEngine(): React.ComponentType<ToolEngineProps> {
  return ComingSoonEngine;
}
