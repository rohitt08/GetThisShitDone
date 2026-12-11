"use client";

import { Download, Sparkles } from "lucide-react";
import { useState } from "react";
import { Input, Select, Textarea, ToolActionBar, ToolErrorBanner, ToolPage, useSyncToolStatus } from "@frontend/workspace";
import { WorkbenchPane } from "@frontend/workspace/WorkbenchPane";
import { Button } from "@frontend/components/Button";
import { SegmentedControl, type SegmentOption } from "@frontend/components/Toggle";
import type { ToolEngineProps, ToolErrorDetail } from "@backend/catalog/types";
import {
  generatePdfFromText,
  type PdfPagePreset,
  type TextPdfSource,
} from "@backend/processors/text-to-pdf";

const SOURCE_OPTIONS: readonly SegmentOption<TextPdfSource>[] = [
  { value: "text", label: "Plain Text" },
  { value: "markdown", label: "Markdown" },
  { value: "html", label: "HTML" },
];

const SAMPLES: Record<TextPdfSource, string> = {
  text: "GetThisShitDone Local PDF Export\n\nEvery word in this document was paginated and typeset inside your browser using pdf-lib with zero server uploads.\n\nEnjoy fast, private PDF generation anytime.",
  markdown: "# GetThisShitDone Architecture Notes\n\n## Privacy Guarantees\n- Zero server uploads\n- Offline Web Worker execution\n- Direct client-side PDF generation\n\nBuilt with local-first web standards.",
  html: "<h1>GetThisShitDone HTML to PDF</h1><p>This sanitized HTML markup is parsed securely with DOMPurify and rendered cleanly into PDF pages locally.</p>",
};

export default function TextToPdfEngine({ preset, initialText }: ToolEngineProps) {
  const initSource: TextPdfSource =
    preset?.source === "markdown" ? "markdown" : preset?.source === "html" ? "html" : "text";
  const [source, setSource] = useState<TextPdfSource>(initSource);
  const [pageSize, setPageSize] = useState<PdfPagePreset>("A4");
  const [title, setTitle] = useState("GetThisShitDone Document");
  const [content, setContent] = useState<string>(() => initialText ?? "");
  const [error, setError] = useState<ToolErrorDetail | null>(null);
  const [busy, setBusy] = useState(false);
  const [statusNote, setStatusNote] = useState<string | null>("Ready");

  useSyncToolStatus(statusNote, error, busy);

  const handleGeneratePdf = async () => {
    setBusy(true);
    const res = await generatePdfFromText(content, { source, pageSize, title });
    setBusy(false);
    if (!res.ok) {
      setError(res.error);
      setStatusNote(null);
      return;
    }
    setError(null);
    setStatusNote(res.meta?.statusNote ?? "PDF ready");
    const copy = new Uint8Array(res.data.length);
    copy.set(res.data);
    const blob = new Blob([copy], { type: "application/pdf" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${(title || "document").toLowerCase().replace(/[^a-z0-9]+/g, "-")}.pdf`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <ToolPage wide>
      <ToolActionBar>
        <div className="flex flex-wrap items-center gap-2">
          <SegmentedControl ariaLabel="Source format" options={SOURCE_OPTIONS} value={source} onChange={setSource} />
          <Select aria-label="Page size" value={pageSize} onChange={(e) => setPageSize(e.target.value as PdfPagePreset)} className="h-8 w-28 text-[12px]">
            <option value="A4">A4</option>
            <option value="Letter">US Letter</option>
          </Select>
          <Input aria-label="PDF Title" value={title} onChange={(e) => setTitle(e.target.value)} className="h-8 w-40 text-[12px]" placeholder="Document title" />
        </div>
        <div className="flex items-center gap-1.5">
          <Button size="sm" variant="secondary" onClick={() => setContent(SAMPLES[source])}>
            <Sparkles className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            Sample
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setContent("")} disabled={!content}>
            Clear
          </Button>
          <Button size="sm" variant="primary" onClick={() => void handleGeneratePdf()} disabled={busy || !content.trim()}>
            <Download className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            {busy ? "Generating…" : "Download PDF"}
          </Button>
        </div>
      </ToolActionBar>

      <ToolErrorBanner error={error} />

      <WorkbenchPane title={`${source.toUpperCase()} Content`} copyValue={content}>
        <Textarea
          aria-label="Document source content"
          monospace
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder={`Enter ${source} content to typeset into a multi-page PDF...`}
          className="min-h-[340px] rounded-none border-0 shadow-none"
        />
      </WorkbenchPane>
    </ToolPage>
  );
}
