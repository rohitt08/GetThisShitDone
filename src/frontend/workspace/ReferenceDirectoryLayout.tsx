"use client";

import { Search, X } from "lucide-react";
import { useRef, type ReactNode } from "react";
import { CopyButton } from "@frontend/components/CopyButton";
import { Kbd } from "@frontend/components/Kbd";
import { Chip } from "@frontend/components/Toggle";
import { useHotkey } from "@frontend/hooks/useHotkey";
import { ToolActionBar, ToolErrorBanner, type ToolErrorInput } from "./ToolControls";
import { ToolPage } from "./ToolPage";
import { useSyncToolStatus } from "./ToolShell";

export interface ReferenceGroup {
  readonly id: string;
  readonly label: string;
  readonly count?: number;
}

export interface ReferenceColumn<T> {
  readonly key: string;
  readonly header: string;
  readonly align?: "left" | "right";
  readonly className?: string;
  readonly render: (row: T) => ReactNode;
}

export interface ReferenceDirectoryLayoutProps<T> {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder?: string;
  enableSearchHotkey?: boolean;
  groups?: readonly ReferenceGroup[];
  activeGroup?: string;
  onGroupChange?: (groupId: string) => void;
  totalCount?: number;
  rows: readonly T[];
  getRowKey: (row: T) => string;
  getCopyValue?: (row: T) => string;
  columns?: readonly ReferenceColumn<T>[];
  renderItems?: (rows: readonly T[]) => ReactNode;
  extras?: ReactNode;
  copyAllValue?: string | (() => string);
  downloadValue?: string | (() => string);
  downloadFilename?: string;
  downloadMimeType?: string;
  onDownload?: () => void;
  onClearFilters?: () => void;
  emptyTitle?: string;
  emptySubtitle?: string;
  error?: ToolErrorInput;
  statusText?: string | null;
  wide?: boolean;
  className?: string;
}

export function ReferenceDirectoryLayout<T>({
  searchQuery,
  onSearchChange,
  searchPlaceholder = "Filter entries…",
  enableSearchHotkey = true,
  groups,
  activeGroup = "all",
  onGroupChange,
  totalCount,
  rows,
  getRowKey,
  getCopyValue,
  columns,
  renderItems,
  extras,
  copyAllValue,
  downloadValue,
  downloadFilename,
  downloadMimeType,
  onDownload,
  onClearFilters,
  emptyTitle,
  emptySubtitle = "Try a different keyword or reset your category filter.",
  error,
  statusText,
  wide = true,
  className = "",
}: ReferenceDirectoryLayoutProps<T>) {
  const inputRef = useRef<HTMLInputElement>(null);

  useHotkey(
    "/",
    () => {
      inputRef.current?.focus();
      inputRef.current?.select();
    },
    { enabled: enableSearchHotkey }
  );

  const countText =
    totalCount !== undefined
      ? `${rows.length} / ${totalCount} entries`
      : `${rows.length} ${rows.length === 1 ? "entry" : "entries"}`;

  useSyncToolStatus(statusText ?? countText, error, false);

  const handleClear = () => {
    if (onClearFilters) {
      onClearFilters();
    } else {
      onSearchChange("");
      onGroupChange?.("all");
    }
  };

  return (
    <ToolPage wide={wide} className={className}>
      {/* Sticky Filter & Lookup Card */}
      <section aria-label="Directory filters" className="studio-panel flex flex-col gap-3 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="field flex h-10 min-w-[220px] flex-1 items-center gap-2 px-3">
            <Search
              className="h-4 w-4 shrink-0 text-[var(--ink-3)]"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <input
              ref={inputRef}
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={searchPlaceholder}
              aria-label={searchPlaceholder}
              className="min-w-0 flex-1 bg-transparent text-[13.5px] text-[var(--ink)] outline-none placeholder:text-[var(--ink-4)]"
            />
            {searchQuery ? (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => {
                  onSearchChange("");
                  inputRef.current?.focus();
                }}
                className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-[var(--r)] text-[var(--ink-3)] hover:bg-[var(--surface-2)] hover:text-[var(--ink)]"
              >
                <X className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              </button>
            ) : enableSearchHotkey ? (
              <Kbd combo="/" />
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-[var(--r-xs)] border border-[var(--edge-strong)] bg-[var(--paper)] px-2 py-1 font-mono text-[11px] font-medium tabular-nums text-[var(--ink-2)]">
              {countText}
            </span>
            <ToolActionBar
              copyValue={copyAllValue}
              copyLabel="Copy all"
              downloadValue={downloadValue}
              downloadFilename={downloadFilename}
              downloadMimeType={downloadMimeType}
              onDownload={onDownload}
            />
          </div>
        </div>

        {groups && groups.length > 0 && onGroupChange ? (
          <div className="flex flex-wrap items-center gap-2">
            {groups.map((group) => (
              <Chip
                key={group.id}
                active={activeGroup === group.id}
                count={group.count}
                onClick={() => onGroupChange(group.id)}
              >
                {group.label}
              </Chip>
            ))}
          </div>
        ) : null}

        {extras ? (
          <div className="border-t border-[var(--line-soft)] pt-3">{extras}</div>
        ) : null}
      </section>

      <ToolErrorBanner error={error} />

      {/* Directory Content */}
      <div aria-live="polite">
        {rows.length === 0 ? (
          <div className="studio-card p-8 text-center">
            <p className="font-display text-[16px] font-bold text-[var(--ink)]">
              {emptyTitle ??
                (searchQuery.trim()
                  ? `No entries match “${searchQuery.trim()}”`
                  : "No matching entries")}
            </p>
            <p className="mt-1.5 text-[13.5px] text-[var(--ink-3)]">{emptySubtitle}</p>
            <div className="mt-4">
              <button type="button" onClick={handleClear} className="chip">
                Clear filters
              </button>
            </div>
          </div>
        ) : renderItems ? (
          renderItems(rows)
        ) : columns ? (
          <div className="studio-panel overflow-x-auto">
            <table className="w-full border-collapse text-start text-[13px]">
              <thead>
                <tr className="border-b border-[var(--edge)] bg-[var(--surface-2)]">
                  {columns.map((col) => (
                    <th
                      key={col.key}
                      scope="col"
                      className={`px-3.5 py-2.5 text-[11.5px] font-bold uppercase tracking-[0.03em] text-[var(--ink-3)] ${
                        col.align === "right" ? "text-end" : "text-start"
                      } ${col.className ?? ""}`.trim()}
                    >
                      {col.header}
                    </th>
                  ))}
                  {getCopyValue ? (
                    <th
                      scope="col"
                      className="w-14 px-3 py-2.5 text-end text-[11.5px] font-bold uppercase tracking-[0.03em] text-[var(--ink-3)]"
                    >
                      Copy
                    </th>
                  ) : null}
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--line-soft)] bg-[var(--field)]">
                {rows.map((row) => (
                  <tr
                    key={getRowKey(row)}
                    className="transition-colors hover:bg-[var(--hover)]"
                  >
                    {columns.map((col) => (
                      <td
                        key={col.key}
                        className={`px-3.5 py-2.5 align-top ${
                          col.align === "right" ? "text-end" : "text-start"
                        } ${col.className ?? ""}`.trim()}
                      >
                        {col.render(row)}
                      </td>
                    ))}
                    {getCopyValue ? (
                      <td className="px-3 py-2 text-end align-top">
                        <CopyButton value={getCopyValue(row)} iconOnly />
                      </td>
                    ) : null}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </div>
    </ToolPage>
  );
}
