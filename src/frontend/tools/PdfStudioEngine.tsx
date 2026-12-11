"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight, Copy, Download, FilePlus2, RotateCcw, RotateCw, Trash2 } from "lucide-react";
import { PDFDocument, StandardFonts, degrees, rgb } from "pdf-lib";
import { Button, Dropzone, Input, ToolActionBar, ToolErrorBanner, ToolPage, type ToolError } from "@frontend/workspace";
import type { ToolEngineProps } from "@backend/catalog/types";
import { bytesToObjectUrl, createSamplePdfBytes, openPdfJsDoc, renderPdfPageToCanvas } from "@backend/processors/pdf-shared";
import { formatBytes } from "@backend/files/clipboard";

interface PageSlot {
  uid: string;
  srcIndex: number;
  rotation: number;
  thumbUrl: string;
  note?: string;
}

export default function PdfStudioEngine({ preset }: ToolEngineProps) {
  const focus = typeof preset?.focus === "string" ? preset.focus : "organize";
  const [srcBytes, setSrcBytes] = useState<Uint8Array | null>(null);
  const [fileName, setFileName] = useState("");
  const [slots, setSlots] = useState<PageSlot[]>([]);
  const [sigText, setSigText] = useState(focus === "sign" ? "Signed: John Doe" : focus === "annotate" ? "Approved — Reviewed" : "");
  const [sigPageIdx, setSigPageIdx] = useState(0);
  const [outUrl, setOutUrl] = useState<string | null>(null);
  const [outBytes, setOutBytes] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<ToolError | null>(null);

  const loadPdf = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    setBusy(true);
    setError(null);
    setFileName(f.name);
    setOutUrl(null);
    try {
      const bytes = new Uint8Array(await f.arrayBuffer());
      const jsDoc = await openPdfJsDoc(bytes);
      const loaded: PageSlot[] = [];
      try {
        for (let i = 1; i <= jsDoc.numPages; i += 1) {
          const { canvas } = await renderPdfPageToCanvas(jsDoc, i, 0.45);
          loaded.push({
            uid: `${i}-${Math.random().toString(36).slice(2)}`,
            srcIndex: i - 1,
            rotation: 0,
            thumbUrl: canvas.toDataURL("image/png"),
          });
        }
      } finally {
        await jsDoc.destroy();
      }
      setSrcBytes(bytes);
      setSlots(loaded);
      setSigPageIdx(0);
    } catch (err) {
      setError({ title: "Could not render PDF pages", reason: err instanceof Error ? err.message : "PDF parse error.", action: "Drop a valid unencrypted PDF." });
    } finally {
      setBusy(false);
    }
  };

  const handleSample = async () => {
    const bytes = await createSamplePdfBytes("PDF Page Studio", 4);
    await loadPdf([new File([bytes], "studio-sample.pdf", { type: "application/pdf" })]);
  };

  const reverseAll = () => setSlots((prev) => [...prev].reverse());
  const rotatePage = (idx: number, delta: number) =>
    setSlots((prev) => prev.map((s, i) => (i === idx ? { ...s, rotation: (s.rotation + delta + 360) % 360 } : s)));
  const duplicatePage = (idx: number) =>
    setSlots((prev) => {
      const target = prev[idx];
      if (!target) return prev;
      const copy = [...prev];
      copy.splice(idx + 1, 0, { ...target, uid: `dup-${Date.now()}-${Math.random().toString(36).slice(2)}` });
      return copy;
    });
  const deletePage = (idx: number) => setSlots((prev) => prev.filter((_, i) => i !== idx));
  const shiftPage = (idx: number, delta: -1 | 1) =>
    setSlots((prev) => {
      const to = idx + delta;
      if (to < 0 || to >= prev.length) return prev;
      const copy = [...prev];
      const [item] = copy.splice(idx, 1);
      if (item) copy.splice(to, 0, item);
      return copy;
    });

  const exportPdf = async () => {
    if (!srcBytes || slots.length === 0) {
      setError({ title: "No pages remaining", reason: "At least one page is required to export.", action: "Keep or load at least one page." });
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const src = await PDFDocument.load(srcBytes, { ignoreEncryption: true });
      const out = await PDFDocument.create();
      const font = await out.embedFont(StandardFonts.HelveticaBold);
      const copied = await out.copyPages(src, slots.map((s) => s.srcIndex));
      copied.forEach((page, i) => {
        const slot = slots[i]!;
        if (slot.rotation !== 0) {
          page.setRotation(degrees((page.getRotation().angle + slot.rotation) % 360));
        }
        const stamp = slot.note || (sigText.trim() && i === sigPageIdx ? sigText.trim() : "");
        if (stamp) {
          const { width } = page.getSize();
          page.drawText(stamp.replace(/[^\x20-\xFF]/g, "?"), {
            x: Math.max(40, width - 220),
            y: 54,
            size: 13,
            font,
            color: rgb(0.08, 0.25, 0.7),
          });
        }
        out.addPage(page);
      });
      const bytes = await out.save();
      setOutBytes(bytes.byteLength);
      setOutUrl((prev) => { if (prev) URL.revokeObjectURL(prev); return bytesToObjectUrl(bytes, "application/pdf"); });
    } catch (err) {
      setError({ title: "Export failed", reason: err instanceof Error ? err.message : "Could not rebuild PDF.", action: "Retry export." });
    } finally {
      setBusy(false);
    }
  };

  return (
    <ToolPage>
      <ToolActionBar statusText={outUrl ? `Exported ${slots.length}p · ${formatBytes(outBytes)}` : `Focus: ${focus}`}>
        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm" variant="secondary" onClick={() => void handleSample()} disabled={busy}>
            <FilePlus2 className="h-3.5 w-3.5" aria-hidden="true" />
            Sample PDF
          </Button>
          {slots.length > 1 ? (
            <Button size="sm" variant="secondary" onClick={reverseAll}>
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reverse Order
            </Button>
          ) : null}
          {focus === "sign" || focus === "annotate" || slots.length > 0 ? (
            <Input
              aria-label="Signature or annotation text"
              value={sigText}
              onChange={(e) => setSigText(e.target.value)}
              placeholder="Signature or stamp text..."
              className="h-8 w-48 text-[12px]"
            />
          ) : null}
        </div>
        <div className="flex items-center gap-2">
          <Button size="sm" variant="primary" onClick={() => void exportPdf()} disabled={busy || slots.length === 0}>
            {busy ? "Working..." : `Export PDF (${slots.length}p)`}
          </Button>
          {outUrl ? (
            <a href={outUrl} download={`edited-${fileName || "document.pdf"}`} className="inline-flex h-8 items-center gap-1.5 rounded-[var(--r)] border border-[var(--accent)] bg-[var(--accent)] px-3 text-[12.5px] font-semibold text-[var(--accent-fg)] no-underline hover:bg-[var(--accent-hover)]">
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Download
            </a>
          ) : null}
        </div>
      </ToolActionBar>

      <ToolErrorBanner error={error} />
      {slots.length === 0 ? (
        <Dropzone onFiles={(f) => void loadPdf(f)} accept="application/pdf,.pdf" title="Drop a PDF to delete, reorder, rotate, duplicate, reverse, annotate, or sign pages" badges={["Visual Grid", "Offline"]} />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {slots.map((slot, idx) => (
            <div key={slot.uid} className={`card flex flex-col gap-2 p-3 ${idx === sigPageIdx && sigText ? "ring-2 ring-[var(--accent)]" : ""}`}>
              <div className="flex items-center justify-between text-[11.5px] font-bold">
                <span>Page {idx + 1} (src #{slot.srcIndex + 1})</span>
                {sigText ? (
                  <button type="button" onClick={() => setSigPageIdx(idx)} className="rounded bg-[var(--surface-2)] px-1.5 py-0.5 text-[10px]">
                    {idx === sigPageIdx ? "Stamped" : "Stamp here"}
                  </button>
                ) : null}
              </div>
              <div className="flex h-44 items-center justify-center overflow-hidden rounded border border-[var(--edge)] bg-[var(--surface-2)] p-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={slot.thumbUrl} alt={`Page ${idx + 1}`} style={{ transform: `rotate(${slot.rotation}deg)` }} className="max-h-full max-w-full object-contain transition-transform" />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-1">
                <Button size="icon" variant="ghost" aria-label="Move left" onClick={() => shiftPage(idx, -1)}><ArrowLeft className="h-3.5 w-3.5" /></Button>
                <Button size="icon" variant="ghost" aria-label="Move right" onClick={() => shiftPage(idx, 1)}><ArrowRight className="h-3.5 w-3.5" /></Button>
                <Button size="icon" variant="ghost" aria-label="Rotate 90 degrees" onClick={() => rotatePage(idx, 90)}><RotateCw className="h-3.5 w-3.5" /></Button>
                <Button size="icon" variant="ghost" aria-label="Duplicate page" onClick={() => duplicatePage(idx)}><Copy className="h-3.5 w-3.5" /></Button>
                <Button size="icon" variant="ghost" aria-label="Delete page" onClick={() => deletePage(idx)}><Trash2 className="h-3.5 w-3.5" /></Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </ToolPage>
  );
}
