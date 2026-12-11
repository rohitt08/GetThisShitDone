"use client";

import { useState } from "react";
import { Download, FilePlus2, ShieldAlert } from "lucide-react";
import { PDFDocument } from "pdf-lib";
import { Button, Dropzone, Input, InspectorMetricGrid, ToolActionBar, ToolErrorBanner, ToolPage, WorkbenchPane, type ToolError } from "@frontend/workspace";
import { useObjectUrl } from "@frontend/hooks/useObjectUrl";
import { findPdfRedactionBoxes } from "@backend/processors/pdf-redact";
import { bytesToObjectUrl, canvasToBytes, createSamplePdfBytes, openPdfJsDoc, renderPdfPageToCanvas } from "@backend/processors/pdf-shared";

export default function PdfRedactEngine() {
  const [termsInput, setTermsInput] = useState("Confidential, GTSD-2026-001, $1,250.00");
  const [srcBytes, setSrcBytes] = useState<Uint8Array | null>(null);
  const [fileName, setFileName] = useState("");
  const [redactedCount, setRedactedCount] = useState(0);
  const [hasOutput, setHasOutput] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const { url: outUrl, setUrl: setOutUrl } = useObjectUrl();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<ToolError | null>(null);

  const runRedaction = async (bytes: Uint8Array, name: string) => {
    const terms = termsInput
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (terms.length === 0) {
      setError({ title: "No redaction terms", reason: "Enter comma-separated words or IDs to black out.", action: "Example: Confidential, SSN" });
      return;
    }
    setBusy(true);
    setError(null);
    setFileName(name);
    try {
      const jsDoc = await openPdfJsDoc(bytes);
      const outDoc = await PDFDocument.create();
      outDoc.setProducer("GetThisShitDone Permanent PDF Redactor");
      let hits = 0;
      let firstPreview: string | null = null;
      const scale = 2;

      try {
        for (let p = 1; p <= jsDoc.numPages; p += 1) {
          const page = await jsDoc.getPage(p);
          const viewport = page.getViewport({ scale });
          const { canvas } = await renderPdfPageToCanvas(jsDoc, p, scale);
          const ctx = canvas.getContext("2d")!;
          const tc = await page.getTextContent();
          const { boxes, matchCount } = findPdfRedactionBoxes(tc.items, terms);
          hits += matchCount;

          ctx.fillStyle = "#000000";
          for (const box of boxes) {
            const canvasX = box.x * scale;
            const canvasY = viewport.height - (box.y + box.height) * scale;
            ctx.fillRect(canvasX - 3, canvasY - 2, box.width * scale + 6, box.height * scale + 6);
          }

          if (p === 1) firstPreview = canvas.toDataURL("image/png");
          const png = await canvasToBytes(canvas, "image/png");
          const embedded = await outDoc.embedPng(png);
          outDoc.addPage([viewport.width / scale, viewport.height / scale]).drawImage(embedded, {
            x: 0,
            y: 0,
            width: viewport.width / scale,
            height: viewport.height / scale,
          });
        }
      } finally {
        await jsDoc.destroy();
      }

      const saved = await outDoc.save();
      setRedactedCount(hits);
      setHasOutput(true);
      setPreviewUrl(firstPreview);
      setOutUrl(bytesToObjectUrl(saved, "application/pdf"));
      if (hits === 0) {
        setError({
          title: "No matching text spans found",
          reason: "None of the specified redaction terms matched extractable text in this PDF.",
          action: "Verify spelling or note that scanned/image-only PDFs contain no text layer.",
        });
      }
    } catch (err) {
      setError({ title: "Redaction failed", reason: err instanceof Error ? err.message : "Could not redact PDF.", action: "Drop a readable text PDF." });
    } finally {
      setBusy(false);
    }
  };

  const handleSample = async () => {
    const bytes = await createSamplePdfBytes("Confidential Salary Memo", 2);
    setSrcBytes(bytes);
    await runRedaction(bytes, "confidential-memo.pdf");
  };

  return (
    <ToolPage>
      <ToolActionBar statusText={hasOutput ? `${redactedCount} span(s) permanently burned out` : "Drop PDF"}>
        <div className="flex flex-wrap items-center gap-2">
          <Input aria-label="Comma-separated terms to redact" value={termsInput} onChange={(e) => setTermsInput(e.target.value)} placeholder="Terms to permanently redact..." className="h-8 w-72 text-[12px]" />
          <Button size="sm" variant="secondary" onClick={() => void handleSample()} disabled={busy}>
            <FilePlus2 className="h-3.5 w-3.5" aria-hidden="true" />
            Sample PDF
          </Button>
          {srcBytes ? (
            <Button size="sm" variant="primary" onClick={() => void runRedaction(srcBytes, fileName)} disabled={busy}>
              <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
              Re-Run Redact
            </Button>
          ) : null}
        </div>
        {outUrl ? (
          <a href={outUrl} download={`redacted-${fileName || "document.pdf"}`} className="inline-flex h-8 items-center gap-1.5 rounded-[var(--r)] border border-[var(--accent)] bg-[var(--accent)] px-3 text-[12.5px] font-semibold text-[var(--accent-fg)] no-underline hover:bg-[var(--accent-hover)]">
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Download Redacted PDF
          </a>
        ) : null}
      </ToolActionBar>

      <ToolErrorBanner error={error} />
      <Dropzone
        onFiles={async (f) => {
          if (!f[0]) return;
          const bytes = new Uint8Array(await f[0].arrayBuffer());
          setSrcBytes(bytes);
          await runRedaction(bytes, f[0].name);
        }}
        accept="application/pdf,.pdf"
        title={fileName || "Drop a PDF to search and permanently burn out matching phrases (rasterizes text layer cleanly)"}
        badges={["Destructive Raster Erase", "True Redaction"]}
      />

      {outUrl ? (
        <div className="space-y-4">
          <InspectorMetricGrid
            metrics={[
              { label: "Matched Text Spans", value: redactedCount },
              { label: "Underlying Text Layer", value: "Removed (Rasterized)", monospace: false },
            ]}
          />
          {previewUrl ? (
            <WorkbenchPane title="Page 1 Redacted Preview">
              <div className="flex justify-center bg-[var(--surface-2)] p-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={previewUrl} alt="Redacted PDF Page 1" className="max-h-[480px] border border-[var(--edge)] bg-white" />
              </div>
            </WorkbenchPane>
          ) : null}
        </div>
      ) : null}
    </ToolPage>
  );
}
