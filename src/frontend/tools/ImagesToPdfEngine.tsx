"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Download, FilePlus2, Trash2 } from "lucide-react";
import { PDFDocument } from "pdf-lib";
import { Button, Dropzone, Select, ToolActionBar, ToolErrorBanner, ToolPage, type ToolError } from "@frontend/workspace";
import { formatBytes } from "@backend/files/clipboard";
import { bytesToObjectUrl, canvasToBytes, toArrayBufferBytes } from "@backend/processors/pdf-shared";

interface QueuedImg {
  id: string;
  file: File;
  previewUrl: string;
  width: number;
  height: number;
}

async function normalizeToPngOrJpg(file: File): Promise<{ kind: "jpg" | "png"; bytes: Uint8Array<ArrayBuffer> }> {
  const buf = new Uint8Array(await file.arrayBuffer());
  if (file.type === "image/jpeg") return { kind: "jpg", bytes: toArrayBufferBytes(buf) };
  if (file.type === "image/png") return { kind: "png", bytes: toArrayBufferBytes(buf) };

  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error(`Could not decode ${file.name}`));
      el.src = url;
    });
    const canvas = document.createElement("canvas");
    canvas.width = img.naturalWidth || 800;
    canvas.height = img.naturalHeight || 600;
    const ctx = canvas.getContext("2d")!;
    ctx.drawImage(img, 0, 0);
    return { kind: "png", bytes: await canvasToBytes(canvas, "image/png") };
  } finally {
    URL.revokeObjectURL(url);
  }
}

