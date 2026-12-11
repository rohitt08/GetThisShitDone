"use client";

import type { ReactNode } from "react";
import { CopyButton } from "@frontend/components/CopyButton";
import { Field, NumberInput } from "@frontend/components/Input";
import { ToolActionBar, ToolErrorBanner, type ToolErrorInput } from "./ToolControls";
import { ToolPage } from "./ToolPage";
import { useSyncToolStatus } from "./ToolShell";

export interface NumFieldProps {
  label: string;
  value: number | string;
  onChange: (value: string) => void;
  min?: number;
  max?: number;
  step?: number | "any";
  prefix?: string;
  suffix?: string;
  hint?: string;
  error?: string;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}

export function NumField({
  label,
  value,
  onChange,
  min,
  max,
  step,
  prefix,
  suffix,
  hint,
  error,
  placeholder,
  disabled,
  className = "",
}: NumFieldProps) {
  return (
    <Field label={label} hint={hint} error={error} className={className}>
      {(controlProps) => (
        <NumberInput
          {...controlProps}
          value={value}
          onChange={onChange}
          min={min}
          max={max}
          step={step}
          prefix={prefix}
          suffix={suffix}
          placeholder={placeholder}
          disabled={disabled}
        />
      )}
    </Field>
  );
}

export interface ResultCardProps {
  label: string;
  value: string | number;
  detail?: string;
  copyValue?: string;
  monospace?: boolean;
  highlight?: boolean;
  extra?: ReactNode;
  className?: string;
}

export function ResultCard({
  label,
  value,
  detail,
  copyValue,
  monospace = true,
  highlight = false,
  extra,
  className = "",
}: ResultCardProps) {
  const stringValue = String(value);
  const copyTextValue = copyValue ?? stringValue;

  return (
    <div
      className={`studio-card flex flex-col justify-between gap-2 p-4 ${
        highlight ? "border-[var(--accent)] bg-[var(--accent-soft)]" : ""
      } ${className}`.trim()}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="label">{label}</p>
          <p
            className={`mt-1 break-all font-display text-[22px] font-bold leading-tight tracking-[-0.02em] tabular-nums text-[var(--ink)] ${
              monospace ? "font-mono text-[19px]" : ""
            }`}
          >
            {stringValue}
          </p>
          {detail ? (
            <p className="mt-1 text-[12.5px] leading-snug text-[var(--ink-3)]">{detail}</p>
          ) : null}
        </div>

        <CopyButton value={copyTextValue} disabled={!copyTextValue} />
      </div>

      {extra ? <div className="border-t border-[var(--line-soft)] pt-2">{extra}</div> : null}
    </div>
  );
}

export interface CalcLayoutProps {
  inputsTitle?: string;
  inputs: ReactNode;
  inputsFooter?: ReactNode;
  resultsTitle?: string;
  results: ReactNode;
  resultsHeaderExtra?: ReactNode;
  controls?: ReactNode;
  belowFold?: ReactNode;
  onSample?: () => void;
  sampleLabel?: string;
  onReset?: () => void;
  onClear?: () => void;
  copyAllValue?: string | (() => string);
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

export function CalcLayout({
  inputsTitle = "Inputs",
  inputs,
  inputsFooter,
  resultsTitle = "Results",
  results,
  resultsHeaderExtra,
  controls,
  belowFold,
  onSample,
  sampleLabel,
  onReset,
  onClear,
  copyAllValue,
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
}: CalcLayoutProps) {
  useSyncToolStatus(statusText, error, busy);

  const hasTopActions = Boolean(
    controls ||
      onSample ||
      onReset ||
      onClear ||
      copyAllValue !== undefined ||
      onDownload ||
      downloadValue !== undefined
  );

  return (
    <ToolPage wide={wide} className={className}>
      {hasTopActions ? (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">{controls}</div>
          <ToolActionBar
            onSample={onSample}
            sampleLabel={sampleLabel}
            onReset={onReset}
            onClear={onClear}
            copyValue={copyAllValue}
            copyLabel="Copy all"
            downloadValue={downloadValue}
            downloadFilename={downloadFilename}
            downloadMimeType={downloadMimeType}
            onDownload={onDownload}
          />
        </div>
      ) : null}

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        {/* Left Inputs Panel */}
        <section aria-label={inputsTitle} className="studio-panel flex flex-col gap-4 p-5">
          <div className="flex items-center justify-between gap-2 border-b border-[var(--line-soft)] pb-3">
            <h2 className="font-display text-[15px] font-bold tracking-[-0.015em] text-[var(--ink)]">
              {inputsTitle}
            </h2>
          </div>

          <div className="flex flex-col gap-3.5">{inputs}</div>

          {inputsFooter ? (
            <div className="border-t border-[var(--line-soft)] pt-3">{inputsFooter}</div>
          ) : null}
        </section>

        {/* Right Live Results Panel */}
        <section
          aria-label={resultsTitle}
          aria-live="polite"
          className="flex min-w-0 flex-col gap-3"
        >
          {resultsHeaderExtra ? (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="label">{resultsTitle}</p>
              {resultsHeaderExtra}
            </div>
          ) : null}

          <ToolErrorBanner
            error={error}
            onRetry={onRetryError}
            onDismiss={onDismissError}
          />

          <div className="flex flex-col gap-3">{results}</div>
        </section>
      </div>

      {belowFold ? <div>{belowFold}</div> : null}
    </ToolPage>
  );
}
