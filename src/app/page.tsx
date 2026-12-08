"use client";

import { ArrowRight, Briefcase, FileText, Sparkles, Upload, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { DesktopBreadcrumbBar } from "@/components/shell/AppShell";
import { MobileCategoryStrip } from "@/components/shell/MobileCategoryStrip";
import { Button } from "@/components/ui/Button";
import { Dropzone } from "@/components/ui/Dropzone";
import { ToolCard } from "@/components/ui/ToolCard";
import { ToolIcon } from "@/components/ui/ToolIcon";
import { formatBytes } from "@/lib/file/clipboard";
import { classifyText, detectFiles, type DetectedFile } from "@/lib/file/detect";
import { getTool, TOOL_COUNT, toolsForKind } from "@/lib/registry";
import { CATEGORIES, categoryHref, FILE_KIND_LABEL } from "@/lib/registry/categories";
import type { FileKind, ToolMetadata } from "@/lib/registry/types";
import { setHandoff } from "@/lib/storage/handoff";
import { recordFileOpen } from "@/lib/storage/recents";

export default function HomePage() {
  const router = useRouter();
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
      [JSON.stringify({ service: "unikit", local: true, tools: 548 }, null, 2)],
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

  const homePopularTools = useMemo(
    () =>
      [
        "photo-editor",
        "pdf-merge",
        "pdf-compress",
        "json-studio",
        "regex-tester",
        "word-counter",
        "invoice-generator",
        "password-generator",
      ]
        .map((id) => getTool(id))
        .filter((t): t is ToolMetadata => Boolean(t)),
    []
  );

  return (
    <div data-cat="developer" className="flex flex-col">
      <DesktopBreadcrumbBar backHref="/images/" backLabel="Directory" eyebrow={`Home · ${TOOL_COUNT} Tools`} />

      <div className="mx-auto w-full max-w-[1180px] px-4 py-6 md:px-10 md:py-10">
        <MobileCategoryStrip />

        <section className="mb-8">
          <div className="flex flex-wrap items-center gap-3">
            <span className="local-note">Everything runs locally in your browser</span>
            <span className="rounded-[4px] border border-[var(--edge)] bg-[var(--surface-2)] px-2 py-0.5 font-mono text-[11px] font-bold text-[var(--ink-2)]">
              {TOOL_COUNT} TOOLS · ZERO UPLOADS
            </span>
          </div>
          <h1 className="mt-3 text-[36px] font-extrabold leading-[0.98] tracking-[-0.04em] text-[var(--ink)] sm:text-[44px] md:text-[56px]">
            Local tools for files, data &amp; code
          </h1>
          <p className="mt-3 max-w-2xl text-[16px] font-medium leading-snug text-[var(--ink-2)] md:text-[18px]">
            Drop a file or paste anything below to jump straight into a matching tool, or browse the directory. Nothing is uploaded.
          </p>
        </section>

        {/* Universal Dropzone */}
        <section aria-label="Universal file classifier" className="mb-10">
          <Dropzone
            enableOpenShortcut
            onFiles={(files) => void handleFiles(files)}
            onPasteText={handlePasteText}
            className="min-h-[190px]"
          >
            {detected.length === 0 && !pastedText ? (
              <div className="flex flex-col items-center">
                <span
                  aria-hidden="true"
                  className="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-[var(--r)] border border-[var(--edge)] bg-[var(--cat-tint)] text-[var(--ink)]"
                >
                  <Upload className="h-5 w-5" strokeWidth={2.25} />
                </span>
                <p className="text-[16px] font-bold tracking-[-0.01em] text-[var(--ink)]">
                  Drop a file, paste text, or press Ctrl+O
                </p>
                <p className="mt-1 max-w-md text-[13px] text-[var(--ink-3)]">
                  Magic-byte and text detection automatically matches JSON, SQL, YAML, HTML, CSV, images, PDFs and binary files locally.
                </p>
                <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      const input = document.querySelector<HTMLInputElement>(
                        '.dropzone input[type="file"]'
                      );
                      input?.click();
                    }}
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
                          {formatBytes(item.size)}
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

        {/* Categories Directory */}
        <section aria-labelledby="home-categories-heading">
          <div className="mb-4 flex items-center gap-4">
            <h2
              id="home-categories-heading"
              className="text-[24px] font-extrabold leading-none tracking-[-0.03em] text-[var(--ink)]"
            >
              Toolbox categories
            </h2>
            <span aria-hidden="true" className="h-px flex-1 bg-[var(--edge)]" />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {CATEGORIES.map((cat) => {
              const isDeveloper = cat.id === "developer";
              return (
                <Link
                  key={cat.id}
                  href={categoryHref(cat.id)}
                  prefetch={isDeveloper ? undefined : false}
                  data-cat={cat.id}
                  className="card press group flex flex-col justify-between gap-3 p-4 no-underline"
                >
                  <div className="flex items-start justify-between gap-2">
                    <ToolIcon icon={cat.icon} category={cat.id} size="md" />
                    <span className="rounded-[3px] border border-[var(--edge)] bg-[var(--surface-2)] px-1.5 py-0.5 font-mono text-[11px] font-bold text-[var(--ink-2)]">
                      {cat.count} tools
                    </span>
                  </div>
                  <div>
                    <h3 className="text-[16px] font-bold tracking-[-0.02em] text-[var(--ink)]">
                      {cat.title}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-[13px] leading-snug text-[var(--ink-3)]">
                      {cat.description}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Popular Tools Strip */}
        <section aria-labelledby="home-popular-heading" className="mt-12">
          <div className="mb-4 flex items-center gap-4">
            <h2
              id="home-popular-heading"
              className="text-[24px] font-extrabold leading-none tracking-[-0.03em] text-[var(--ink)]"
            >
              Most used tools
            </h2>
            <span aria-hidden="true" className="h-px flex-1 bg-[var(--edge)]" />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {homePopularTools.map((tool) => (
              <ToolCard key={tool.id} tool={tool} variant="compact" />
            ))}
          </div>
        </section>

        {/* Local Career Toolkit Spotlight */}
        <section className="mt-10">
          <Link
            href="/career/"
            prefetch={false}
            data-cat="career"
            className="card press flex flex-wrap items-center justify-between gap-4 p-5 no-underline"
            style={{ backgroundColor: "color-mix(in srgb, var(--sky) 18%, var(--surface))" }}
          >
            <div className="flex items-center gap-3.5">
              <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--r-sm)] border border-[var(--edge)] bg-[var(--sky)] text-[var(--on-cat)] shadow-[var(--sh-sm)]">
                <Briefcase className="h-5 w-5" strokeWidth={2.25} aria-hidden="true" />
              </span>
              <div>
                <h3 className="text-[16px] font-extrabold tracking-[-0.02em] text-[var(--ink)]">
                  Career &amp; Resume Toolkit
                </h3>
                <p className="text-[13px] text-[var(--ink-2)]">
                  ATS keyword matcher, total compensation breakdown &amp; LinkedIn bio polisher — 100% offline.
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-[var(--r-sm)] border border-[var(--edge)] bg-[var(--surface)] px-3 py-1.5 text-[12.5px] font-bold text-[var(--ink)]">
              <span>Open Toolkit</span>
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />
            </span>
          </Link>
        </section>
      </div>
    </div>
  );
}
