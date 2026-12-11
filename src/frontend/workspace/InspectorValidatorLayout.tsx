"use client";

import { AlertCircle, CheckCircle2 } from "lucide-react";
import type { ReactNode } from "react";
import { CopyButton } from "@frontend/components/CopyButton";
import { ToolActionBar, ToolErrorBanner, type ToolErrorInput } from "./ToolControls";
import { ToolPage } from "./ToolPage";
import { useSyncToolStatus } from "./ToolShell";

export interface InspectorMetric {
  readonly label: string;
  readonly value: string | number;
  readonly tone?: "default" | "success" | "warning" | "error";
  readonly monospace?: boolean;
  readonly copyValue?: string;
}

export interface InspectorValidation {
  readonly valid: boolean;
  readonly label: string;
  readonly detail?: string;
}

export interface InspectorSectionProps {
  title: string;
  badge?: string;
  copyValue?: string | (() => string);
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function InspectorSection({
  title,
  badge,
  copyValue,
  actions,
  children,
  className = "",
}: InspectorSectionProps) {
  return (
    <section aria-label={title} className={`studio-panel overflow-hidden ${className}`.trim()}>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--edge)] bg-[var(--surface-2)] px-4 py-2.5">
        <div className="flex items-center gap-2">
          <h2 className="font-display text-[13px] font-semibold uppercase tracking-[0.03em] text-[var(--ink)]">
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
        </div>
      </div>
      <div className="p-4">{children}</div>
    </section>
  );
}

const METRIC_TONE_CLASS: Record<NonNullable<InspectorMetric["tone"]>, string> = {
  default: "text-[var(--ink)]",
  success: "text-[var(--success)]",
  warning: "text-[var(--warning)]",
  error: "text-[var(--danger)]",
};

export interface InspectorValidatorLayoutProps {
  controls?: ReactNode;
  inputSection: ReactNode;
  validation?: InspectorValidation | null;
  metrics?: readonly InspectorMetric[];
  children: ReactNode;
  onSample?: () => void;
  sampleLabel?: string;
  onFiles?: (files: File[]) => void;
  onFileText?: (text: string, file: File) => void;
  accept?: string;
  onClear?: () => void;
  clearDisabled?: boolean;
  copyValue?: string | (() => string);
  downloadValue?: string | (() => string);
  downloadFilename?: string;
  downloadMimeType?: string;
  onDownload?: () => void;
  error?: ToolErrorInput;
  onRetryError?: () => void;
  onDismissError?: () => void;
  statusText?: string | null;
  busy?: boolean;
  wide?: boolean;
  className?: string;
}

export function InspectorValidatorLayout({
  controls,
  inputSection,
  validation,
  metrics,
  children,
  onSample,
  sampleLabel,
  onFiles,
  onFileText,
  accept,
  onClear,
  clearDisabled,
  copyValue,
  downloadValue,
  downloadFilename,
  downloadMimeType,
  onDownload,
  error,
  onRetryError,
  onDismissError,
  statusText,
  busy = false,
  wide = true,
  className = "",
}: InspectorValidatorLayoutProps) {
  useSyncToolStatus(statusText ?? validation?.label ?? null, error, busy);

  return (
    <ToolPage wide={wide} className={className}>
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 flex-wrap items-center gap-2">{controls}</div>

        <ToolActionBar
          onSample={onSample}
          sampleLabel={sampleLabel}
          onFiles={onFiles}
          onFileText={onFileText}
          accept={accept}
          onClear={onClear}
          clearDisabled={clearDisabled}
          copyValue={copyValue}
          downloadValue={downloadValue}
          downloadFilename={downloadFilename}
          downloadMimeType={downloadMimeType}
          onDownload={onDownload}
        />
      </div>

      {/* Primary Input / Expression / Dropzone Section */}
      <div>{inputSection}</div>

      {/* Error State */}
      <ToolErrorBanner
        error={error}
        onRetry={onRetryError}
        onDismiss={onDismissError}
      />

      {/* Validation Status Banner */}
      {validation ? (
        <div
          role="status"
          aria-live="polite"
          className={`flex flex-wrap items-center justify-between gap-2 rounded-[var(--r)] border px-4 py-2.5 ${
            validation.valid
              ? "border-[var(--success)] bg-[var(--success-soft)]"
              : "border-[var(--danger)] bg-[var(--danger-soft)]"
          }`}
        >
          <div className="flex items-center gap-2">
            {validation.valid ? (
              <CheckCircle2
                className="h-4 w-4 shrink-0 text-[var(--success)]"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            ) : (
              <AlertCircle
                className="h-4 w-4 shrink-0 text-[var(--danger)]"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            )}
            <span
              className={`text-[13px] font-semibold ${
                validation.valid ? "text-[var(--success)]" : "text-[var(--danger)]"
              }`}
            >
              {validation.label}
            </span>
          </div>
          {validation.detail ? (
            <span className="font-mono text-[12px] text-[var(--ink-2)]">
              {validation.detail}
            </span>
          ) : null}
        </div>
      ) : null}

      {/* Summary Metric Strip */}
      {metrics && metrics.length > 0 ? <InspectorMetricGrid metrics={metrics} /> : null}

      {/* Structured Inspection Panels */}
      <div aria-live="polite" className="flex flex-col gap-4">
        {children}
      </div>
    </ToolPage>
  );
}

export function InspectorMetricGrid({
  metrics,
  className = "",
}: {
  metrics: readonly InspectorMetric[];
  className?: string;
}) {
  if (metrics.length === 0) return null;
  return (
    <div className={`grid grid-cols-2 gap-3 sm:grid-cols-4 ${className}`.trim()}>
      {metrics.map((metric) => (
        <div
          key={metric.label}
          className="card-flat flex items-start justify-between gap-2 p-3.5"
        >
          <div className="min-w-0">
            <p className="label">{metric.label}</p>
            <p
              className={`mt-1 truncate text-[16px] font-bold tabular-nums ${
                metric.monospace !== false ? "font-mono text-[14px]" : ""
              } ${METRIC_TONE_CLASS[metric.tone ?? "default"]}`}
            >
              {metric.value}
            </p>
          </div>
          {metric.copyValue ? <CopyButton value={metric.copyValue} iconOnly /> : null}
        </div>
      ))}
    </div>
  );
}
