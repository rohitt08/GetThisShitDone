"use client";

import JSZip from "jszip";
import { useState } from "react";
import { Download, FilePlus2, Images } from "lucide-react";
import { Button, Dropzone, Select, ToolActionBar, ToolErrorBanner, ToolPage, type ToolError } from "@frontend/workspace";
import type { ToolEngineProps } from "@backend/catalog/types";
import { canvasToBytes, createSamplePdfBytes, openPdfJsDoc, renderPdfPageToCanvas } from "@backend/processors/pdf-shared";
import { formatBytes } from "@backend/files/clipboard";

interface RenderedPage {
  pageNumber: number;
  url: string;
  size: number;
}

export default function PdfToImagesEngine({ preset }: ToolEngineProps) {
  const initialMime = typeof preset?.format === "string" ? preset.format : "image/png";
  const [format, setFormat] = useState(initialMime);
  const [scale, setScale] = useState(2);
  const [fileName, setFileName] = useState("");
  const [pages, setPages] = useState<RenderedPage[]>([]);
  const [zipUrl, setZipUrl] = useState<string | null>(null);
  const [zipSize, setZipSize] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<ToolError | null>(null);

  const ext = format === "image/jpeg" ? "jpg" : format === "image/webp" ? "webp" : "png";

  const convertPdf = async (file: File, nextFmt = format, nextScale = scale) => {
    setBusy(true);
    setError(null);
    setFileName(file.name);
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const jsDoc = await openPdfJsDoc(bytes);
      const rendered: RenderedPage[] = [];
      const zip = new JSZip();
      const targetExt = nextFmt === "image/jpeg" ? "jpg" : nextFmt === "image/webp" ? "webp" : "png";
      try {
        for (let p = 1; p <= jsDoc.numPages; p += 1) {
          const { canvas } = await renderPdfPageToCanvas(jsDoc, p, nextScale);
          const imgBytes = await canvasToBytes(canvas, nextFmt, 0.92);
          const blobUrl = URL.createObjectURL(new Blob([imgBytes], { type: nextFmt }));
          rendered.push({ pageNumber: p, url: blobUrl, size: imgBytes.byteLength });
          zip.file(`page-${String(p).padStart(3, "0")}.${targetExt}`, imgBytes);
        }
      } finally {
        await jsDoc.destroy();
      }
      const zipBlob = await zip.generateAsync({ type: "blob" });
      setPages(rendered);
      setZipSize(zipBlob.size);
      setZipUrl((prev) => { if (prev) URL.revokeObjectURL(prev); return URL.createObjectURL(zipBlob); });
    } catch (err) {
      setError({ title: "Rasterization failed", reason: err instanceof Error ? err.message : "Could not render PDF pages.", action: "Drop an unencrypted PDF." });
    } finally {
      setBusy(false);
    }
  };

  const handleSample = async () => {
    const bytes = await createSamplePdfBytes("PDF to Images Sample", 3);
    await convertPdf(new File([bytes], "sample-slides.pdf", { type: "application/pdf" }));
  };

  return (
    <ToolPage>
      <ToolActionBar statusText={pages.length ? `${pages.length} .${ext.toUpperCase()} image(s) ready` : "Drop PDF"}>
        <div className="flex flex-wrap items-center gap-2">
          <Select aria-label="Output format" value={format} onChange={(e) => setFormat(e.target.value)} className="h-8 w-28 text-[12px]">
            <option value="image/png">PNG</option>
            <option value="image/jpeg">JPG</option>
            <option value="image/webp">WebP</option>
          </Select>
          <Select aria-label="Resolution scale" value={String(scale)} onChange={(e) => setScale(Number(e.target.value))} className="h-8 w-36 text-[12px]">
            <option value="1">1x (72 DPI)</option>
            <option value="2">2x (144 DPI)</option>
            <option value="3">3x (216 DPI)</option>
          </Select>
          <Button size="sm" variant="secondary" onClick={() => void handleSample()} disabled={busy}>
            <FilePlus2 className="h-3.5 w-3.5" aria-hidden="true" />
            Sample PDF
          </Button>
        </div>
        {zipUrl ? (
          <a href={zipUrl} download={`${fileName.replace(/\.pdf$/i, "") || "pages"}-${ext}.zip`} className="inline-flex h-8 items-center gap-1.5 rounded-[var(--r)] border border-[var(--accent)] bg-[var(--accent)] px-3 text-[12.5px] font-semibold text-[var(--accent-fg)] no-underline hover:bg-[var(--accent-hover)]">
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Download All ZIP ({formatBytes(zipSize)})
          </a>
        ) : null}
      </ToolActionBar>

      <ToolErrorBanner error={error} />
      <Dropzone onFiles={(f) => { if (f[0]) void convertPdf(f[0]); }} accept="application/pdf,.pdf" title={fileName || "Drop a PDF file to render every page cleanly to PNG, JPG, or WebP"} badges={[ext.toUpperCase(), `${scale * 72} DPI`, "ZIP Bundle"]} />

      {busy ? <p className="font-mono text-[12.5px] text-[var(--ink-3)]"><Images className="mr-1.5 inline h-4 w-4" /> Rendering PDF pages in browser canvas...</p> : null}

      {pages.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {pages.map((p) => (
            <div key={p.pageNumber} className="card space-y-2 p-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.url} alt={`Page ${p.pageNumber}`} className="max-h-60 w-full rounded border border-[var(--edge)] bg-white object-contain" />
              <div className="flex items-center justify-between text-[12px]">
                <span className="font-mono font-semibold">Page {p.pageNumber} · {formatBytes(p.size)}</span>
                <a href={p.url} download={`page-${p.pageNumber}.${ext}`} className="font-bold text-[var(--ink)] underline">
                  Save .{ext}
                </a>
              </div>
            </div>
          ))}
        </div>
      ) : null}
    </ToolPage>
  );
}
