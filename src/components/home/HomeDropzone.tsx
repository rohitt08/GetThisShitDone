"use client";

import { ArrowRight, FileText, Sparkles, Upload, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Dropzone } from "@/components/ui/Dropzone";
import { classifyText, detectFiles, type DetectedFile } from "@/lib/file/detect";
import { TOOL_COUNT, toolsForKind } from "@/lib/registry";
import { FILE_KIND_LABEL } from "@/lib/registry/categories";
import type { FileKind, ToolMetadata } from "@/lib/registry/types";
import { setHandoff } from "@/lib/storage/handoff";
import { recordFileOpen } from "@/lib/storage/recents";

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
      [JSON.stringify({ service: "unikit", local: true, tools: TOOL_COUNT }, null, 2)],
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
    <section aria-label="Universal file classifier" className="mb-10">
      <Dropzone
        enableOpenShortcut
        openPickerRef={openPickerRef}
        onFiles={(files) => void handleFiles(files)}
        onPasteText={handlePasteText}
        className="min-h-[190px]"
      >
        {detected.length === 0 && !pastedText ? (
          <div className="flex w-full flex-col items-center">
            <div className="mb-3 flex w-full items-center justify-between gap-2">
              <span
                aria-hidden="true"
                className="inline-flex h-12 w-12 -rotate-3 items-center justify-center rounded-[var(--r)] border border-[var(--edge-strong)] bg-[var(--surface)] text-[var(--ink)] shadow-[var(--sh-sm)]"
              >
                <Upload className="h-5 w-5" strokeWidth={2.25} />
              </span>
              <span className="rounded-[4px] border border-[var(--edge)] bg-[var(--surface)] px-2 py-0.5 font-mono text-[11px] font-bold text-[var(--ink-2)]">
                Universal drop
              </span>
            </div>
            <p className="text-[18px] font-extrabold tracking-[-0.02em] text-[var(--ink)]">
              Drop a file, paste text, or press Ctrl+O
            </p>
            <p className="mt-1 max-w-md text-[13px] text-[var(--ink-3)]">
              Magic-byte and text detection matches images, PDFs, JSON, SQL, YAML, CSV, archives, and binary files locally.
            </p>
            <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5">
              {["Image", "PDF", "JSON", "CSV", "SVG", "ZIP", "Code"].map((kind) => (
                <span
                  key={kind}
                  className="rounded-[3px] border border-[var(--edge)] bg-[var(--surface)] px-1.5 py-0.5 font-mono text-[10.5px] font-semibold text-[var(--ink-3)]"
                >
                  {kind}
                </span>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
              <Button
                size="sm"
                variant="secondary"
                onClick={() => openPickerRef.current?.()}
              >
                Choose file
              </Button>
              <Button
                size="sm"
                variant="ghost"
                leftIcon={<Sparkles className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />}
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
                    className="inline-flex items-center gap-2 rounded-[var(--r-sm)] border border-[var(--edge)] bg-[var(--surface)] px-2.5 py-1 text-[12.5px] font-semibold text-[var(--ink)]"
                  >
                    <FileText className="h-3.5 w-3.5 text-[var(--ink-3)]" strokeWidth={2.5} aria-hidden="true" />
                    <span>{item.name}</span>
                    <span className="rounded-[3px] border border-[var(--edge)] bg-[var(--cat)] px-1 font-mono text-[10.5px] font-bold text-[var(--on-cat)]">
                      {FILE_KIND_LABEL[item.kind]} · {item.format.toUpperCase()}
                    </span>
                    <span className="font-mono text-[11px] text-[var(--ink-3)]">
                      {item.size < 1024 ? `${item.size} B` : `${(item.size / 1024).toFixed(1)} KB`}
                    </span>
                  </span>
                ))}
                {pastedText ? (
                  <span className="inline-flex items-center gap-2 rounded-[var(--r-sm)] border border-[var(--edge)] bg-[var(--surface)] px-2.5 py-1 text-[12.5px] font-semibold text-[var(--ink)]">
                    <span>Pasted snippet</span>
                    <span className="rounded-[3px] border border-[var(--edge)] bg-[var(--cat)] px-1 font-mono text-[10.5px] font-bold text-[var(--on-cat)]">
                      {FILE_KIND_LABEL[pastedText.kind]}
                    </span>
                  </span>
                ) : null}
              </div>

              <Button
                size="sm"
                variant="ghost"
                leftIcon={<X className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />}
                onClick={() => {
                  setDetected([]);
                  setPastedText(null);
                }}
              >
                Clear
              </Button>
            </div>

            <div className="mt-4">
              <p className="label mb-2.5">Recommended tools</p>
              <div className="flex flex-wrap gap-2.5">
                {recommendedTools.map((tool, index) => (
                  <Button
                    key={tool.id}
                    size="sm"
                    variant={index === 0 ? "primary" : "secondary"}
                    onClick={() => void openRecommendedTool(tool)}
                    rightIcon={<ArrowRight className="h-3.5 w-3.5" strokeWidth={2.75} aria-hidden="true" />}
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
