"use client";

import DOMPurify from "dompurify";
import { useState } from "react";
import { Download, FilePlus2 } from "lucide-react";
import { Button, CopyButton, Dropzone, InspectorMetricGrid, SegmentedControl, ToolActionBar, ToolErrorBanner, ToolPage, WorkbenchPane, type ToolError } from "@frontend/workspace";
import type { ToolEngineProps } from "@backend/catalog/types";
import { createSamplePdfBytes, openPdfJsDoc } from "@backend/processors/pdf-shared";

export default function PdfTextStatsEngine({ preset }: ToolEngineProps) {
  const [mode, setMode] = useState<"stats" | "html">(preset?.mode === "html" ? "html" : "stats");
  const [fileName, setFileName] = useState("");
  const [htmlOut, setHtmlOut] = useState("");
  const [stats, setStats] = useState<{ pages: number; words: number; chars: number; lines: number; readMins: number } | null>(null);
  const [error, setError] = useState<ToolError | null>(null);

  const analyzeFile = async (file: File) => {
    setError(null);
    setFileName(file.name);
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const jsDoc = await openPdfJsDoc(bytes);
      let allText = "";
      const htmlSections: string[] = [];
      try {
        for (let p = 1; p <= jsDoc.numPages; p += 1) {
          const page = await jsDoc.getPage(p);
          const tc = await page.getTextContent();
          const lines: string[] = [];
          let lastY: number | null = null;
          let cur = "";
          for (const it of tc.items) {
            const s = it.str ?? "";
            const y = it.transform?.[5] ?? 0;
            if (lastY !== null && Math.abs(y - lastY) > 4) {
              if (cur.trim()) lines.push(cur.trim());
              cur = s;
            } else {
              cur += (cur && s && !cur.endsWith(" ") && !s.startsWith(" ") ? " " : "") + s;
            }
            lastY = y;
          }
          if (cur.trim()) lines.push(cur.trim());
          allText += `\n${lines.join("\n")}`;
          const paragraphs = lines
            .map((l) => `<p>${l.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")}</p>`)
            .join("\n  ");
          htmlSections.push(`<section data-page="${p}">\n  <h2>Page ${p}</h2>\n  ${paragraphs}\n</section>`);
        }
        const trimmed = allText.trim();
        const words = trimmed ? trimmed.split(/\s+/).length : 0;
        const lines = trimmed ? trimmed.split(/\r?\n/).filter(Boolean).length : 0;
        setStats({ pages: jsDoc.numPages, words, chars: trimmed.length, lines, readMins: Math.max(1, Math.ceil(words / 220)) });
        setHtmlOut(DOMPurify.sanitize(htmlSections.join("\n")));
      } finally {
        await jsDoc.destroy();
      }
    } catch (err) {
      setError({ title: "PDF analysis failed", reason: err instanceof Error ? err.message : "Could not read PDF.", action: "Drop an unencrypted PDF." });
    }
  };

  const handleSample = async () => {
    const bytes = await createSamplePdfBytes("Word Count & HTML Sample", 3);
    await analyzeFile(new File([bytes], "sample-essay.pdf", { type: "application/pdf" }));
  };

  const downloadHtml = () => {
    const doc = `<!doctype html><html><head><meta charset="utf-8"><title>${fileName}</title></head><body>\n${htmlOut}\n</body></html>`;
    const blob = new Blob([doc], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${fileName.replace(/\.pdf$/i, "") || "document"}.html`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <ToolPage>
      <ToolActionBar statusText={stats ? `${stats.words.toLocaleString()} words · ${stats.pages} pages` : "Drop PDF"}>
        <div className="flex flex-wrap items-center gap-2">
          <SegmentedControl
            ariaLabel="Output mode"
            value={mode}
            onChange={setMode}
            options={[
              { value: "stats", label: "Word Count & Metrics" },
              { value: "html", label: "Clean HTML Output" },
            ]}
          />
          <Button size="sm" variant="secondary" onClick={() => void handleSample()}><FilePlus2 className="h-3.5 w-3.5" aria-hidden="true" /> Sample PDF</Button>
        </div>
        {htmlOut && mode === "html" ? (
          <div className="flex items-center gap-2">
            <CopyButton value={htmlOut} />
            <Button size="sm" variant="secondary" onClick={downloadHtml}><Download className="h-3.5 w-3.5" aria-hidden="true" /> Download .HTML</Button>
          </div>
        ) : null}
      </ToolActionBar>
      <ToolErrorBanner error={error} />
      <Dropzone onFiles={(f) => { if (f[0]) void analyzeFile(f[0]); }} accept="application/pdf,.pdf" title={fileName || "Drop a PDF to compute exact word/character counts or convert into semantic HTML"} badges={["Word Counter", "Sanitized HTML"]} />
      {stats ? (
        <div className="space-y-4">
          <InspectorMetricGrid
            metrics={[
              { label: "Total Words", value: stats.words.toLocaleString() },
              { label: "Characters", value: stats.chars.toLocaleString() },
              { label: "Non-Empty Lines", value: stats.lines.toLocaleString() },
              { label: "Est. Reading Time", value: `${stats.readMins} min` },
            ]}
          />
          {mode === "html" ? (
            <WorkbenchPane title="Generated Semantic HTML">
              <pre className="max-h-96 overflow-auto p-4 font-mono text-[12px] whitespace-pre-wrap text-[var(--ink-2)]">{htmlOut}</pre>
            </WorkbenchPane>
          ) : null}
        </div>
      ) : null}
    </ToolPage>
  );
}
