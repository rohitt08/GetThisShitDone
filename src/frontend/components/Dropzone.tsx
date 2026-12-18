"use client";

import { Upload } from "lucide-react";
import {
  useEffect,
  useRef,
  useState,
  type ClipboardEvent,
  type DragEvent,
  type MutableRefObject,
  type ReactNode,
} from "react";
import { useHotkey } from "@frontend/hooks/useHotkey";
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
  badges?: readonly string[];
  openPickerRef?: MutableRefObject<(() => void) | null>;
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
  badges,
  openPickerRef,
  children,
  className = "",
}: DropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    if (!openPickerRef) return;
    openPickerRef.current = () => inputRef.current?.click();
    return () => {
      openPickerRef.current = null;
    };
  }, [openPickerRef]);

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
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setDragging(false);
        }
      }}
      onDrop={handleDrop}
      onPaste={handlePaste}
      className={`dropzone relative flex flex-col items-center justify-center p-6 text-center ${className}`.trim()}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        aria-label={actionLabel || "Choose files"}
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
            className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-[var(--r)] border border-[var(--edge-strong)] bg-[var(--paper)] text-[var(--accent-ink)]"
          >
            <Upload className="h-5 w-5" strokeWidth={1.75} />
          </span>
          <p className="font-display text-[15px] font-semibold tracking-[-0.015em] text-[var(--ink)]">
            {title}
          </p>
          <p className="mt-1 max-w-md text-[13px] text-[var(--ink-3)]">{subtitle}</p>
          {badges && badges.length > 0 ? (
            <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5">
              {badges.map((badge) => (
                <span
                  key={badge}
                  className="rounded-[4px] border border-[var(--edge-strong)] bg-[var(--paper)] px-2 py-0.5 font-mono text-[10.5px] font-medium text-[var(--ink-2)]"
                >
                  {badge}
                </span>
              ))}
            </div>
          ) : null}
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
