"use client";

import { useState } from "react";
import { Download, FilePlus2, RotateCcw, Type } from "lucide-react";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { Button, Dropzone, Input, Select, ToolActionBar, ToolErrorBanner, ToolPage, WorkbenchPane, type ToolError } from "@frontend/workspace";
import { bytesToObjectUrl, createSamplePdfBytes, openPdfJsDoc, renderPdfPageToCanvas } from "@backend/processors/pdf-shared";

interface OverlayItem {
  pageIndex: number;
  kind: "text" | "whiteout";
  text: string;
  xRatio: number;
  yRatio: number;
  fontSize: number;
}

export default function PdfEditorEngine() {
  const [srcBytes, setSrcBytes] = useState<Uint8Array | null>(null);
  const [fileName, setFileName] = useState("");
  const [pageCount, setPageCount] = useState(0);
  const [activePage, setActivePage] = useState(1);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [mode, setMode] = useState<"text" | "whiteout">("text");
  const [draftText, setDraftText] = useState("Approved by GetThisShitDone");
  const [fontSize, setFontSize] = useState(14);
  const [overlays, setOverlays] = useState<OverlayItem[]>([]);
  const [savedUrl, setSavedUrl] = useState<string | null>(null);
  const [error, setError] = useState<ToolError | null>(null);

  const renderPage = async (bytes: Uint8Array, pageNum: number) => {
    const jsDoc = await openPdfJsDoc(bytes);
    try {
      const clamped = Math.max(1, Math.min(jsDoc.numPages, pageNum));
      const { canvas } = await renderPdfPageToCanvas(jsDoc, clamped, 1.3);
      setPageCount(jsDoc.numPages);
      setActivePage(clamped);
      setPreviewUrl(canvas.toDataURL("image/png"));
    } finally {
      await jsDoc.destroy();
    }
  };

  const loadPdf = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    setError(null);
    try {
      const bytes = new Uint8Array(await f.arrayBuffer());
      setSrcBytes(bytes);
      setFileName(f.name);
      setOverlays([]);
      setSavedUrl(null);
      await renderPage(bytes, 1);
    } catch (err) {
      setError({ title: "Open failed", reason: err instanceof Error ? err.message : "Could not load PDF.", action: "Drop a valid PDF." });
    }
  };

  const handleSample = async () => {
    const bytes = await createSamplePdfBytes("Interactive Editor Sample", 2);
    await loadPdf([new File([bytes], "editor-sample.pdf", { type: "application/pdf" })]);
  };

  const handlePlaceClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const xRatio = (e.clientX - rect.left) / rect.width;
    const yRatio = (e.clientY - rect.top) / rect.height;
    setOverlays((prev) => [
      ...prev,
      { pageIndex: activePage - 1, kind: mode, text: draftText || "Text", xRatio, yRatio, fontSize },
    ]);
    setSavedUrl(null);
  };

  const saveEditedPdf = async () => {
    if (!srcBytes) return;
    const doc = await PDFDocument.load(srcBytes, { ignoreEncryption: true });
    const font = await doc.embedFont(StandardFonts.HelveticaBold);
    const pages = doc.getPages();
    for (const ov of overlays) {
      const page = pages[ov.pageIndex];
      if (!page) continue;
      const { width, height } = page.getSize();
      const x = ov.xRatio * width;
      const y = height - ov.yRatio * height;
      if (ov.kind === "whiteout") {
        page.drawRectangle({ x: Math.max(0, x - 4), y: Math.max(0, y - 10), width: 120, height: 22, color: rgb(1, 1, 1) });
      } else {
        page.drawText(ov.text.replace(/[^\x20-\xFF]/g, "?"), { x, y, size: ov.fontSize, font, color: rgb(0.08, 0.25, 0.72) });
      }
    }
    const out = await doc.save();
    setSavedUrl((prev) => { if (prev) URL.revokeObjectURL(prev); return bytesToObjectUrl(out, "application/pdf"); });
  };

  const pageOverlays = overlays.filter((o) => o.pageIndex === activePage - 1);

  return (
    <ToolPage>
      <ToolActionBar statusText={`${overlays.length} edit(s) · Page ${activePage}/${pageCount || 1}`}>
        <div className="flex flex-wrap items-center gap-2">
          <Select aria-label="Edit tool" value={mode} onChange={(e) => setMode(e.target.value as "text" | "whiteout")} className="h-8 w-36 text-[12px]">
            <option value="text">Add Text Overlay</option>
            <option value="whiteout">Whiteout Box</option>
          </Select>
          {mode === "text" ? (
            <>
              <Input aria-label="Overlay text" value={draftText} onChange={(e) => setDraftText(e.target.value)} className="h-8 w-44 text-[12px]" />
              <Input aria-label="Font size" type="number" min={8} max={48} value={String(fontSize)} onChange={(e) => setFontSize(Number(e.target.value) || 14)} className="h-8 w-16 font-mono text-[12px]" />
            </>
          ) : null}
          <Button size="sm" variant="secondary" onClick={() => void handleSample()}>
            <FilePlus2 className="h-3.5 w-3.5" aria-hidden="true" />
            Sample PDF
          </Button>
          {overlays.length > 0 ? (
            <Button size="sm" variant="ghost" onClick={() => setOverlays(overlays.slice(0, -1))}>
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Undo
            </Button>
          ) : null}
        </div>
        <div className="flex items-center gap-2">
          {pageCount > 1 && srcBytes ? (
            <div className="flex items-center gap-1">
              <Button size="sm" variant="secondary" disabled={activePage <= 1} onClick={() => void renderPage(srcBytes, activePage - 1)}>Prev</Button>
              <Button size="sm" variant="secondary" disabled={activePage >= pageCount} onClick={() => void renderPage(srcBytes, activePage + 1)}>Next</Button>
            </div>
          ) : null}
          <Button size="sm" variant="primary" onClick={() => void saveEditedPdf()} disabled={!srcBytes}>
            <Type className="h-3.5 w-3.5" aria-hidden="true" />
            Save PDF
          </Button>
          {savedUrl ? (
            <a href={savedUrl} download={`edited-${fileName || "doc.pdf"}`} className="inline-flex h-8 items-center gap-1.5 rounded-[var(--r)] border border-[var(--accent)] bg-[var(--accent)] px-3 text-[12.5px] font-semibold text-[var(--accent-fg)] no-underline hover:bg-[var(--accent-hover)]">
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Download
            </a>
          ) : null}
        </div>
      </ToolActionBar>

      <ToolErrorBanner error={error} />
      {!previewUrl ? (
        <Dropzone onFiles={(f) => void loadPdf(f)} accept="application/pdf,.pdf" title="Drop a PDF to click-place text overlays and whiteout patches directly on pages" badges={["Click to Place", "Vector Text"]} />
      ) : (
        <WorkbenchPane title={`Click anywhere on Page ${activePage} to place ${mode}`}>
          <div className="flex justify-center overflow-auto bg-[var(--surface-2)] p-4">
            <button type="button" onClick={handlePlaceClick} aria-label="Click PDF page to place overlay" className="relative inline-block cursor-crosshair border-0 bg-transparent p-0 text-left">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={previewUrl} alt={`PDF Page ${activePage}`} className="max-h-[680px] border border-[var(--edge)] bg-white" />
              {pageOverlays.map((ov, i) => (
                <div
                  key={i}
                  style={{ left: `${ov.xRatio * 100}%`, top: `${ov.yRatio * 100}%` }}
                  className={`pointer-events-none absolute -translate-y-1/2 font-bold ${
                    ov.kind === "whiteout" ? "h-5 w-24 border border-dashed border-[var(--edge)] bg-white" : "text-blue-700"
                  }`}
                >
                  {ov.kind === "text" ? ov.text : null}
                </div>
              ))}
            </button>
          </div>
        </WorkbenchPane>
      )}
    </ToolPage>
  );
}
