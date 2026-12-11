"use client";

import { useState } from "react";
import { Download, FilePlus2, Stamp } from "lucide-react";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { Button, Dropzone, Input, Select, ToolActionBar, ToolErrorBanner, ToolPage, type ToolError } from "@frontend/workspace";
import type { ToolEngineProps } from "@backend/catalog/types";
import { bytesToObjectUrl, createSamplePdfBytes } from "@backend/processors/pdf-shared";

export default function PdfStampEngine({ preset }: ToolEngineProps) {
  const initialMode = preset?.mode === "date" ? "date" : preset?.mode === "bates" ? "bates" : "header-footer";
  const [mode, setMode] = useState<"header-footer" | "date" | "bates">(initialMode);
  const [headerText, setHeaderText] = useState("GetThisShitDone Legal Compliance Exhibit");
  const [footerText, setFooterText] = useState("Prepared locally · Page {page} of {pages}");
  const [dateStr, setDateStr] = useState(new Date().toISOString().slice(0, 10));
  const [batesPrefix, setBatesPrefix] = useState("EXH-");
  const [batesStart, setBatesStart] = useState(1);
  const [batesDigits, setBatesDigits] = useState(5);
  const [srcBytes, setSrcBytes] = useState<Uint8Array | null>(null);
  const [fileName, setFileName] = useState("");
  const [outUrl, setOutUrl] = useState<string | null>(null);
  const [error, setError] = useState<ToolError | null>(null);

  const applyStamp = async (bytes: Uint8Array, name: string) => {
    setError(null);
    setFileName(name);
    try {
      const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
      const font = await doc.embedFont(StandardFonts.HelveticaBold);
      const pages = doc.getPages();
      const total = pages.length;

      pages.forEach((page, i) => {
        const { width, height } = page.getSize();
        if (mode === "header-footer") {
          const top = headerText.replace(/\{page\}/g, String(i + 1)).replace(/\{pages\}/g, String(total)).replace(/[^\x20-\xFF]/g, "?");
          const bot = footerText.replace(/\{page\}/g, String(i + 1)).replace(/\{pages\}/g, String(total)).replace(/[^\x20-\xFF]/g, "?");
          if (top.trim()) page.drawText(top, { x: 36, y: height - 28, size: 9.5, font, color: rgb(0.28, 0.28, 0.28) });
          if (bot.trim()) page.drawText(bot, { x: 36, y: 24, size: 9.5, font, color: rgb(0.28, 0.28, 0.28) });
        } else if (mode === "date") {
          const label = `Date: ${dateStr}`.replace(/[^\x20-\xFF]/g, "?");
          const tw = font.widthOfTextAtSize(label, 10);
          page.drawText(label, { x: width - tw - 32, y: height - 28, size: 10, font, color: rgb(0.15, 0.3, 0.7) });
        } else {
          const seq = `${batesPrefix}${String(batesStart + i).padStart(batesDigits, "0")}`;
          const tw = font.widthOfTextAtSize(seq, 10.5);
          page.drawText(seq, { x: width - tw - 28, y: 22, size: 10.5, font, color: rgb(0.7, 0.1, 0.1) });
        }
      });

      const saved = await doc.save();
      setOutUrl((prev) => { if (prev) URL.revokeObjectURL(prev); return bytesToObjectUrl(saved, "application/pdf"); });
    } catch (err) {
      setError({ title: "Stamping failed", reason: err instanceof Error ? err.message : "Could not stamp PDF.", action: "Drop a valid PDF." });
    }
  };

  const handleSample = async () => {
    const bytes = await createSamplePdfBytes("Discovery Bundle", 4);
    setSrcBytes(bytes);
    await applyStamp(bytes, "discovery-bundle.pdf");
  };

  return (
    <ToolPage>
      <ToolActionBar statusText={outUrl ? `Stamped (${mode})` : "Drop PDF"}>
        <div className="flex flex-wrap items-center gap-2">
          <Select aria-label="Stamp type" value={mode} onChange={(e) => setMode(e.target.value as typeof mode)} className="h-8 w-40 text-[12px]">
            <option value="header-footer">Headers & Footers</option>
            <option value="date">Date Stamp</option>
            <option value="bates">Bates Numbering</option>
          </Select>
          {mode === "header-footer" ? (
            <>
              <Input aria-label="Header text" value={headerText} onChange={(e) => setHeaderText(e.target.value)} className="h-8 w-44 text-[12px]" />
              <Input aria-label="Footer text" value={footerText} onChange={(e) => setFooterText(e.target.value)} className="h-8 w-44 text-[12px]" />
            </>
          ) : mode === "date" ? (
            <Input aria-label="Date string" type="date" value={dateStr} onChange={(e) => setDateStr(e.target.value)} className="h-8 w-36 text-[12px]" />
          ) : (
            <>
              <Input aria-label="Bates prefix" value={batesPrefix} onChange={(e) => setBatesPrefix(e.target.value)} className="h-8 w-24 font-mono text-[12px]" />
              <Input aria-label="Start index" type="number" min={1} value={String(batesStart)} onChange={(e) => setBatesStart(Number(e.target.value) || 1)} className="h-8 w-20 font-mono text-[12px]" />
              <Input aria-label="Digit padding" type="number" min={3} max={8} value={String(batesDigits)} onChange={(e) => setBatesDigits(Number(e.target.value) || 5)} className="h-8 w-16 font-mono text-[12px]" />
            </>
          )}
          <Button size="sm" variant="secondary" onClick={() => void handleSample()}><FilePlus2 className="h-3.5 w-3.5" aria-hidden="true" /> Sample PDF</Button>
          {srcBytes ? <Button size="sm" variant="primary" onClick={() => void applyStamp(srcBytes, fileName)}><Stamp className="h-3.5 w-3.5" aria-hidden="true" /> Re-Apply</Button> : null}
        </div>
        {outUrl ? (
          <a href={outUrl} download={`stamped-${fileName || "doc.pdf"}`} className="inline-flex h-8 items-center gap-1.5 rounded-[var(--r)] border border-[var(--accent)] bg-[var(--accent)] px-3 text-[12.5px] font-semibold text-[var(--accent-fg)] no-underline hover:bg-[var(--accent-hover)]">
            <Download className="h-3.5 w-3.5" aria-hidden="true" /> Download PDF
          </a>
        ) : null}
      </ToolActionBar>
      <ToolErrorBanner error={error} />
      <Dropzone onFiles={async (f) => { if (f[0]) { const b = new Uint8Array(await f[0].arrayBuffer()); setSrcBytes(b); await applyStamp(b, f[0].name); } }} accept="application/pdf,.pdf" title={fileName || "Drop a PDF to stamp headers, footers, dates, or sequential Bates numbers"} badges={["Bates / Dates", "Headers & Footers"]} />
    </ToolPage>
  );
}
