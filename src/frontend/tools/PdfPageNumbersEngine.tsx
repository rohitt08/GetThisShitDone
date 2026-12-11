"use client";

import { useState } from "react";
import { Download, FilePlus2, Hash } from "lucide-react";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { Button, Dropzone, Input, Select, ToolActionBar, ToolErrorBanner, ToolPage, type ToolError } from "@frontend/workspace";
import { bytesToObjectUrl, createSamplePdfBytes } from "@backend/processors/pdf-shared";

export default function PdfPageNumbersEngine() {
  const [position, setPosition] = useState<"bottom-center" | "bottom-right" | "bottom-left" | "top-right">("bottom-center");
  const [template, setTemplate] = useState("Page {n} of {total}");
  const [startNum, setStartNum] = useState(1);
  const [srcBytes, setSrcBytes] = useState<Uint8Array | null>(null);
  const [fileName, setFileName] = useState("");
  const [outUrl, setOutUrl] = useState<string | null>(null);
  const [error, setError] = useState<ToolError | null>(null);

  const stampNumbers = async (bytes: Uint8Array, name: string) => {
    setError(null);
    setFileName(name);
    try {
      const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
      const font = await doc.embedFont(StandardFonts.Helvetica);
      const pages = doc.getPages();
      const total = pages.length;
      pages.forEach((page, i) => {
        const { width, height } = page.getSize();
        const label = template.replace(/\{n\}/g, String(startNum + i)).replace(/\{total\}/g, String(total + startNum - 1));
        const safe = label.replace(/[^\x20-\xFF]/g, "?");
        const tw = font.widthOfTextAtSize(safe, 10.5);
        const y = position.startsWith("top") ? height - 30 : 24;
        const x = position.endsWith("right") ? width - tw - 32 : position.endsWith("left") ? 32 : (width - tw) / 2;
        page.drawText(safe, { x, y, size: 10.5, font, color: rgb(0.2, 0.2, 0.2) });
      });
      const saved = await doc.save();
      setOutUrl((prev) => { if (prev) URL.revokeObjectURL(prev); return bytesToObjectUrl(saved, "application/pdf"); });
    } catch (err) {
      setError({ title: "Numbering failed", reason: err instanceof Error ? err.message : "PDF error.", action: "Drop a valid PDF." });
    }
  };

  const handleSample = async () => {
    const bytes = await createSamplePdfBytes("Unnumbered Draft", 5);
    setSrcBytes(bytes);
    await stampNumbers(bytes, "unnumbered-draft.pdf");
  };

  return (
    <ToolPage>
      <ToolActionBar statusText={outUrl ? `Numbered from ${startNum}` : "Drop PDF"}>
        <div className="flex flex-wrap items-center gap-2">
          <Select aria-label="Position" value={position} onChange={(e) => setPosition(e.target.value as typeof position)} className="h-8 w-36 text-[12px]">
            <option value="bottom-center">Bottom Center</option>
            <option value="bottom-right">Bottom Right</option>
            <option value="bottom-left">Bottom Left</option>
            <option value="top-right">Top Right</option>
          </Select>
          <Input aria-label="Format template" value={template} onChange={(e) => setTemplate(e.target.value)} className="h-8 w-40 text-[12px]" />
          <Input aria-label="Start number" type="number" min={1} value={String(startNum)} onChange={(e) => setStartNum(Number(e.target.value) || 1)} className="h-8 w-16 font-mono text-[12px]" />
          <Button size="sm" variant="secondary" onClick={() => void handleSample()}><FilePlus2 className="h-3.5 w-3.5" aria-hidden="true" /> Sample PDF</Button>
          {srcBytes ? <Button size="sm" variant="primary" onClick={() => void stampNumbers(srcBytes, fileName)}><Hash className="h-3.5 w-3.5" aria-hidden="true" /> Apply</Button> : null}
        </div>
        {outUrl ? (
          <a href={outUrl} download={`numbered-${fileName || "doc.pdf"}`} className="inline-flex h-8 items-center gap-1.5 rounded-[var(--r)] border border-[var(--accent)] bg-[var(--accent)] px-3 text-[12.5px] font-semibold text-[var(--accent-fg)] no-underline hover:bg-[var(--accent-hover)]">
            <Download className="h-3.5 w-3.5" aria-hidden="true" /> Download PDF
          </a>
        ) : null}
      </ToolActionBar>
      <ToolErrorBanner error={error} />
      <Dropzone onFiles={async (f) => { if (f[0]) { const b = new Uint8Array(await f[0].arrayBuffer()); setSrcBytes(b); await stampNumbers(b, f[0].name); } }} accept="application/pdf,.pdf" title={fileName || "Drop a PDF to insert customizable vector page numbers offline"} badges={["{n} / {total}", "Vector Font"]} />
    </ToolPage>
  );
}
