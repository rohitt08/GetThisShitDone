"use client";

import { useState } from "react";
import { Download, FilePlus2, Stamp } from "lucide-react";
import { PDFDocument, StandardFonts, degrees, rgb } from "pdf-lib";
import { Button, Dropzone, Input, Select, ToolActionBar, ToolErrorBanner, ToolPage, type ToolError } from "@frontend/workspace";
import { bytesToObjectUrl, createSamplePdfBytes } from "@backend/processors/pdf-shared";

export default function PdfWatermarkEngine() {
  const [text, setText] = useState("CONFIDENTIAL · GETTHISSHITDONE");
  const [angle, setAngle] = useState(-35);
  const [opacity, setOpacity] = useState(0.22);
  const [fontSize, setFontSize] = useState(42);
  const [color, setColor] = useState<"gray" | "red" | "blue">("gray");
  const [srcBytes, setSrcBytes] = useState<Uint8Array | null>(null);
  const [fileName, setFileName] = useState("");
  const [outUrl, setOutUrl] = useState<string | null>(null);
  const [error, setError] = useState<ToolError | null>(null);

  const applyWatermark = async (bytes: Uint8Array, name: string) => {
    setError(null);
    setFileName(name);
    try {
      const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
      const font = await doc.embedFont(StandardFonts.HelveticaBold);
      const col = color === "red" ? rgb(0.8, 0.12, 0.12) : color === "blue" ? rgb(0.12, 0.35, 0.8) : rgb(0.42, 0.42, 0.42);
      const safe = (text || "WATERMARK").replace(/[^\x20-\xFF]/g, "?");
      const tw = font.widthOfTextAtSize(safe, fontSize);
      for (const page of doc.getPages()) {
        const { width, height } = page.getSize();
        page.drawText(safe, {
          x: Math.max(24, (width - tw * Math.cos((angle * Math.PI) / 180)) / 2),
          y: height / 2,
          size: fontSize,
          font,
          color: col,
          opacity,
          rotate: degrees(angle),
        });
      }
      const saved = await doc.save();
      setOutUrl((prev) => { if (prev) URL.revokeObjectURL(prev); return bytesToObjectUrl(saved, "application/pdf"); });
    } catch (err) {
      setError({ title: "Watermark failed", reason: err instanceof Error ? err.message : "Could not stamp PDF.", action: "Drop a valid PDF." });
    }
  };

  const handleSample = async () => {
    const bytes = await createSamplePdfBytes("Draft Proposal Document", 3);
    setSrcBytes(bytes);
    await applyWatermark(bytes, "draft-proposal.pdf");
  };

  return (
    <ToolPage>
      <ToolActionBar statusText={outUrl ? "Watermark stamped across every page" : "Drop PDF"}>
        <div className="flex flex-wrap items-center gap-2">
          <Input aria-label="Watermark text" value={text} onChange={(e) => setText(e.target.value)} className="h-8 w-44 text-[12px]" />
          <Select aria-label="Color" value={color} onChange={(e) => setColor(e.target.value as "gray" | "red" | "blue")} className="h-8 w-24 text-[12px]">
            <option value="gray">Gray</option>
            <option value="red">Red</option>
            <option value="blue">Blue</option>
          </Select>
          <Select aria-label="Opacity" value={String(opacity)} onChange={(e) => setOpacity(Number(e.target.value))} className="h-8 w-24 text-[12px]">
            <option value="0.15">15% alpha</option>
            <option value="0.22">22% alpha</option>
            <option value="0.45">45% alpha</option>
          </Select>
          <Input aria-label="Font size" type="number" min={16} max={96} value={String(fontSize)} onChange={(e) => setFontSize(Number(e.target.value) || 42)} className="h-8 w-16 font-mono text-[12px]" />
          <Input aria-label="Angle degrees" type="number" min={-90} max={90} value={String(angle)} onChange={(e) => setAngle(Number(e.target.value) || 0)} className="h-8 w-16 font-mono text-[12px]" />
          <Button size="sm" variant="secondary" onClick={() => void handleSample()}><FilePlus2 className="h-3.5 w-3.5" aria-hidden="true" /> Sample PDF</Button>
          {srcBytes ? <Button size="sm" variant="primary" onClick={() => void applyWatermark(srcBytes, fileName)}><Stamp className="h-3.5 w-3.5" aria-hidden="true" /> Re-Stamp</Button> : null}
        </div>
        {outUrl ? (
          <a href={outUrl} download={`watermarked-${fileName || "document.pdf"}`} className="inline-flex h-8 items-center gap-1.5 rounded-[var(--r)] border border-[var(--accent)] bg-[var(--accent)] px-3 text-[12.5px] font-semibold text-[var(--accent-fg)] no-underline hover:bg-[var(--accent-hover)]">
            <Download className="h-3.5 w-3.5" aria-hidden="true" /> Download PDF
          </a>
        ) : null}
      </ToolActionBar>
      <ToolErrorBanner error={error} />
      <Dropzone onFiles={async (f) => { if (f[0]) { const b = new Uint8Array(await f[0].arrayBuffer()); setSrcBytes(b); await applyWatermark(b, f[0].name); } }} accept="application/pdf,.pdf" title={fileName || "Drop a PDF file to stamp crisp vector watermarks onto every page"} badges={["Diagonal Vector", "Custom Alpha"]} />
    </ToolPage>
  );
}
