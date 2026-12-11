"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Download, FilePlus2, Trash2 } from "lucide-react";
import { PDFDocument } from "pdf-lib";
import { Button, Dropzone, Input, ToolActionBar, ToolErrorBanner, ToolPage, type ToolError } from "@frontend/workspace";
import { bytesToObjectUrl, createSamplePdfBytes, parsePageSelection } from "@backend/processors/pdf-shared";
import { formatBytes } from "@backend/files/clipboard";

interface QueuedPdf {
  id: string;
  name: string;
  bytes: Uint8Array;
  pageCount: number;
  range: string;
}

export default function PdfMergeEngine() {
  const [docs, setDocs] = useState<QueuedPdf[]>([]);
  const [mergedUrl, setMergedUrl] = useState<string | null>(null);
  const [mergedSize, setMergedSize] = useState(0);
  const [mergedPages, setMergedPages] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<ToolError | null>(null);

  const loadFiles = async (files: File[]) => {
    setError(null);
    const loaded: QueuedPdf[] = [];
    for (const f of files) {
      try {
        const bytes = new Uint8Array(await f.arrayBuffer());
        const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
        loaded.push({
          id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
          name: f.name,
          bytes,
          pageCount: doc.getPageCount(),
          range: `1-${doc.getPageCount()}`,
        });
      } catch (err) {
        setError({ title: `Could not read ${f.name}`, reason: err instanceof Error ? err.message : "Invalid PDF structure.", action: "Drop valid PDF files." });
      }
    }
    if (loaded.length > 0) {
      setDocs((prev) => [...prev, ...loaded]);
      setMergedUrl(null);
    }
  };

  const handleSample = async () => {
    const a = await createSamplePdfBytes("Contract Part A", 2);
    const b = await createSamplePdfBytes("Appendix Part B", 2);
    await loadFiles([
      new File([a], "contract-part-a.pdf", { type: "application/pdf" }),
      new File([b], "appendix-part-b.pdf", { type: "application/pdf" }),
    ]);
  };

  const mergeAll = async () => {
    if (docs.length < 2) {
      setError({ title: "Need at least 2 PDFs", reason: "Queue two or more PDF files to combine them.", action: "Drop more PDFs or click Sample Pair." });
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const target = await PDFDocument.create();
      target.setCreator("GetThisShitDone PDF Merger");
      for (const item of docs) {
        const src = await PDFDocument.load(item.bytes, { ignoreEncryption: true });
        const sel = parsePageSelection(item.range, item.pageCount);
        if (!sel.ok) {
          setError(sel.error);
          setBusy(false);
          return;
        }
        const copied = await target.copyPages(src, sel.data);
        for (const p of copied) target.addPage(p);
      }
      const bytes = await target.save();
      setMergedSize(bytes.byteLength);
      setMergedPages(target.getPageCount());
      setMergedUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return bytesToObjectUrl(bytes, "application/pdf");
      });
    } catch (err) {
      setError({ title: "Merge failed", reason: err instanceof Error ? err.message : "Unable to combine selected PDFs.", action: "Verify page ranges and PDF integrity." });
    } finally {
      setBusy(false);
    }
  };

  const move = (idx: number, delta: -1 | 1) => {
    const targetIdx = idx + delta;
    if (targetIdx < 0 || targetIdx >= docs.length) return;
    const copy = [...docs];
    const [picked] = copy.splice(idx, 1);
    if (picked) copy.splice(targetIdx, 0, picked);
    setDocs(copy);
  };

  return (
    <ToolPage>
      <ToolActionBar statusText={mergedUrl ? `${mergedPages} pages · ${formatBytes(mergedSize)}` : `${docs.length} file(s) queued`}>
        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm" variant="secondary" onClick={() => void handleSample()}>
            <FilePlus2 className="h-3.5 w-3.5" aria-hidden="true" />
            Sample Pair
          </Button>
          {docs.length > 0 ? (
            <Button size="sm" variant="ghost" onClick={() => { setDocs([]); setMergedUrl(null); }}>
              Clear
            </Button>
          ) : null}
        </div>
        <div className="flex items-center gap-2">
          <Button size="sm" variant="primary" onClick={() => void mergeAll()} disabled={busy || docs.length < 2}>
            {busy ? "Merging..." : `Merge ${docs.length} PDFs`}
          </Button>
          {mergedUrl ? (
            <a href={mergedUrl} download="getthisshitdone-merged.pdf" className="inline-flex h-8 items-center gap-1.5 rounded-[var(--r)] border border-[var(--accent)] bg-[var(--accent)] px-3 text-[12.5px] font-semibold text-[var(--accent-fg)] no-underline hover:bg-[var(--accent-hover)]">
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Download Merged
            </a>
          ) : null}
        </div>
      </ToolActionBar>

      <ToolErrorBanner error={error} />
      <Dropzone onFiles={(f) => void loadFiles(f)} multiple accept="application/pdf,.pdf" title={docs.length ? "Drop more PDFs to append" : "Drop multiple PDF files to combine into one"} badges={["Range Selection", "Preserve Vectors"]} />

      {docs.length > 0 ? (
        <div className="space-y-2">
          {docs.map((item, idx) => (
            <div key={item.id} className="card flex flex-wrap items-center gap-3 p-3">
              <span className="font-mono text-[12px] font-bold text-[var(--ink-3)]">#{idx + 1}</span>
              <div className="min-w-[160px] flex-1">
                <p className="truncate text-[13px] font-bold">{item.name}</p>
                <p className="font-mono text-[11px] text-[var(--ink-3)]">{item.pageCount} pages · {formatBytes(item.bytes.byteLength)}</p>
              </div>
              <Input
                aria-label={`Page range for ${item.name}`}
                value={item.range}
                onChange={(e) => {
                  const val = e.target.value;
                  setDocs(docs.map((d) => (d.id === item.id ? { ...d, range: val } : d)));
                }}
                placeholder="1-end"
                className="h-8 w-28 font-mono text-[12px]"
              />
              <div className="flex items-center gap-1">
                <Button size="icon" variant="ghost" aria-label="Move up" onClick={() => move(idx, -1)}><ArrowUp className="h-3.5 w-3.5" /></Button>
                <Button size="icon" variant="ghost" aria-label="Move down" onClick={() => move(idx, 1)}><ArrowDown className="h-3.5 w-3.5" /></Button>
                <Button size="icon" variant="ghost" aria-label="Remove PDF" onClick={() => setDocs(docs.filter((d) => d.id !== item.id))}><Trash2 className="h-3.5 w-3.5" /></Button>
              </div>
            </div>
          ))}
        </div>
      ) : null}
    </ToolPage>
  );
}
