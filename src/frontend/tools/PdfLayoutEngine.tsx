"use client";

import { useState } from "react";
import { Download, FilePlus2, LayoutGrid } from "lucide-react";
import { PDFDocument } from "pdf-lib";
import { Button, Dropzone, Input, InspectorMetricGrid, Select, ToolActionBar, ToolErrorBanner, ToolPage, type ToolError } from "@frontend/workspace";
import type { ToolEngineProps } from "@backend/catalog/types";
import { bytesToObjectUrl, createSamplePdfBytes } from "@backend/processors/pdf-shared";
import { formatBytes } from "@backend/files/clipboard";

type LayoutMode = "nup" | "booklet" | "crop" | "resize" | "margins" | "alternate";

export default function PdfLayoutEngine({ preset }: ToolEngineProps) {
  const initialMode = (typeof preset?.mode === "string" ? preset.mode : "nup") as LayoutMode;
  const [mode, setMode] = useState<LayoutMode>(initialMode);
  const [nupCount, setNupCount] = useState<2 | 4>(2);
  const [cropInsetPt, setCropInsetPt] = useState(36);
  const [targetSize, setTargetSize] = useState<"A4" | "Letter" | "A5">("A4");
  const [marginAddPt, setMarginAddPt] = useState(48);
  const [primaryBytes, setPrimaryBytes] = useState<Uint8Array | null>(null);
  const [secondaryBytes, setSecondaryBytes] = useState<Uint8Array | null>(null);
  const [fileName, setFileName] = useState("");
  const [outPages, setOutPages] = useState(0);
  const [outSize, setOutSize] = useState(0);
  const [outUrl, setOutUrl] = useState<string | null>(null);
  const [error, setError] = useState<ToolError | null>(null);

  const transformLayout = async (bytesA: Uint8Array, name: string, bytesB = secondaryBytes) => {
    setError(null);
    setFileName(name);
    try {
      const src = await PDFDocument.load(bytesA, { ignoreEncryption: true });
      const out = await PDFDocument.create();
      out.setCreator("GetThisShitDone PDF Layout Engine");

      if (mode === "crop") {
        const copied = await out.copyPages(src, src.getPageIndices());
        for (const p of copied) {
          const { width, height } = p.getSize();
          const inset = Math.min(cropInsetPt, Math.min(width, height) * 0.4);
          p.setCropBox(inset, inset, Math.max(40, width - inset * 2), Math.max(40, height - inset * 2));
          p.setMediaBox(inset, inset, Math.max(40, width - inset * 2), Math.max(40, height - inset * 2));
          out.addPage(p);
        }
      } else if (mode === "resize") {
        const dims: [number, number] = targetSize === "Letter" ? [612, 792] : targetSize === "A5" ? [419.53, 595.28] : [595.28, 841.89];
        const embedded = await out.embedPages(src.getPages());
        for (const ep of embedded) {
          const page = out.addPage(dims);
          const scale = Math.min(dims[0] / ep.width, dims[1] / ep.height);
          const w = ep.width * scale;
          const h = ep.height * scale;
          page.drawPage(ep, { x: (dims[0] - w) / 2, y: (dims[1] - h) / 2, width: w, height: h });
        }
      } else if (mode === "margins") {
        const embedded = await out.embedPages(src.getPages());
        for (const ep of embedded) {
          const page = out.addPage([ep.width + marginAddPt * 2, ep.height + marginAddPt * 2]);
          page.drawPage(ep, { x: marginAddPt, y: marginAddPt, width: ep.width, height: ep.height });
        }
      } else if (mode === "nup") {
        const embedded = await out.embedPages(src.getPages());
        const cols = 2;
        const rows = nupCount === 4 ? 2 : 1;
        const sheet: [number, number] = nupCount === 2 ? [841.89, 595.28] : [595.28, 841.89];
        const cellW = sheet[0] / cols;
        const cellH = sheet[1] / rows;
        for (let i = 0; i < embedded.length; i += nupCount) {
          const page = out.addPage(sheet);
          for (let j = 0; j < nupCount && i + j < embedded.length; j += 1) {
            const ep = embedded[i + j]!;
            const col = j % cols;
            const row = rows - 1 - Math.floor(j / cols);
            const s = Math.min((cellW - 24) / ep.width, (cellH - 24) / ep.height);
            const dw = ep.width * s;
            const dh = ep.height * s;
            page.drawPage(ep, { x: col * cellW + (cellW - dw) / 2, y: row * cellH + (cellH - dh) / 2, width: dw, height: dh });
          }
        }
      } else if (mode === "booklet") {
        const embedded = await out.embedPages(src.getPages());
        const paddedLen = Math.ceil(embedded.length / 4) * 4;
        const sheet: [number, number] = [841.89, 595.28];
        const halfW = sheet[0] / 2;
        for (let k = 0; k < paddedLen / 2; k += 1) {
          const leftIdx = k % 2 === 0 ? paddedLen - 1 - k : k;
          const rightIdx = k % 2 === 0 ? k : paddedLen - 1 - k;
          const page = out.addPage(sheet);
          for (const [slot, idx] of ([
            [0, leftIdx],
            [1, rightIdx],
          ] as const)) {
            const ep = embedded[idx];
            if (!ep) continue;
            const s = Math.min((halfW - 20) / ep.width, (sheet[1] - 20) / ep.height);
            const dw = ep.width * s;
            const dh = ep.height * s;
            page.drawPage(ep, { x: slot * halfW + (halfW - dw) / 2, y: (sheet[1] - dh) / 2, width: dw, height: dh });
          }
        }
      } else {
        // Alternate / Interleave two PDFs (second PDF assumed reverse duplex order if desired)
        const docB = bytesB ? await PDFDocument.load(bytesB, { ignoreEncryption: true }) : null;
        const countA = src.getPageCount();
        const countB = docB ? docB.getPageCount() : 0;
        const max = Math.max(countA, countB);
        for (let i = 0; i < max; i += 1) {
          if (i < countA) {
            const [pA] = await out.copyPages(src, [i]);
            if (pA) out.addPage(pA);
          }
          if (docB && i < countB) {
            const [pB] = await out.copyPages(docB, [countB - 1 - i]);
            if (pB) out.addPage(pB);
          }
        }
      }

      const saved = await out.save();
      setOutPages(out.getPageCount());
      setOutSize(saved.byteLength);
      setOutUrl((prev) => { if (prev) URL.revokeObjectURL(prev); return bytesToObjectUrl(saved, "application/pdf"); });
    } catch (err) {
      setError({ title: "Layout failed", reason: err instanceof Error ? err.message : "PDF layout transformation error.", action: "Drop valid PDF files." });
    }
  };

  const handleSample = async () => {
    const a = await createSamplePdfBytes("Layout Source A", 4);
    const b = await createSamplePdfBytes("Duplex Back Scans B", 4);
    setPrimaryBytes(a);
    setSecondaryBytes(b);
    await transformLayout(a, "sample-layout.pdf", b);
  };

  return (
    <ToolPage>
      <ToolActionBar statusText={outUrl ? `${outPages} sheet(s) · ${formatBytes(outSize)}` : `Mode: ${mode}`}>
        <div className="flex flex-wrap items-center gap-2">
          <Select aria-label="Layout tool mode" value={mode} onChange={(e) => setMode(e.target.value as LayoutMode)} className="h-8 w-44 text-[12px]">
            <option value="nup">N-Up Grid Sheet</option>
            <option value="booklet">Booklet Saddle-Stitch</option>
            <option value="crop">Crop Page Inset</option>
            <option value="resize">Resize Page Dimensions</option>
            <option value="margins">Add Binding Margins</option>
            <option value="alternate">Interleave Odd/Even PDFs</option>
          </Select>
          {mode === "nup" ? (
            <Select aria-label="Pages per sheet" value={String(nupCount)} onChange={(e) => setNupCount(Number(e.target.value) === 4 ? 4 : 2)} className="h-8 w-28 text-[12px]">
              <option value="2">2-Up Sheet</option>
              <option value="4">4-Up Grid</option>
            </Select>
          ) : mode === "crop" ? (
            <Input aria-label="Crop inset points" type="number" min={6} max={200} value={String(cropInsetPt)} onChange={(e) => setCropInsetPt(Number(e.target.value) || 36)} className="h-8 w-24 font-mono text-[12px]" />
          ) : mode === "resize" ? (
            <Select aria-label="Target page size" value={targetSize} onChange={(e) => setTargetSize(e.target.value as typeof targetSize)} className="h-8 w-28 text-[12px]">
              <option value="A4">A4</option>
              <option value="Letter">US Letter</option>
              <option value="A5">A5</option>
            </Select>
          ) : mode === "margins" ? (
            <Input aria-label="Margin add points" type="number" min={12} max={180} value={String(marginAddPt)} onChange={(e) => setMarginAddPt(Number(e.target.value) || 48)} className="h-8 w-24 font-mono text-[12px]" />
          ) : null}
          <Button size="sm" variant="secondary" onClick={() => void handleSample()}><FilePlus2 className="h-3.5 w-3.5" aria-hidden="true" /> Sample PDF</Button>
          {primaryBytes ? <Button size="sm" variant="primary" onClick={() => void transformLayout(primaryBytes, fileName)}><LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" /> Apply</Button> : null}
        </div>
        {outUrl ? (
          <a href={outUrl} download={`${mode}-${fileName || "layout.pdf"}`} className="inline-flex h-8 items-center gap-1.5 rounded-[var(--r)] border border-[var(--accent)] bg-[var(--accent)] px-3 text-[12.5px] font-semibold text-[var(--accent-fg)] no-underline hover:bg-[var(--accent-hover)]">
            <Download className="h-3.5 w-3.5" aria-hidden="true" /> Download PDF
          </a>
        ) : null}
      </ToolActionBar>
      <ToolErrorBanner error={error} />
      <Dropzone
        multiple={mode === "alternate"}
        onFiles={async (f) => {
          if (!f[0]) return;
          const b1 = new Uint8Array(await f[0].arrayBuffer());
          const b2 = f[1] ? new Uint8Array(await f[1].arrayBuffer()) : secondaryBytes;
          setPrimaryBytes(b1);
          if (f[1]) setSecondaryBytes(b2);
          await transformLayout(b1, f[0].name, b2);
        }}
        accept="application/pdf,.pdf"
        title={fileName || (mode === "alternate" ? "Drop two PDFs (front scans + reversed back scans) to interleave" : "Drop a PDF file for N-up imposition, booklet fold, cropping, or resizing")}
        badges={["Vector Imposition", "Zero Raster Loss"]}
      />
      {outUrl ? (
        <InspectorMetricGrid
          metrics={[
            { label: "Layout Transform", value: mode.toUpperCase() },
            { label: "Output Sheets", value: outPages },
            { label: "Output Size", value: formatBytes(outSize) },
          ]}
        />
      ) : null}
    </ToolPage>
  );
}
