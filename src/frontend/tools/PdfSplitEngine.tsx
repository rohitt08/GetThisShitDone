"use client";

import JSZip from "jszip";
import { useState } from "react";
import { Download, FilePlus2, Scissors } from "lucide-react";
import { PDFDocument } from "pdf-lib";
import { Button, Dropzone, Input, Select, ToolActionBar, ToolErrorBanner, ToolPage, type ToolError } from "@frontend/workspace";
import type { ToolEngineProps } from "@backend/catalog/types";
import { bytesToObjectUrl, createSamplePdfBytes, openPdfJsDoc, parsePageSelection, renderPdfPageToCanvas } from "@backend/processors/pdf-shared";
import { formatBytes } from "@backend/files/clipboard";

type SplitMode = "range" | "odd" | "even" | "remove-blank" | "split-each";

export default function PdfSplitEngine({ preset }: ToolEngineProps) {
  const initialMode: SplitMode = preset?.mode === "remove" ? "remove-blank" : "range";
  const [mode, setMode] = useState<SplitMode>(initialMode);
  const [rangeSpec, setRangeSpec] = useState("1-2");
  const [fileName, setFileName] = useState("");
  const [srcBytes, setSrcBytes] = useState<Uint8Array | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [outUrl, setOutUrl] = useState<string | null>(null);
  const [outName, setOutName] = useState("split.pdf");
  const [outSummary, setOutSummary] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<ToolError | null>(null);

  const loadPdf = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    setError(null);
    try {
      const bytes = new Uint8Array(await f.arrayBuffer());
      const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
      setSrcBytes(bytes);
      setFileName(f.name);
      setPageCount(doc.getPageCount());
      setRangeSpec(`1-${Math.max(1, Math.min(2, doc.getPageCount()))}`);
      setOutUrl(null);
    } catch (err) {
      setError({ title: "Invalid PDF", reason: err instanceof Error ? err.message : "Could not parse PDF.", action: "Drop a valid PDF file." });
    }
  };

  const handleSample = async () => {
    const bytes = await createSamplePdfBytes("Split & Extract Sample", 4);
    await loadPdf([new File([bytes], "sample-4pages.pdf", { type: "application/pdf" })]);
  };

  const runSplit = async () => {
    if (!srcBytes) {
      setError({ title: "No PDF loaded", reason: "Load a PDF first.", action: "Drop a PDF or click Sample PDF." });
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const src = await PDFDocument.load(srcBytes, { ignoreEncryption: true });
      const total = src.getPageCount();

      if (mode === "split-each") {
        const zip = new JSZip();
        for (let i = 0; i < total; i += 1) {
          const single = await PDFDocument.create();
          const [p] = await single.copyPages(src, [i]);
          if (p) single.addPage(p);
          zip.file(`page-${String(i + 1).padStart(3, "0")}.pdf`, await single.save());
        }
        const blob = await zip.generateAsync({ type: "blob" });
        setOutName(`${fileName.replace(/\.pdf$/i, "") || "pages"}-split.zip`);
        setOutSummary(`${total} PDFs bundled into ZIP (${formatBytes(blob.size)})`);
        setOutUrl((prev) => { if (prev) URL.revokeObjectURL(prev); return URL.createObjectURL(blob); });
        setBusy(false);
        return;
      }

      let keepIndices: number[] = [];
      if (mode === "range") {
        const sel = parsePageSelection(rangeSpec, total);
        if (!sel.ok) {
          setError(sel.error);
          setBusy(false);
          return;
        }
        keepIndices = sel.data;
      } else if (mode === "odd") {
        keepIndices = Array.from({ length: total }, (_, i) => i).filter((i) => i % 2 === 0);
      } else if (mode === "even") {
        keepIndices = Array.from({ length: total }, (_, i) => i).filter((i) => i % 2 === 1);
      } else {
        const jsDoc = await openPdfJsDoc(srcBytes);
        try {
          for (let p = 1; p <= jsDoc.numPages; p += 1) {
            const page = await jsDoc.getPage(p);
            const tc = await page.getTextContent();
            const hasText = tc.items.some((it) => (it.str ?? "").trim().length > 0);
            if (hasText) {
              keepIndices.push(p - 1);
              continue;
            }
            const { canvas } = await renderPdfPageToCanvas(jsDoc, p, 0.25);
            const ctx = canvas.getContext("2d")!;
            const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
            let darkPixels = 0;
            for (let k = 0; k < data.length; k += 4) {
              if (data[k]! < 245 || data[k + 1]! < 245 || data[k + 2]! < 245) darkPixels += 1;
            }
            if (darkPixels > 25) keepIndices.push(p - 1);
          }
        } finally {
          await jsDoc.destroy();
        }
      }

      if (keepIndices.length === 0) {
        setError({ title: "Zero pages matched", reason: "No pages remained after filtering.", action: "Adjust page range or mode." });
        setBusy(false);
        return;
      }

      const outDoc = await PDFDocument.create();
      const copied = await outDoc.copyPages(src, keepIndices);
      for (const p of copied) outDoc.addPage(p);
      const outBytes = await outDoc.save();
      setOutName(`${fileName.replace(/\.pdf$/i, "") || "output"}-${mode}.pdf`);
      setOutSummary(`Kept ${keepIndices.length} of ${total} page(s) · ${formatBytes(outBytes.byteLength)}`);
      setOutUrl((prev) => { if (prev) URL.revokeObjectURL(prev); return bytesToObjectUrl(outBytes, "application/pdf"); });
    } catch (err) {
      setError({ title: "Split failed", reason: err instanceof Error ? err.message : "PDF split error.", action: "Retry with a valid PDF." });
    } finally {
      setBusy(false);
    }
  };

  return (
    <ToolPage>
      <ToolActionBar statusText={outSummary || (pageCount ? `${pageCount} page(s) ready` : "Drop PDF")}>
        <div className="flex flex-wrap items-center gap-2">
          <Select aria-label="Split Mode" value={mode} onChange={(e) => setMode(e.target.value as SplitMode)} className="h-8 w-48 text-[12px]">
            <option value="range">Extract Page Range</option>
            <option value="split-each">Split Every Page (ZIP)</option>
            <option value="odd">Extract Odd Pages (1,3,5)</option>
            <option value="even">Extract Even Pages (2,4,6)</option>
            <option value="remove-blank">Remove Blank Pages</option>
          </Select>
          {mode === "range" ? (
            <Input aria-label="Page range" value={rangeSpec} onChange={(e) => setRangeSpec(e.target.value)} placeholder="1-2, 4" className="h-8 w-28 font-mono text-[12px]" />
          ) : null}
          <Button size="sm" variant="secondary" onClick={() => void handleSample()}>
            <FilePlus2 className="h-3.5 w-3.5" aria-hidden="true" />
            Sample PDF
          </Button>
        </div>
        <div className="flex items-center gap-2">
          <Button size="sm" variant="primary" onClick={() => void runSplit()} disabled={busy || !srcBytes}>
            <Scissors className="h-3.5 w-3.5" aria-hidden="true" />
            {busy ? "Processing..." : "Run Split"}
          </Button>
          {outUrl ? (
            <a href={outUrl} download={outName} className="inline-flex h-8 items-center gap-1.5 rounded-[var(--r)] border border-[var(--accent)] bg-[var(--accent)] px-3 text-[12.5px] font-semibold text-[var(--accent-fg)] no-underline hover:bg-[var(--accent-hover)]">
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Download
            </a>
          ) : null}
        </div>
      </ToolActionBar>

      <ToolErrorBanner error={error} />
      <Dropzone onFiles={(f) => void loadPdf(f)} accept="application/pdf,.pdf" title={fileName ? `${fileName} (${pageCount} pages)` : "Drop a PDF file to extract pages, odd/even splits, or strip blank sheets"} badges={["PDF / ZIP", "Offline"]} />
    </ToolPage>
  );
}
