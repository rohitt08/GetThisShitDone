"use client";

import { Upload } from "lucide-react";
import { useRef, useState, type ClipboardEvent, type DragEvent, type ReactNode } from "react";
import { useHotkey } from "@/lib/hooks/useHotkey";
import { Button } from "./Button";

export interface DropzoneProps {
  onFiles: (files: File[]) => void;
  onPasteText?: (text: string) => void;
  accept?: string;
  multiple?: boolean;
  enableOpenShortcut?: boolean;
  title?: string;
  subtitle?: string;
  actionLabel?: string;
  children?: ReactNode;
  className?: string;
}

export function Dropzone({
  onFiles,
  onPasteText,
  accept,
  multiple = true,
  enableOpenShortcut = false,
  title = "Drop files here or click to open",
  subtitle = "Runs 100% locally in your browser. Nothing is uploaded.",
  actionLabel = "Choose file",
  children,
  className = "",
}: DropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  useHotkey(
    "mod+o",
    () => {
      inputRef.current?.click();
    },
    { enabled: enableOpenShortcut }
  );

  const handleFiles = (list: FileList | null) => {
    if (!list || list.length === 0) return;
    onFiles(Array.from(list));
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    handleFiles(e.dataTransfer.files);
  };

  const handlePaste = (e: ClipboardEvent<HTMLDivElement>) => {
    if (e.clipboardData.files.length > 0) {
      e.preventDefault();
      handleFiles(e.clipboardData.files);
      return;
    }
    const text = e.clipboardData.getData("text");
    if (text && onPasteText) {
      e.preventDefault();
      onPasteText(text);
    }
  };

  return (
    <div
      data-active={dragging ? "true" : undefined}
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      onPaste={handlePaste}
      className={`dropzone relative flex flex-col items-center justify-center p-6 text-center ${className}`.trim()}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        onChange={(e) => {
          handleFiles(e.target.files);
          e.target.value = "";
        }}
        className="sr-only"
      />
      {children ?? (
        <>
          <span
            aria-hidden="true"
            className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-[var(--r)] border border-[var(--edge)] bg-[var(--cat-tint)] text-[var(--ink)]"
          >
            <Upload className="h-5 w-5" strokeWidth={2.25} />
          </span>
          <p className="text-[15px] font-bold tracking-[-0.01em] text-[var(--ink)]">
            {title}
          </p>
          <p className="mt-1 max-w-md text-[13px] text-[var(--ink-3)]">{subtitle}</p>
          <div className="mt-4">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => inputRef.current?.click()}
            >
              {actionLabel}
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
