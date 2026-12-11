"use client";

import { ArrowLeftRight, FileText, RotateCcw, X } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@frontend/components/Button";
import { CopyButton } from "@frontend/components/CopyButton";
import { useHydrated } from "@frontend/hooks/useHydrated";
import { DownloadButton, FileOpenButton } from "./ToolControls";

export interface ToolActionBarProps {
  onSample?: () => void;
  sampleLabel?: string;
  onFiles?: (files: File[]) => void;
  onFileText?: (text: string, file: File) => void;
  accept?: string;
  multipleFiles?: boolean;
  fileLabel?: string;
  onSwap?: () => void;
  swapLabel?: string;
  swapDisabled?: boolean;
  onReset?: () => void;
  resetLabel?: string;
  onClear?: () => void;
  clearLabel?: string;
  clearDisabled?: boolean;
  copyValue?: string | (() => string);
  copyLabel?: string;
  copyDisabled?: boolean;
  downloadValue?: string | (() => string);
  downloadBlob?: Blob | (() => Blob | null);
  downloadFilename?: string;
  downloadMimeType?: string;
  onDownload?: () => void;
  downloadLabel?: string;
  downloadDisabled?: boolean;
  extra?: ReactNode;
  statusText?: string;
  children?: ReactNode;
  className?: string;
}

export function ToolActionBar({
  onSample,
  sampleLabel = "Sample",
  onFiles,
  onFileText,
  accept,
  multipleFiles = false,
  fileLabel = "Open file",
  onSwap,
  swapLabel = "Swap",
  swapDisabled = false,
  onReset,
  resetLabel = "Reset",
  onClear,
  clearLabel = "Clear",
  clearDisabled = false,
  copyValue,
  copyLabel = "Copy",
  copyDisabled = false,
  downloadValue,
  downloadBlob,
  downloadFilename,
  downloadMimeType,
  onDownload,
  downloadLabel = "Download",
  downloadDisabled = false,
  extra,
  statusText,
  children,
  className = "",
}: ToolActionBarProps) {
  const hydrated = useHydrated();
  const showDownload =
    onDownload !== undefined || downloadValue !== undefined || downloadBlob !== undefined;

  return (
    <div
      className={`flex flex-wrap items-center ${
        children ? "justify-between gap-3" : "gap-1.5"
      } ${className}`.trim()}
    >
      {children}
      {onSample ? (
        <Button
          size="sm"
          variant="secondary"
          disabled={!hydrated}
          onClick={onSample}
          leftIcon={<FileText className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />}
        >
          {sampleLabel}
        </Button>
      ) : null}

      {onFiles || onFileText ? (
        <FileOpenButton
          onFiles={onFiles}
          onFileText={onFileText}
          accept={accept}
          multiple={multipleFiles}
          label={fileLabel}
          disabled={!hydrated}
        />
      ) : null}

      {onSwap ? (
        <Button
          size="sm"
          variant="secondary"
          disabled={!hydrated || swapDisabled}
          onClick={onSwap}
          leftIcon={<ArrowLeftRight className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />}
        >
          {swapLabel}
        </Button>
      ) : null}

      {onReset ? (
        <Button
          size="sm"
          variant="ghost"
          disabled={!hydrated}
          onClick={onReset}
          leftIcon={<RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />}
        >
          {resetLabel}
        </Button>
      ) : null}

      {onClear ? (
        <Button
          size="sm"
          variant="ghost"
          disabled={!hydrated || clearDisabled}
          onClick={onClear}
          leftIcon={<X className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />}
        >
          {clearLabel}
        </Button>
      ) : null}

      {copyValue !== undefined ? (
        <CopyButton value={copyValue} label={copyLabel} disabled={copyDisabled} />
      ) : null}

      {showDownload ? (
        <DownloadButton
          value={downloadValue}
          blob={downloadBlob}
          filename={downloadFilename}
          mimeType={downloadMimeType}
          onDownload={onDownload}
          label={downloadLabel}
          disabled={downloadDisabled}
        />
      ) : null}

      {extra}
      {statusText ? (
        <span className="ms-auto font-mono text-[11.5px] font-medium text-[var(--ink-3)]">
          {statusText}
        </span>
      ) : null}
    </div>
  );
}
