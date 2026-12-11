"use client";

import { Terminal, Trash2 } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@frontend/components/Button";
import { CopyButton } from "@frontend/components/CopyButton";

export interface WorkbenchLogEntry {
  readonly id: string;
  readonly level: "log" | "info" | "warn" | "error";
  readonly message: string;
  readonly timestamp?: string;
}

export interface WorkbenchPaneProps {
  title: string;
  badge?: string;
  copyValue?: string | (() => string);
  onClear?: () => void;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function WorkbenchPane({
  title,
  badge,
  copyValue,
  onClear,
  actions,
  children,
  className = "",
}: WorkbenchPaneProps) {
  return (
    <section
      aria-label={`${title} panel`}
      className={`studio-panel flex min-h-[260px] min-w-0 flex-col overflow-hidden ${className}`.trim()}
    >
      <div className="flex min-h-[40px] flex-wrap items-center justify-between gap-2 border-b border-[var(--edge)] bg-[var(--surface-2)] px-3.5 py-1.5">
        <div className="flex items-center gap-2">
          <h2 className="font-display text-[12px] font-semibold uppercase tracking-[0.03em] text-[var(--ink)]">
            {title}
          </h2>
          {badge ? (
            <span className="rounded-[var(--r-xs)] border border-[var(--edge)] bg-[var(--paper)] px-1.5 py-0.5 font-mono text-[10.5px] font-medium tabular-nums text-[var(--ink-2)]">
              {badge}
            </span>
          ) : null}
        </div>
        <div className="flex items-center gap-1.5">
          {actions}
          {copyValue !== undefined ? <CopyButton value={copyValue} /> : null}
          {onClear ? (
            <Button size="sm" variant="ghost" onClick={onClear}>
              Clear
            </Button>
          ) : null}
        </div>
      </div>
      <div className="flex min-h-0 flex-1 flex-col bg-[var(--field)]">{children}</div>
    </section>
  );
}

const LOG_LEVEL_CLASS: Record<WorkbenchLogEntry["level"], string> = {
  log: "bg-[var(--surface-2)] text-[var(--ink-2)]",
  info: "bg-[var(--accent-soft)] text-[var(--accent-ink)]",
  warn: "bg-[var(--warning-soft)] text-[var(--warning)]",
  error: "bg-[var(--danger-soft)] text-[var(--danger)]",
};

export function WorkbenchConsole({
  logs,
  onClear,
  title = "Console",
}: {
  logs: readonly WorkbenchLogEntry[];
  onClear?: () => void;
  title?: string;
}) {
  return (
    <section aria-label={title} aria-live="polite" className="studio-panel overflow-hidden">
      <div className="flex items-center justify-between gap-2 border-b border-[var(--edge)] bg-[var(--surface-2)] px-3.5 py-2">
        <div className="flex items-center gap-2">
          <Terminal
            className="h-3.5 w-3.5 text-[var(--ink-3)]"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <span className="font-display text-[12px] font-semibold uppercase tracking-[0.03em] text-[var(--ink)]">{title}</span>
          <span className="font-mono text-[11px] tabular-nums text-[var(--ink-3)]">
            {logs.length}
          </span>
        </div>
        {onClear ? (
          <Button
            size="sm"
            variant="ghost"
            disabled={logs.length === 0}
            onClick={onClear}
            leftIcon={<Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />}
          >
            Clear console
          </Button>
        ) : null}
      </div>

      {logs.length === 0 ? (
        <p className="px-3.5 py-3 font-mono text-[12px] text-[var(--ink-3)]">
          No console output yet.
        </p>
      ) : (
        <ul className="max-h-48 divide-y divide-[var(--line-soft)] overflow-y-auto bg-[var(--field)]">
          {logs.map((entry) => (
            <li
              key={entry.id}
              className="flex items-start gap-2.5 px-3.5 py-2 font-mono text-[12px]"
            >
              <span
                className={`mt-0.5 shrink-0 rounded-[var(--r-xs)] border border-[var(--edge)] px-1.5 py-0.5 text-[10px] font-medium uppercase ${LOG_LEVEL_CLASS[entry.level]}`}
              >
                {entry.level}
              </span>
              <span className="min-w-0 flex-1 break-words whitespace-pre-wrap text-[var(--ink)]">
                {entry.message}
              </span>
              {entry.timestamp ? (
                <span className="shrink-0 text-[11px] tabular-nums text-[var(--ink-4)]">
                  {entry.timestamp}
                </span>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
