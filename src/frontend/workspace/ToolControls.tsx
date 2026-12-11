"use client";

import { Download, FolderOpen } from "lucide-react";
import { useRef } from "react";
import { Button, type ButtonSize, type ButtonVariant } from "@frontend/components/Button";
import { ErrorNotice } from "@frontend/components/ErrorNotice";
import { toast } from "@frontend/components/Toaster";
import { downloadBlob, downloadText } from "@backend/files/clipboard";
import type { ToolErrorDetail } from "@backend/catalog/types";

export { ToolActionBar } from "./ToolActionBar";
export type { ToolActionBarProps } from "./ToolActionBar";

export type ToolErrorInput = ToolErrorDetail | string | null | undefined;

export function normalizeToolError(error: ToolErrorInput): ToolErrorDetail | null {
  if (!error) return null;
  if (typeof error === "string") {
    return {
      title: "Invalid input",
      reason: error,
      action: "Check your input and try again.",
    };
  }
  return error;
}

export async function readFileAsText(file: File): Promise<string> {
  if (typeof file.text === "function") {
    return file.text();
  }
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : "");
    reader.onerror = () => reject(reader.error ?? new Error("Failed to read file"));
    reader.readAsText(file);
  });
}

export interface ToolErrorBannerProps {
  error: ToolErrorInput;
  onRetry?: () => void;
  onDismiss?: () => void;
  className?: string;
}

export function ToolErrorBanner({
  error,
  onRetry,
  onDismiss,
  className = "",
}: ToolErrorBannerProps) {
  const normalized = normalizeToolError(error);
  if (!normalized) return null;

  return (
    <ErrorNotice
      title={normalized.title}
      reason={normalized.reason}
      action={normalized.action}
      line={normalized.line}
      column={normalized.column}
      onRetry={onRetry}
      onDismiss={onDismiss}
      className={className}
    />
  );
}

export interface FileOpenButtonProps {
  onFiles?: (files: File[]) => void;
  onFileText?: (text: string, file: File) => void;
  accept?: string;
  multiple?: boolean;
  label?: string;
  size?: ButtonSize;
  variant?: ButtonVariant;
  disabled?: boolean;
  className?: string;
}

export function FileOpenButton({
  onFiles,
  onFileText,
  accept,
  multiple = false,
  label = "Open file",
  size = "sm",
  variant = "secondary",
  disabled = false,
  className = "",
}: FileOpenButtonProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleChange = async (list: FileList | null) => {
    if (!list || list.length === 0) return;
    const files = Array.from(list);
    onFiles?.(files);
    if (onFileText && files[0]) {
      try {
        const text = await readFileAsText(files[0]);
        onFileText(text, files[0]);
      } catch {
        toast("Could not read selected file", { tone: "error" });
      }
    }
  };

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        tabIndex={-1}
        accept={accept}
        multiple={multiple}
        aria-label={label}
        onChange={(e) => {
          void handleChange(e.target.files);
          e.target.value = "";
        }}
        className="sr-only"
      />
      <Button
        variant={variant}
        size={size}
        disabled={disabled}
        onClick={() => inputRef.current?.click()}
        leftIcon={<FolderOpen className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />}
        className={className}
      >
        {label}
      </Button>
    </>
  );
}

export interface DownloadButtonProps {
  value?: string | (() => string);
  blob?: Blob | (() => Blob | null);
  filename?: string;
  mimeType?: string;
  label?: string;
  onDownload?: () => void;
  disabled?: boolean;
  size?: ButtonSize;
  variant?: ButtonVariant;
  className?: string;
}

export function DownloadButton({
  value,
  blob,
  filename = "output.txt",
  mimeType = "text/plain;charset=utf-8",
  label = "Download",
  onDownload,
  disabled = false,
  size = "sm",
  variant = "secondary",
  className = "",
}: DownloadButtonProps) {
  const hasStaticText = typeof value === "string" ? value.length > 0 : value !== undefined;
  const hasBlob = blob !== undefined;
  const isDisabled = disabled || (!onDownload && !hasBlob && !hasStaticText);

  const handleClick = () => {
    if (isDisabled) return;
    if (onDownload) {
      onDownload();
      return;
    }
    if (blob) {
      const resolvedBlob = typeof blob === "function" ? blob() : blob;
      if (!resolvedBlob) return;
      if (downloadBlob(resolvedBlob, filename)) {
        toast(`Downloaded ${filename}`, { tone: "success" });
      }
      return;
    }
    if (value !== undefined) {
      const text = typeof value === "function" ? value() : value;
      if (!text) return;
      if (downloadText(text, filename, mimeType)) {
        toast(`Downloaded ${filename}`, { tone: "success" });
      }
    }
  };

  return (
    <Button
      variant={variant}
      size={size}
      disabled={isDisabled}
      onClick={handleClick}
      leftIcon={<Download className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />}
      className={className}
    >
      {label}
    </Button>
  );
}
