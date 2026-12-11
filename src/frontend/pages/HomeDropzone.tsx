"use client";

import { ArrowRight, FileText, Sparkles, Upload, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import { Button } from "@frontend/components/Button";
import { Dropzone } from "@frontend/components/Dropzone";
import { classifyText, detectFiles, type DetectedFile } from "@backend/files/detect";
import { TOOL_COUNT, toolsForKind } from "@backend/catalog";
import { FILE_KIND_LABEL } from "@backend/catalog/categories";
import type { FileKind, ToolMetadata } from "@backend/catalog/types";
import { setHandoff } from "@backend/storage/handoff";
import { recordFileOpen } from "@backend/storage/recents";

export function HomeDropzone() {
  const router = useRouter();
  const openPickerRef = useRef<(() => void) | null>(null);
  const [detected, setDetected] = useState<DetectedFile[]>([]);
  const [pastedText, setPastedText] = useState<{
    text: string;
    kind: Exclude<FileKind, "unknown" | "any">;
    format: string;
  } | null>(null);

  const handleFiles = async (files: File[]) => {
    setPastedText(null);
    const items = await detectFiles(files);
    setDetected(items);
  };

  const handlePasteText = (text: string) => {
    setDetected([]);
    const match = classifyText(text);
    setPastedText({ text, kind: match.kind, format: match.format });
  };

  const handleLoadSampleJson = async () => {
    const sample = new File(
      [JSON.stringify({ service: "getthisshitdone", local: true, tools: TOOL_COUNT }, null, 2)],
      "sample.json",
      { type: "application/json" }
    );
    await handleFiles([sample]);
  };

  const activeKind: FileKind | null =
    detected.length > 0
      ? detected[0]!.kind
      : pastedText
        ? pastedText.kind
        : null;

  const recommendedTools = useMemo<ToolMetadata[]>(() => {
    if (!activeKind) return [];
    return toolsForKind(activeKind, { multiple: detected.length > 1 }).slice(0, 6);
  }, [activeKind, detected.length]);

  const openRecommendedTool = async (tool: ToolMetadata) => {
    if (detected.length > 0) {
      setHandoff(tool.id, {
        files: detected.map((d) => d.file),
        source: "home",
      });
      await Promise.all(
        detected.map((d) =>
          recordFileOpen(d.file, { kind: d.kind, format: d.format }, tool.id)
        )
      );
    } else if (pastedText) {
      setHandoff(tool.id, { text: pastedText.text, source: "home" });
    }
    router.push(`/tools/${tool.id}/`);
  };

  return (
    <section aria-label="Universal file classifier">
      <Dropzone
        enableOpenShortcut
        openPickerRef={openPickerRef}
        onFiles={(files) => void handleFiles(files)}
        onPasteText={handlePasteText}
        className="min-h-[212px]"
      >
        {detected.length === 0 && !pastedText ? (
          <div className="flex w-full flex-col items-center">
            <div className="mb-3 flex w-full items-center justify-between gap-2">
              <span
                aria-hidden="true"
                className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--r)] border border-[var(--edge-strong)] bg-[var(--paper)] text-[var(--accent-ink)]"
              >
                <Upload className="h-5 w-5" strokeWidth={1.75} />
              </span>
              <span className="rounded-[var(--r-xs)] border border-[var(--edge-strong)] bg-[var(--paper)] px-2 py-0.5 font-mono text-[11px] font-medium text-[var(--ink-2)]">
                Universal drop
              </span>
            </div>
            <p className="font-display text-[16px] font-bold tracking-[-0.02em] text-[var(--ink)]">
              Drop a file, paste text, or press Ctrl+O
            </p>
            <p className="mt-1 max-w-sm text-[12.5px] text-[var(--ink-3)]">
              Magic-byte &amp; text detection matches images, PDFs, JSON, SQL, YAML, CSV, SVG, and archives locally.
            </p>
            <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5">
              {["Image", "PDF", "JSON", "CSV", "SVG", "ZIP", "Code"].map((kind) => (
                <span
                  key={kind}
                  className="rounded-[var(--r-xs)] border border-[var(--edge-strong)] bg-[var(--paper)] px-1.5 py-0.5 font-mono text-[10.5px] font-medium text-[var(--ink-3)]"
                >
                  {kind}
                </span>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              <Button
                size="sm"
                variant="primary"
                onClick={() => openPickerRef.current?.()}
              >
                Choose file
              </Button>
              <Button
                size="sm"
                variant="ghost"
                leftIcon={<Sparkles className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />}
                onClick={() => void handleLoadSampleJson()}
              >
                Try sample JSON
              </Button>
            </div>
          </div>
        ) : (
          <div className="w-full text-left">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--edge)] pb-3">
              <div className="flex flex-wrap items-center gap-2">
                {detected.map((item) => (
                  <span
                    key={`${item.name}-${item.size}`}
                    className="inline-flex items-center gap-2 rounded-[var(--r)] border border-[var(--edge-strong)] bg-[var(--paper)] px-2.5 py-1 text-[12.5px] font-medium text-[var(--ink)]"
                  >
                    <FileText className="h-3.5 w-3.5 text-[var(--ink-3)]" strokeWidth={1.75} aria-hidden="true" />
                    <span>{item.name}</span>
                    <span className="rounded-[var(--r-xs)] border border-[var(--accent)] bg-[var(--accent-soft)] px-1.5 py-0.5 font-mono text-[10.5px] font-semibold text-[var(--accent-ink)]">
                      {FILE_KIND_LABEL[item.kind]} · {item.format.toUpperCase()}
                    </span>
                    <span className="font-mono text-[11px] text-[var(--ink-3)]">
                      {item.size < 1024 ? `${item.size} B` : `${(item.size / 1024).toFixed(1)} KB`}
                    </span>
                  </span>
                ))}
                {pastedText ? (
                  <span className="inline-flex items-center gap-2 rounded-[var(--r)] border border-[var(--edge-strong)] bg-[var(--paper)] px-2.5 py-1 text-[12.5px] font-medium text-[var(--ink)]">
                    <span>Pasted snippet</span>
                    <span className="rounded-[var(--r-xs)] border border-[var(--accent)] bg-[var(--accent-soft)] px-1.5 py-0.5 font-mono text-[10.5px] font-semibold text-[var(--accent-ink)]">
                      {FILE_KIND_LABEL[pastedText.kind]}
                    </span>
                  </span>
                ) : null}
              </div>

              <Button
                size="sm"
                variant="ghost"
                leftIcon={<X className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />}
                onClick={() => {
                  setDetected([]);
                  setPastedText(null);
                }}
              >
                Clear
              </Button>
            </div>

            <div className="mt-4">
              <p className="label mb-2">Recommended tools</p>
              <div className="flex flex-wrap gap-2">
                {recommendedTools.map((tool, index) => (
                  <Button
                    key={tool.id}
                    size="sm"
                    variant={index === 0 ? "primary" : "secondary"}
                    onClick={() => void openRecommendedTool(tool)}
                    rightIcon={<ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />}
                  >
                    {tool.action ?? tool.name}
                  </Button>
                ))}
              </div>
            </div>
          </div>
        )}
      </Dropzone>
    </section>
  );
}
