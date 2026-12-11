"use client";

import { useState } from "react";
import { Download, Eraser, FilePlus2 } from "lucide-react";
import { PDFDocument } from "pdf-lib";
import { Button, Dropzone, InspectorMetricGrid, ToolActionBar, ToolErrorBanner, ToolPage, WorkbenchPane, type ToolError } from "@frontend/workspace";
import type { ToolEngineProps } from "@backend/catalog/types";
import { bytesToObjectUrl, createSamplePdfBytes } from "@backend/processors/pdf-shared";
import { formatBytes } from "@backend/files/clipboard";

interface PdfMetaSummary {
  title: string;
  author: string;
  subject: string;
  creator: string;
  producer: string;
  pageCount: number;
  fileSize: number;
  streamCount: number;
  streamBytesTotal: number;
  firstPageSize: string;
}

export default function PdfInspectorEngine({ preset }: ToolEngineProps) {
  const autoStrip = preset?.view === "strip";
  const [srcBytes, setSrcBytes] = useState<Uint8Array | null>(null);
  const [fileName, setFileName] = useState("");
  const [summary, setSummary] = useState<PdfMetaSummary | null>(null);
  const [cleanUrl, setCleanUrl] = useState<string | null>(null);
  const [cleanSize, setCleanSize] = useState(0);
  const [error, setError] = useState<ToolError | null>(null);

  const inspectFile = async (bytes: Uint8Array, name: string) => {
    setError(null);
    setFileName(name);
    setSrcBytes(bytes);
    try {
      const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
      const pages = doc.getPages();
      const first = pages[0]?.getSize();
      const text = new TextDecoder("latin1").decode(bytes);
      const streamRegex = /\bstream\r?\n([\s\S]*?)endstream/g;
      let sCount = 0;
      let sBytes = 0;
      let m: RegExpExecArray | null;
      while ((m = streamRegex.exec(text)) !== null) {
        sCount += 1;
        sBytes += m[1]!.length;
      }
      setSummary({
        title: doc.getTitle() ?? "(none)",
        author: doc.getAuthor() ?? "(none)",
        subject: doc.getSubject() ?? "(none)",
        creator: doc.getCreator() ?? "(none)",
        producer: doc.getProducer() ?? "(none)",
        pageCount: doc.getPageCount(),
        fileSize: bytes.byteLength,
        streamCount: sCount,
        streamBytesTotal: sBytes,
        firstPageSize: first ? `${Math.round(first.width)}×${Math.round(first.height)} pt` : "—",
      });
      if (autoStrip) await stripMetadata(bytes);
      else setCleanUrl(null);
    } catch (err) {
      setError({ title: "Inspect failed", reason: err instanceof Error ? err.message : "Could not parse PDF.", action: "Drop a valid PDF." });
    }
  };

  const stripMetadata = async (bytes = srcBytes) => {
    if (!bytes) return;
    const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
    doc.setTitle("");
    doc.setAuthor("");
    doc.setSubject("");
    doc.setKeywords([]);
    doc.setCreator("");
    doc.setProducer("");
    const saved = await doc.save();
    setCleanSize(saved.byteLength);
    setCleanUrl((prev) => { if (prev) URL.revokeObjectURL(prev); return bytesToObjectUrl(saved, "application/pdf"); });
  };

  const handleSample = async () => {
    const bytes = await createSamplePdfBytes("Confidential Board Deck", 3);
    await inspectFile(bytes, "board-deck.pdf");
  };

  return (
    <ToolPage>
      <ToolActionBar statusText={summary ? `${summary.pageCount} pages · ${summary.streamCount} streams` : "Drop PDF"}>
        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm" variant="secondary" onClick={() => void handleSample()}><FilePlus2 className="h-3.5 w-3.5" aria-hidden="true" /> Sample PDF</Button>
          {srcBytes ? (
            <Button size="sm" variant="primary" onClick={() => void stripMetadata()}>
              <Eraser className="h-3.5 w-3.5" aria-hidden="true" />
              Strip All Metadata
            </Button>
          ) : null}
        </div>
        {cleanUrl ? (
          <a href={cleanUrl} download={`sanitized-${fileName || "document.pdf"}`} className="inline-flex h-8 items-center gap-1.5 rounded-[var(--r)] border border-[var(--accent)] bg-[var(--accent)] px-3 text-[12.5px] font-semibold text-[var(--accent-fg)] no-underline hover:bg-[var(--accent-hover)]">
            <Download className="h-3.5 w-3.5" aria-hidden="true" /> Download Clean PDF ({formatBytes(cleanSize)})
          </a>
        ) : null}
      </ToolActionBar>
      <ToolErrorBanner error={error} />
      <Dropzone onFiles={async (f) => { if (f[0]) await inspectFile(new Uint8Array(await f[0].arrayBuffer()), f[0].name); }} accept="application/pdf,.pdf" title={fileName || "Drop a PDF file to inspect internal properties, stream byte size, or wipe metadata"} badges={["Metadata Sanitizer", "Stream Size Audit"]} />

      {summary ? (
        <div className="space-y-4">
          <InspectorMetricGrid
            metrics={[
              { label: "Total File Size", value: formatBytes(summary.fileSize) },
              { label: "Stream Payload", value: `${formatBytes(summary.streamBytesTotal)} (${summary.streamCount})` },
              { label: "Pages", value: summary.pageCount },
              { label: "Page 1 Box", value: summary.firstPageSize },
            ]}
          />
          <WorkbenchPane title="Document Info Dictionary">
            <div className="divide-y divide-[var(--edge)] font-mono text-[12.5px]">
              {(
                [
                  ["Title", summary.title],
                  ["Author", summary.author],
                  ["Subject", summary.subject],
                  ["Creator App", summary.creator],
                  ["PDF Producer", summary.producer],
                ] as const
              ).map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 px-4 py-2">
                  <span className="font-bold text-[var(--ink-3)]">{k}</span>
                  <span className="truncate text-[var(--ink)]">{v || "(empty)"}</span>
                </div>
              ))}
            </div>
          </WorkbenchPane>
        </div>
      ) : null}
    </ToolPage>
  );
}
