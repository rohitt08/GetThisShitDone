"use client";

import { useId, useState, type ClipboardEvent, type DragEvent, type ReactNode } from "react";
import { CopyButton } from "@frontend/components/CopyButton";
import { Textarea } from "@frontend/components/Input";
import { countLines, formatByteDelta, formatBytes, utf8ByteLength } from "@backend/files/clipboard";
import {
  normalizeToolError,
  readFileAsText,
  ToolActionBar,
  ToolErrorBanner,
  type ToolErrorInput,
} from "./ToolControls";
import { ToolPage } from "./ToolPage";
import { useSyncToolStatus } from "./ToolShell";

export interface DualPaneLayoutProps {
  inputValue: string;
  onInputChange?: (value: string) => void;
  outputValue: string;
  inputLabel?: string;
  outputLabel?: string;
  inputPlaceholder?: string;
  outputPlaceholder?: string;
  controls?: ReactNode;
  extraInput?: ReactNode;
  renderInput?: () => ReactNode;
  renderOutput?: () => ReactNode;
  inputActions?: ReactNode;
  outputActions?: ReactNode;
  onSample?: () => void;
  sampleLabel?: string;
  onClear?: () => void;
  onSwap?: () => void;
  swapLabel?: string;
  swapDisabled?: boolean;
  onFiles?: (files: File[]) => void;
  onFileText?: (text: string, file: File) => void;
  accept?: string;
  copyInput?: boolean;
  downloadFilename?: string;
  downloadMimeType?: string;
  onDownload?: () => void;
  downloadLabel?: string;
  monospace?: boolean;
  stacked?: boolean;
  wide?: boolean;
  showStats?: boolean;
  showDelta?: boolean;
  error?: ToolErrorInput;
  onRetryError?: () => void;
  onDismissError?: () => void;
  statusText?: string | null;
  busy?: boolean;
  belowFold?: ReactNode;
  className?: string;
}

