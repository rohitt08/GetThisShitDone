"use client";

import { RefreshCw } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@frontend/components/Button";
import { CopyButton } from "@frontend/components/CopyButton";
import {
  DownloadButton,
  ToolActionBar,
  ToolErrorBanner,
  type ToolErrorInput,
} from "./ToolControls";
import { ToolPage } from "./ToolPage";
import { useSyncToolStatus } from "./ToolShell";

export interface GeneratorOutputItem {
  readonly id: string;
  readonly label?: string;
  readonly value: string;
  readonly meta?: string;
}

export interface GeneratorBuilderLayoutProps {
  controlsTitle?: string;
  controls: ReactNode;
  presets?: ReactNode;
  onGenerate?: () => void;
  generateLabel?: string;
  generateDisabled?: boolean;
  generating?: boolean;
  onSample?: () => void;
  sampleLabel?: string;
  onReset?: () => void;
  onClear?: () => void;
  outputTitle?: string;
  outputBadge?: string;
  items?: readonly GeneratorOutputItem[];
  copyAllValue?: string | (() => string);
  downloadValue?: string | (() => string);
  downloadFilename?: string;
  downloadMimeType?: string;
  onDownload?: () => void;
  emptyMessage?: string;
  error?: ToolErrorInput;
  onRetryError?: () => void;
  onDismissError?: () => void;
  statusText?: string | null;
  belowFold?: ReactNode;
  children?: ReactNode;
  wide?: boolean;
  className?: string;
}

export function GeneratorBuilderLayout({
  controlsTitle = "Generator settings",
  controls,
  presets,
  onGenerate,
  generateLabel = "Regenerate",
  generateDisabled = false,
  generating = false,
  onSample,
  sampleLabel,
  onReset,
  onClear,
  outputTitle = "Generated output",
  outputBadge,
  items,
  copyAllValue,
  downloadValue,
  downloadFilename,
  downloadMimeType,
  onDownload,
  emptyMessage = "Configure options and generate output locally.",
  error,
  onRetryError,
  onDismissError,
  statusText,
  belowFold,
  children,
  wide = true,
  className = "",
}: GeneratorBuilderLayoutProps) {
  const resolvedCopyAll =
    copyAllValue ?? (items ? () => items.map((item) => item.value).join("\n") : undefined);

  const resolvedDownload =
    downloadValue ?? (items ? () => items.map((item) => item.value).join("\n") : undefined);

  const hasItems = items ? items.length > 0 : false;
  const effectiveStatus =
    statusText !== undefined
      ? statusText
      : items && items.length > 0
        ? `Generated ${items.length} ${items.length === 1 ? "item" : "items"}`
        : null;

  useSyncToolStatus(effectiveStatus, error, generating);

  return (
    <ToolPage wide={wide} className={className}>
      {/* Builder Configuration Card */}
      <section aria-label={controlsTitle} className="studio-panel flex flex-col gap-4 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line-soft)] pb-3">
          <h2 className="font-display text-[15px] font-bold tracking-[-0.015em] text-[var(--ink)]">
            {controlsTitle}
          </h2>

          <div className="flex flex-wrap items-center gap-2">
            <ToolActionBar
              onSample={onSample}
              sampleLabel={sampleLabel}
              onReset={onReset}
              onClear={onClear}
            />
            {onGenerate ? (
              <Button
                size="sm"
                variant="primary"
                loading={generating}
                disabled={generateDisabled}
                onClick={onGenerate}
                leftIcon={
                  <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                }
              >
                {generateLabel}
              </Button>
            ) : null}
          </div>
        </div>

        <div className="flex flex-col gap-4">{controls}</div>

        {presets ? (
          <div className="flex flex-wrap items-center gap-2 border-t border-[var(--line-soft)] pt-3">
            {presets}
          </div>
        ) : null}
      </section>

      <ToolErrorBanner
        error={error}
        onRetry={onRetryError}
        onDismiss={onDismissError}
      />

      {/* Output Card */}
      <section
        aria-label={outputTitle}
        aria-live="polite"
        className="studio-panel overflow-hidden"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--edge)] bg-[var(--surface-2)] px-4 py-2.5">
          <div className="flex items-center gap-2">
            <h2 className="font-display text-[13px] font-semibold uppercase tracking-[0.03em] text-[var(--ink)]">
              {outputTitle}
            </h2>
            {outputBadge ? (
              <span className="rounded-[var(--r-xs)] border border-[var(--edge)] bg-[var(--paper)] px-1.5 py-0.5 font-mono text-[10.5px] font-medium tabular-nums text-[var(--ink-2)]">
                {outputBadge}
              </span>
            ) : null}
          </div>

          <div className="flex items-center gap-1.5">
            {resolvedCopyAll !== undefined ? (
              <CopyButton
                value={resolvedCopyAll}
                label="Copy all"
                disabled={items ? !hasItems : false}
              />
            ) : null}
            {downloadFilename || onDownload ? (
              <DownloadButton
                value={resolvedDownload}
                filename={downloadFilename}
                mimeType={downloadMimeType}
                onDownload={onDownload}
                disabled={items ? !hasItems && !onDownload : false}
              />
            ) : null}
          </div>
        </div>

        {children ? (
          <div className="p-4">{children}</div>
        ) : items && items.length > 0 ? (
          <ul className="divide-y divide-[var(--line-soft)] bg-[var(--field)]">
            {items.map((item) => (
              <li
                key={item.id}
                className="flex items-center justify-between gap-3 px-4 py-2.5"
              >
                <div className="min-w-0 flex-1">
                  {item.label || item.meta ? (
                    <div className="mb-0.5 flex flex-wrap items-center gap-2 text-[11.5px] text-[var(--ink-3)]">
                      {item.label ? (
                        <span className="font-semibold text-[var(--ink-2)]">
                          {item.label}
                        </span>
                      ) : null}
                      {item.meta ? <span className="font-mono">{item.meta}</span> : null}
                    </div>
                  ) : null}
                  <code className="block break-all font-mono text-[13px] text-[var(--ink)]">
                    {item.value}
                  </code>
                </div>
                <CopyButton value={item.value} iconOnly />
              </li>
            ))}
          </ul>
        ) : (
          <div className="bg-[var(--paper)] p-8 text-center">
            <p className="text-[13.5px] font-medium text-[var(--ink-3)]">
              {emptyMessage}
            </p>
          </div>
        )}
      </section>

      {belowFold ? <div>{belowFold}</div> : null}
    </ToolPage>
  );
}