export default function ImagesToPdfEngine() {
  const [items, setItems] = useState<QueuedImg[]>([]);
  const [pagePreset, setPagePreset] = useState<"A4" | "Letter" | "fit">("A4");
  const [margin, setMargin] = useState(24);
  const [outUrl, setOutUrl] = useState<string | null>(null);
  const [outSize, setOutSize] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<ToolError | null>(null);

  const addFiles = async (files: File[]) => {
    setError(null);
    const added: QueuedImg[] = [];
    for (const file of files) {
      if (!file.type.startsWith("image/")) continue;
      const previewUrl = URL.createObjectURL(file);
      const dims = await new Promise<{ w: number; h: number }>((resolve) => {
        const img = new Image();
        img.onload = () => resolve({ w: img.naturalWidth || 800, h: img.naturalHeight || 600 });
        img.onerror = () => resolve({ w: 800, h: 600 });
        img.src = previewUrl;
      });
      added.push({
        id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        file,
        previewUrl,
        width: dims.w,
        height: dims.h,
      });
    }
    if (added.length === 0) {
      setError({ title: "No images recognized", reason: "Select PNG, JPG, WebP, or SVG files.", action: "Drop image files above." });
      return;
    }
    setItems((prev) => [...prev, ...added]);
    setOutUrl(null);
  };

  const handleSample = async () => {
    const sampleFiles: File[] = [];
    for (const [idx, color] of (["#FAD43B", "#2563EB", "#10B981"] as const).entries()) {
      const c = document.createElement("canvas");
      c.width = 720;
      c.height = 480;
      const ctx = c.getContext("2d")!;
      ctx.fillStyle = color;
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.fillStyle = "#161513";
      ctx.font = "bold 42px sans-serif";
      ctx.fillText(`GetThisShitDone Sample Slide #${idx + 1}`, 60, 250);
      const bytes = await canvasToBytes(c, "image/png");
      sampleFiles.push(new File([bytes], `slide-${idx + 1}.png`, { type: "image/png" }));
    }
    await addFiles(sampleFiles);
  };

  const buildPdf = async () => {
    if (items.length === 0) {
      setError({ title: "No images queued", reason: "Add at least one image first.", action: "Drop images or click Sample Images." });
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const doc = await PDFDocument.create();
      doc.setCreator("GetThisShitDone Images to PDF");
      for (const item of items) {
        const normalized = await normalizeToPngOrJpg(item.file);
        const embedded = normalized.kind === "jpg" ? await doc.embedJpg(normalized.bytes) : await doc.embedPng(normalized.bytes);
        if (pagePreset === "fit") {
          const w = embedded.width + margin * 2;
          const h = embedded.height + margin * 2;
          const page = doc.addPage([w, h]);
          page.drawImage(embedded, { x: margin, y: margin, width: embedded.width, height: embedded.height });
        } else {
          const [pw, ph] = pagePreset === "Letter" ? [612, 792] : [595.28, 841.89];
          const page = doc.addPage([pw, ph]);
          const maxW = Math.max(40, pw - margin * 2);
          const maxH = Math.max(40, ph - margin * 2);
          const scale = Math.min(maxW / embedded.width, maxH / embedded.height);
          const dw = embedded.width * scale;
          const dh = embedded.height * scale;
          page.drawImage(embedded, { x: (pw - dw) / 2, y: (ph - dh) / 2, width: dw, height: dh });
        }
      }
      const pdfBytes = await doc.save();
      setOutSize(pdfBytes.byteLength);
      setOutUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return bytesToObjectUrl(pdfBytes, "application/pdf");
      });
    } catch (err) {
      setError({ title: "Conversion failed", reason: err instanceof Error ? err.message : "Could not embed image into PDF.", action: "Retry with standard PNG or JPEG images." });
    } finally {
      setBusy(false);
    }
  };

  const move = (idx: number, delta: -1 | 1) => {
    const nextIdx = idx + delta;
    if (nextIdx < 0 || nextIdx >= items.length) return;
    const copy = [...items];
    const [picked] = copy.splice(idx, 1);
    if (picked) copy.splice(nextIdx, 0, picked);
    setItems(copy);
  };

  return (
    <ToolPage>
      <ToolActionBar>
        <div className="flex flex-wrap items-center gap-2">
          <Select aria-label="Page Size" value={pagePreset} onChange={(e) => setPagePreset(e.target.value as "A4" | "Letter" | "fit")} className="h-8 w-36 text-[12px]">
            <option value="A4">A4 Portrait</option>
            <option value="Letter">US Letter</option>
            <option value="fit">Fit to Image</option>
          </Select>
          <Select aria-label="Page Margin" value={String(margin)} onChange={(e) => setMargin(Number(e.target.value))} className="h-8 w-32 text-[12px]">
            <option value="0">Zero Margin</option>
            <option value="24">Standard Margin</option>
            <option value="48">Wide Margin</option>
          </Select>
          <Button size="sm" variant="secondary" onClick={() => void handleSample()}>
            <FilePlus2 className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            Sample Images
          </Button>
          {items.length > 0 ? (
            <Button size="sm" variant="ghost" onClick={() => { setItems([]); setOutUrl(null); }}>
              Clear All
            </Button>
          ) : null}
        </div>
        <div className="flex items-center gap-2">
          <Button size="sm" variant="primary" onClick={() => void buildPdf()} disabled={busy}>
            {busy ? "Building PDF..." : `Create PDF (${items.length})`}
          </Button>
          {outUrl ? (
            <a href={outUrl} download="getthisshitdone-images.pdf" className="inline-flex h-8 items-center gap-1.5 rounded-[var(--r)] border border-[var(--accent)] bg-[var(--accent)] px-3 text-[12.5px] font-semibold text-[var(--accent-fg)] no-underline hover:bg-[var(--accent-hover)]">
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Download ({formatBytes(outSize)})
            </a>
          ) : null}
        </div>
      </ToolActionBar>

      <ToolErrorBanner error={error} />
      <Dropzone onFiles={(f) => void addFiles(f)} multiple accept="image/*" title={items.length ? `${items.length} image(s) queued — drop more to append` : "Drop PNG, JPG, WebP, or SVG images to bundle into a PDF"} badges={["Multi-Page", "A4 / Letter / Fit"]} />

      {items.length > 0 ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item, idx) => (
            <div key={item.id} className="card flex items-center gap-3 p-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={item.previewUrl} alt={item.file.name} className="h-16 w-16 shrink-0 rounded border border-[var(--edge)] object-cover" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[12.5px] font-bold">{idx + 1}. {item.file.name}</p>
                <p className="font-mono text-[11px] text-[var(--ink-3)]">{item.width}×{item.height}</p>
              </div>
              <div className="flex items-center gap-1">
                <Button size="icon" variant="ghost" aria-label="Move up" onClick={() => move(idx, -1)}><ArrowUp className="h-3.5 w-3.5" /></Button>
                <Button size="icon" variant="ghost" aria-label="Move down" onClick={() => move(idx, 1)}><ArrowDown className="h-3.5 w-3.5" /></Button>
                <Button size="icon" variant="ghost" aria-label="Remove image" onClick={() => setItems(items.filter((x) => x.id !== item.id))}><Trash2 className="h-3.5 w-3.5" /></Button>
              </div>
            </div>
          ))}
        </div>
      ) : null}
    </ToolPage>
  );
}
