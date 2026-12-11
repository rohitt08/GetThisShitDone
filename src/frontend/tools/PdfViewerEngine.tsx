"use client";

import { useState } from "react";
import { Camera, ChevronLeft, ChevronRight, FilePlus2, Search, ZoomIn, ZoomOut } from "lucide-react";
import { Button, Dropzone, Input, ToolActionBar, ToolErrorBanner, ToolPage, WorkbenchPane, type ToolError } from "@frontend/workspace";
import { createSamplePdfBytes, openPdfJsDoc, renderPdfPageToCanvas } from "@backend/processors/pdf-shared";

export default function PdfViewerEngine() {
  const [srcBytes, setSrcBytes] = useState<Uint8Array | null>(null);
  const [fileName, setFileName] = useState("");
  const [pageNum, setPageNum] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [scale, setScale] = useState(1.25);
  const [pageUrl, setPageUrl] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [searchStatus, setSearchStatus] = useState("");
  const [error, setError] = useState<ToolError | null>(null);

  const render = async (bytes: Uint8Array, nextPage: number, nextScale: number) => {
    const jsDoc = await openPdfJsDoc(bytes);
    try {
      const clamped = Math.max(1, Math.min(jsDoc.numPages, nextPage));
      const { canvas } = await renderPdfPageToCanvas(jsDoc, clamped, nextScale);
      setTotalPages(jsDoc.numPages);
      setPageNum(clamped);
      setScale(nextScale);
      setPageUrl(canvas.toDataURL("image/png"));
    } finally {
      await jsDoc.destroy();
    }
  };

  const loadPdf = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    setError(null);
    setFileName(f.name);
    setSearchStatus("");
    try {
      const bytes = new Uint8Array(await f.arrayBuffer());
      setSrcBytes(bytes);
      await render(bytes, 1, scale);
    } catch (err) {
      setError({ title: "PDF Viewer Error", reason: err instanceof Error ? err.message : "Could not open PDF.", action: "Provide an unencrypted PDF." });
    }
  };

  const handleSearch = async () => {
    if (!srcBytes || !searchTerm.trim()) return;
    const jsDoc = await openPdfJsDoc(srcBytes);
    try {
      const q = searchTerm.trim().toLowerCase();
      const hits: number[] = [];
      for (let i = 1; i <= jsDoc.numPages; i += 1) {
        const p = await jsDoc.getPage(i);
        const tc = await p.getTextContent();
        const text = tc.items.map((it) => it.str ?? "").join(" ").toLowerCase();
        if (text.includes(q)) hits.push(i);
      }
      setSearchStatus(hits.length ? `Found on page(s): ${hits.join(", ")}` : "No matches found");
      if (hits[0]) await render(srcBytes, hits[0], scale);
    } finally {
      await jsDoc.destroy();
    }
  };

  const handleSample = async () => {
    const bytes = await createSamplePdfBytes("GetThisShitDone High-DPI Reader Sample", 3);
    await loadPdf([new File([bytes], "viewer-sample.pdf", { type: "application/pdf" })]);
  };

  return (
    <ToolPage>
      <ToolActionBar statusText={searchStatus || (totalPages ? `Page ${pageNum}/${totalPages} · ${Math.round(scale * 100)}%` : "Drop PDF")}>
        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm" variant="secondary" onClick={() => void handleSample()}>
            <FilePlus2 className="h-3.5 w-3.5" aria-hidden="true" />
            Sample PDF
          </Button>
          {srcBytes ? (
            <>
              <Button size="icon" variant="secondary" aria-label="Previous page" disabled={pageNum <= 1} onClick={() => void render(srcBytes, pageNum - 1, scale)}><ChevronLeft className="h-4 w-4" /></Button>
              <Button size="icon" variant="secondary" aria-label="Next page" disabled={pageNum >= totalPages} onClick={() => void render(srcBytes, pageNum + 1, scale)}><ChevronRight className="h-4 w-4" /></Button>
              <Button size="icon" variant="secondary" aria-label="Zoom out" onClick={() => void render(srcBytes, pageNum, Math.max(0.5, scale - 0.25))}><ZoomOut className="h-4 w-4" /></Button>
              <Button size="icon" variant="secondary" aria-label="Zoom in" onClick={() => void render(srcBytes, pageNum, Math.min(2.5, scale + 0.25))}><ZoomIn className="h-4 w-4" /></Button>
              <Input aria-label="Search text in PDF" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="Find text..." className="h-8 w-36 text-[12px]" />
              <Button size="sm" variant="secondary" onClick={() => void handleSearch()}><Search className="h-3.5 w-3.5" /></Button>
            </>
          ) : null}
        </div>
        {pageUrl ? (
          <a href={pageUrl} download={`${fileName.replace(/\.pdf$/i, "") || "page"}-p${pageNum}.png`} className="inline-flex h-8 items-center gap-1.5 rounded-[var(--r)] border border-[var(--accent)] bg-[var(--accent)] px-3 text-[12.5px] font-semibold text-[var(--accent-fg)] no-underline hover:bg-[var(--accent-hover)]">
            <Camera className="h-3.5 w-3.5" aria-hidden="true" />
            Capture Page PNG
          </a>
        ) : null}
      </ToolActionBar>

      <ToolErrorBanner error={error} />
      {!pageUrl ? (
        <Dropzone onFiles={(f) => void loadPdf(f)} accept="application/pdf,.pdf" title="Drop a PDF to read, search text, zoom, and capture high-DPI page screenshots" badges={["Offline PDF.js", "PNG Capture"]} />
      ) : (
        <WorkbenchPane title={`${fileName} — Page ${pageNum} of ${totalPages}`}>
          <div className="flex max-h-[720px] justify-center overflow-auto bg-[var(--surface-2)] p-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={pageUrl} alt={`PDF page ${pageNum}`} className="border border-[var(--edge)] bg-white" />
          </div>
        </WorkbenchPane>
      )}
    </ToolPage>
  );
}
