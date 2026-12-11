"use client";

import { useState } from "react";
import { Download, FilePlus2, Minimize2 } from "lucide-react";
import { PDFDocument } from "pdf-lib";
import { Button, Dropzone, InspectorMetricGrid, Select, ToolActionBar, ToolErrorBanner, ToolPage, type ToolError } from "@frontend/workspace";
import { useObjectUrl } from "@frontend/hooks/useObjectUrl";
import { bytesToObjectUrl, canvasToBytes, createSamplePdfBytes, openPdfJsDoc, renderPdfPageToCanvas } from "@backend/processors/pdf-shared";
import { formatBytes } from "@backend/files/clipboard";

type CompressionLevel = "deflate" | "screen" | "ebook" | "print";

export default function PdfCompressEngine() {
  const [level, setLevel] = useState<CompressionLevel>("ebook");
  const [fileName, setFileName] = useState("");
  const [srcSize, setSrcSize] = useState(0);
  const [outSize, setOutSize] = useState(0);
  const { url: outUrl, setUrl: setOutUrl } = useObjectUrl();
  const [pageCount, setPageCount] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<ToolError | null>(null);

  const compressFile = async (file: File, nextLevel = level) => {
    setBusy(true);
    setError(null);
    setFileName(file.name);
    setSrcSize(file.size);
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      if (nextLevel === "deflate") {
        const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
        doc.setTitle("");
        doc.setAuthor("");
        doc.setProducer("GetThisShitDone Compact PDF");
        setPageCount(doc.getPageCount());
        const saved = await doc.save({ useObjectStreams: true });
        setOutSize(saved.byteLength);
        setOutUrl(bytesToObjectUrl(saved, "application/pdf"));
        setBusy(false);
        return;
      }

      const scale = nextLevel === "screen" ? 1.0 : nextLevel === "print" ? 2.0 : 1.4;
      const quality = nextLevel === "screen" ? 0.55 : nextLevel === "print" ? 0.86 : 0.72;
      const jsDoc = await openPdfJsDoc(bytes);
      const outDoc = await PDFDocument.create();
      outDoc.setProducer("GetThisShitDone Raster Compressor");
      try {
        setPageCount(jsDoc.numPages);
        for (let i = 1; i <= jsDoc.numPages; i += 1) {
          const { canvas } = await renderPdfPageToCanvas(jsDoc, i, scale);
          const jpgBytes = await canvasToBytes(canvas, "image/jpeg", quality);
          const embedded = await outDoc.embedJpg(jpgBytes);
          const ptW = canvas.width / scale;
          const ptH = canvas.height / scale;
          const page = outDoc.addPage([ptW, ptH]);
          page.drawImage(embedded, { x: 0, y: 0, width: ptW, height: ptH });
        }
      } finally {
        await jsDoc.destroy();
      }
      const saved = await outDoc.save({ useObjectStreams: true });
      setOutSize(saved.byteLength);
      setOutUrl(bytesToObjectUrl(saved, "application/pdf"));
    } catch (err) {
      setError({ title: "Compression failed", reason: err instanceof Error ? err.message : "Could not optimize PDF.", action: "Drop an unencrypted PDF." });
    } finally {
      setBusy(false);
    }
  };

  const handleSample = async () => {
    const bytes = await createSamplePdfBytes("Quarterly Analytics Report", 3);
    await compressFile(new File([bytes], "analytics-report.pdf", { type: "application/pdf" }));
  };

  const deltaPct = srcSize > 0 && outSize > 0 ? Math.round(((srcSize - outSize) / srcSize) * 100) : 0;

  return (
    <ToolPage>
      <ToolActionBar statusText={outUrl ? `${formatBytes(srcSize)} -> ${formatBytes(outSize)} (${deltaPct >= 0 ? `-${deltaPct}%` : `+${Math.abs(deltaPct)}%`})` : "Drop PDF"}>
        <div className="flex flex-wrap items-center gap-2">
          <Select aria-label="Compression preset" value={level} onChange={(e) => setLevel(e.target.value as CompressionLevel)} className="h-8 w-56 text-[12px]">
            <option value="screen">Extreme (72 DPI · 55% JPEG)</option>
            <option value="ebook">Balanced (100 DPI · 72% JPEG)</option>
            <option value="print">High Quality (144 DPI · 86% JPEG)</option>
            <option value="deflate">Lossless Object Stream Repack</option>
          </Select>
          <Button size="sm" variant="secondary" onClick={() => void handleSample()} disabled={busy}>
            <FilePlus2 className="h-3.5 w-3.5" aria-hidden="true" />
            Sample PDF
          </Button>
        </div>
        {outUrl ? (
          <a href={outUrl} download={`compressed-${fileName || "document.pdf"}`} className="inline-flex h-8 items-center gap-1.5 rounded-[var(--r)] border border-[var(--accent)] bg-[var(--accent)] px-3 text-[12.5px] font-semibold text-[var(--accent-fg)] no-underline hover:bg-[var(--accent-hover)]">
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Download Compact PDF
          </a>
        ) : null}
      </ToolActionBar>

      <ToolErrorBanner error={error} />
      {level !== "deflate" ? (
        <p className="rounded-[var(--r)] border border-[var(--edge)] bg-[var(--surface-2)] px-3.5 py-2 text-[12px] text-[var(--ink-2)]">
          Selected preset rasterizes pages to compressed JPEG images (use <strong>Lossless Object Stream Repack</strong> to preserve selectable text).
        </p>
      ) : null}
      <Dropzone onFiles={(f) => { if (f[0]) void compressFile(f[0]); }} accept="application/pdf,.pdf" title={fileName || "Drop a PDF file to compress images, strip bloat, and shrink size offline"} badges={["No Uploads", "Lossless / Raster"]} />

      {busy ? <p className="font-mono text-[12.5px] text-[var(--ink-3)]"><Minimize2 className="mr-1.5 inline h-4 w-4" /> Optimizing PDF streams...</p> : null}

      {outUrl ? (
        <InspectorMetricGrid
          metrics={[
            { label: "Pages", value: pageCount },
            { label: "Original Size", value: formatBytes(srcSize) },
            { label: "Compressed Size", value: formatBytes(outSize) },
            { label: "Net Change", value: deltaPct >= 0 ? `Saved ${deltaPct}%` : `+${Math.abs(deltaPct)}%` },
          ]}
        />
      ) : null}
    </ToolPage>
  );
}
