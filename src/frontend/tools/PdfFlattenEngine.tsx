"use client";

import { useState } from "react";
import { Download, FilePlus2, Layers } from "lucide-react";
import { PDFDocument } from "pdf-lib";
import { Button, Dropzone, InspectorMetricGrid, Select, ToolActionBar, ToolErrorBanner, ToolPage, type ToolError } from "@frontend/workspace";
import { bytesToObjectUrl, canvasToBytes, createSamplePdfBytes, openPdfJsDoc, renderPdfPageToCanvas } from "@backend/processors/pdf-shared";
import { formatBytes } from "@backend/files/clipboard";

export default function PdfFlattenEngine() {
  const [mode, setMode] = useState<"forms" | "raster">("forms");
  const [fileName, setFileName] = useState("");
  const [pageCount, setPageCount] = useState(0);
  const [outSize, setOutSize] = useState(0);
  const [outUrl, setOutUrl] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<ToolError | null>(null);

  const flattenFile = async (file: File) => {
    setBusy(true);
    setError(null);
    setFileName(file.name);
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      if (mode === "forms") {
        const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
        try {
          doc.getForm().flatten();
        } catch {
          // Document has no AcroForm fields; resave cleanly
        }
        setPageCount(doc.getPageCount());
        const saved = await doc.save();
        setOutSize(saved.byteLength);
        setOutUrl((prev) => { if (prev) URL.revokeObjectURL(prev); return bytesToObjectUrl(saved, "application/pdf"); });
      } else {
        const jsDoc = await openPdfJsDoc(bytes);
        const outDoc = await PDFDocument.create();
        try {
          setPageCount(jsDoc.numPages);
          for (let i = 1; i <= jsDoc.numPages; i += 1) {
            const { canvas } = await renderPdfPageToCanvas(jsDoc, i, 2);
            const png = await canvasToBytes(canvas, "image/png");
            const img = await outDoc.embedPng(png);
            const w = canvas.width / 2;
            const h = canvas.height / 2;
            outDoc.addPage([w, h]).drawImage(img, { x: 0, y: 0, width: w, height: h });
          }
        } finally {
          await jsDoc.destroy();
        }
        const saved = await outDoc.save();
        setOutSize(saved.byteLength);
        setOutUrl((prev) => { if (prev) URL.revokeObjectURL(prev); return bytesToObjectUrl(saved, "application/pdf"); });
      }
    } catch (err) {
      setError({ title: "Flatten failed", reason: err instanceof Error ? err.message : "Could not flatten PDF.", action: "Drop an unencrypted PDF." });
    } finally {
      setBusy(false);
    }
  };

  const handleSample = async () => {
    const doc = await PDFDocument.load(await createSamplePdfBytes("Flattened Form Agreement", 2));
    const form = doc.getForm();
    const field = form.createTextField("signer_name");
    field.setText("Alice Engineering Lead");
    field.addToPage(doc.getPages()[0]!, { x: 60, y: 490, width: 220, height: 26 });
    const bytes = await doc.save();
    await flattenFile(new File([new Uint8Array(bytes)], "form-sample.pdf", { type: "application/pdf" }));
  };

  return (
    <ToolPage>
      <ToolActionBar statusText={outUrl ? `Flattened ${pageCount}p · ${formatBytes(outSize)}` : "Drop PDF"}>
        <div className="flex flex-wrap items-center gap-2">
          <Select aria-label="Flatten mode" value={mode} onChange={(e) => setMode(e.target.value as "forms" | "raster")} className="h-8 w-56 text-[12px]">
            <option value="forms">Flatten Form Fields (Keep Text)</option>
            <option value="raster">Full Raster Flatten (All Layers)</option>
          </Select>
          <Button size="sm" variant="secondary" onClick={() => void handleSample()} disabled={busy}>
            <FilePlus2 className="h-3.5 w-3.5" aria-hidden="true" />
            Sample Form PDF
          </Button>
        </div>
        {outUrl ? (
          <a href={outUrl} download={`flattened-${fileName || "document.pdf"}`} className="inline-flex h-8 items-center gap-1.5 rounded-[var(--r)] border border-[var(--accent)] bg-[var(--accent)] px-3 text-[12.5px] font-semibold text-[var(--accent-fg)] no-underline hover:bg-[var(--accent-hover)]">
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Download Flattened
          </a>
        ) : null}
      </ToolActionBar>

      <ToolErrorBanner error={error} />
      <Dropzone onFiles={(f) => { if (f[0]) void flattenFile(f[0]); }} accept="application/pdf,.pdf" title={fileName || "Drop a PDF with interactive forms or layers to bake permanently flat"} badges={["AcroForm Bake", "Full Raster Option"]} />

      {busy ? <p className="font-mono text-[12.5px] text-[var(--ink-3)]"><Layers className="mr-1.5 inline h-4 w-4" /> Flattening PDF layers...</p> : null}

      {outUrl ? (
        <InspectorMetricGrid
          metrics={[
            { label: "Mode", value: mode === "forms" ? "AcroForm Vector Bake" : "Full Rasterization", monospace: false },
            { label: "Pages Flattened", value: pageCount },
            { label: "Output Size", value: formatBytes(outSize) },
          ]}
        />
      ) : null}
    </ToolPage>
  );
}