export function DualPaneLayout({
  inputValue,
  onInputChange,
  outputValue,
  inputLabel = "Input",
  outputLabel = "Output",
  inputPlaceholder = "Paste or type here…",
  outputPlaceholder = "Result will appear here…",
  controls,
  extraInput,
  renderInput,
  renderOutput,
  inputActions,
  outputActions,
  onSample,
  sampleLabel = "Sample",
  onClear,
  onSwap,
  swapLabel = "Swap",
  swapDisabled = false,
  onFiles,
  onFileText,
  accept,
  copyInput = false,
  downloadFilename,
  downloadMimeType,
  onDownload,
  downloadLabel = "Download",
  monospace = true,
  stacked = false,
  wide = true,
  showStats = true,
  showDelta = true,
  error,
  onRetryError,
  onDismissError,
  statusText,
  busy = false,
  belowFold,
  className = "",
}: DualPaneLayoutProps) {
  const [dragging, setDragging] = useState(false);
  const inputId = useId();
  const outputId = useId();
  const inBytes = utf8ByteLength(inputValue);
  const outBytes = utf8ByteLength(outputValue);
  const inLines = countLines(inputValue);
  const outLines = countLines(outputValue);
  const hasDelta = showDelta && inputValue.length > 0 && outputValue.length > 0;
  const deltaText = hasDelta ? formatByteDelta(inBytes, outBytes) : null;
  const normalizedError = normalizeToolError(error);
  const effectiveStatus =
    statusText !== undefined
      ? statusText
      : hasDelta
        ? deltaText
        : outputValue.length > 0
          ? `${outLines} lines · ${formatBytes(outBytes)}`
          : null;

  useSyncToolStatus(effectiveStatus, normalizedError, busy);
  const canDropFiles = Boolean(onFiles || onFileText);

  const processFiles = async (list: FileList | null) => {
    if (!list || list.length === 0) return;
    const files = Array.from(list);
    onFiles?.(files);
    if (onFileText && files[0]) {
      onFileText(await readFileAsText(files[0]), files[0]);
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    if (!canDropFiles) return;
    e.preventDefault();
    setDragging(false);
    void processFiles(e.dataTransfer.files);
  };

  const handlePaste = (e: ClipboardEvent<HTMLDivElement>) => {
    if (!canDropFiles || e.clipboardData.files.length === 0) return;
    e.preventDefault();
    void processFiles(e.clipboardData.files);
  };

  const clearHandler = onClear ?? (onInputChange ? () => onInputChange("") : undefined);

  return (
    <ToolPage wide={wide} className={className}>
      <div className="studio-card flex flex-wrap items-center justify-between gap-3 px-4 py-2.5">
        <div className="flex min-w-0 flex-wrap items-center gap-2">{controls}</div>
        <ToolActionBar
          onSample={onSample}
          sampleLabel={sampleLabel}
          onFiles={onFiles}
          onFileText={onFileText}
          accept={accept}
          onSwap={onSwap}
          swapLabel={swapLabel}
          swapDisabled={swapDisabled}
          onClear={clearHandler}
          clearDisabled={!inputValue && !outputValue}
        />
      </div>

      {extraInput ? <div>{extraInput}</div> : null}
      <ToolErrorBanner error={normalizedError} onRetry={onRetryError} onDismiss={onDismissError} />

      <div
        className={`studio-panel grid grid-cols-1 overflow-hidden divide-y divide-[var(--edge-strong)] ${
          stacked ? "" : "md:grid-cols-2 md:divide-y-0 md:divide-x"
        }`.trim()}
      >
        <section
          aria-label={`${inputLabel} panel`}
          data-active={dragging ? "true" : undefined}
          onDragOver={canDropFiles ? (e) => { e.preventDefault(); setDragging(true); } : undefined}
          onDragLeave={
            canDropFiles
              ? (e) => {
                  if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                    setDragging(false);
                  }
                }
              : undefined
          }
          onDrop={handleDrop}
          onPaste={handlePaste}
          className={`flex min-w-0 flex-col ${
            dragging ? "ring-2 ring-inset ring-[var(--accent)]" : ""
          }`.trim()}
        >
          <div className="flex min-h-[40px] flex-wrap items-center justify-between gap-2 border-b border-[var(--edge)] bg-[var(--surface-2)] px-3.5 py-1.5">
            <div className="flex items-center gap-2">
              {renderInput ? (
                <span className="font-display text-[12px] font-semibold uppercase tracking-[0.03em] text-[var(--ink)]">{inputLabel}</span>
              ) : (
                <label htmlFor={inputId} className="font-display text-[12px] font-semibold uppercase tracking-[0.03em] text-[var(--ink)]">
                  {inputLabel}
                </label>
              )}
              {showStats ? (
                <span className="rounded-[var(--r-xs)] border border-[var(--edge)] bg-[var(--paper)] px-1.5 py-0.5 font-mono text-[10.5px] tabular-nums text-[var(--ink-3)]">
                  {inLines} {inLines === 1 ? "line" : "lines"} · {formatBytes(inBytes)}
                </span>
              ) : null}
            </div>
            <div className="flex items-center gap-1.5">
              {inputActions}
              {copyInput ? <CopyButton value={inputValue} disabled={!inputValue} /> : null}
            </div>
          </div>
          <div className="flex min-h-[296px] flex-1 flex-col bg-[var(--field)]">
            {renderInput ? (
              renderInput()
            ) : (
              <Textarea
                id={inputId}
                monospace={monospace}
                value={inputValue}
                onChange={(e) => onInputChange?.(e.target.value)}
                placeholder={inputPlaceholder}
                aria-invalid={normalizedError ? true : undefined}
                spellCheck={false}
                className="min-h-[296px] flex-1 rounded-none border-0 shadow-none focus:shadow-none"
              />
            )}
          </div>
        </section>

        <section
          aria-label={`${outputLabel} panel`}
          aria-live="polite"
          className="flex min-w-0 flex-col"
        >
          <div className="flex min-h-[40px] flex-wrap items-center justify-between gap-2 border-b border-[var(--edge)] bg-[var(--surface-2)] px-3.5 py-1.5">
            <div className="flex flex-wrap items-center gap-2">
              {renderOutput ? (
                <span className="font-display text-[12px] font-semibold uppercase tracking-[0.03em] text-[var(--ink)]">{outputLabel}</span>
              ) : (
                <label htmlFor={outputId} className="font-display text-[12px] font-semibold uppercase tracking-[0.03em] text-[var(--ink)]">
                  {outputLabel}
                </label>
              )}
              {showStats ? (
                <span className="rounded-[var(--r-xs)] border border-[var(--edge)] bg-[var(--paper)] px-1.5 py-0.5 font-mono text-[10.5px] tabular-nums text-[var(--ink-3)]">
                  {outLines} {outLines === 1 ? "line" : "lines"} · {formatBytes(outBytes)}
                </span>
              ) : null}
              {deltaText ? (
                <span className="rounded-[var(--r-xs)] border border-[var(--accent)] bg-[var(--accent-soft)] px-1.5 py-0.5 font-mono text-[10.5px] font-medium tabular-nums text-[var(--accent-ink)]">
                  {deltaText}
                </span>
              ) : null}
            </div>
            <div className="flex items-center gap-1.5">
              {outputActions}
              <CopyButton value={outputValue} disabled={!outputValue} />
              {downloadFilename || onDownload ? (
                <ToolActionBar
                  downloadValue={downloadFilename ? outputValue : undefined}
                  downloadFilename={downloadFilename}
                  downloadMimeType={downloadMimeType}
                  onDownload={onDownload}
                  downloadLabel={downloadLabel}
                  downloadDisabled={!outputValue && !onDownload}
                />
              ) : null}
            </div>
          </div>
          <div className="flex min-h-[296px] flex-1 flex-col bg-[var(--field)]">
            {renderOutput ? (
              renderOutput()
            ) : (
              <Textarea
                id={outputId}
                monospace={monospace}
                readOnly
                value={outputValue}
                placeholder={outputPlaceholder}
                spellCheck={false}
                className="min-h-[296px] flex-1 rounded-none border-0 bg-[var(--paper)] shadow-none focus:shadow-none"
              />
            )}
          </div>
        </section>
      </div>

      {belowFold ? <div>{belowFold}</div> : null}
    </ToolPage>
  );
}
