"use client";

import { useState } from "react";
import { FilePlus2, GitCompare } from "lucide-react";
import { Button, Dropzone, InspectorMetricGrid, ToolActionBar, ToolErrorBanner, ToolPage, WorkbenchPane, type ToolError } from "@frontend/workspace";
import { computeDiff } from "@backend/processors/diff";
import { createSamplePdfBytes, openPdfJsDoc, renderPdfPageToCanvas } from "@backend/processors/pdf-shared";

async function extractPdfLines(bytes: Uint8Array): Promise<{ pages: number; text: string; thumb1: string }> {
  const doc = await openPdfJsDoc(bytes);
  try {
    const parts: string[] = [];
    for (let p = 1; p <= doc.numPages; p += 1) {
      const page = await doc.getPage(p);
      const tc = await page.getTextContent();
      parts.push(`[Page ${p}] ` + tc.items.map((it) => it.str ?? "").join(" ").replace(/\s+/g, " ").trim());
    }
    const { canvas } = await renderPdfPageToCanvas(doc, 1, 0.75);
    return { pages: doc.numPages, text: parts.join("\n"), thumb1: canvas.toDataURL("image/png") };
  } finally {
    await doc.destroy();
  }
}

export default function PdfCompareEngine() {
  const [bytesA, setBytesA] = useState<Uint8Array | null>(null);
  const [bytesB, setBytesB] = useState<Uint8Array | null>(null);
  const [nameA, setNameA] = useState("Document A");
  const [nameB, setNameB] = useState("Document B");
  const [report, setReport] = useState<{
    pagesA: number;
    pagesB: number;
    thumbA: string;
    thumbB: string;
    diffLines: Array<{ type: string; text: string }>;
  } | null>(null);
  const [error, setError] = useState<ToolError | null>(null);

  const compareDocs = async (a = bytesA, b = bytesB) => {
    if (!a || !b) return;
    setError(null);
    try {
      const [resA, resB] = await Promise.all([extractPdfLines(a), extractPdfLines(b)]);
      const diffRes = computeDiff(resA.text, resB.text);
      setReport({
        pagesA: resA.pages,
        pagesB: resB.pages,
        thumbA: resA.thumb1,
        thumbB: resB.thumb1,
        diffLines: diffRes.ok ? diffRes.data.lines.map((l) => ({ type: l.kind, text: l.text })) : [],
      });
    } catch (err) {
      setError({ title: "Comparison failed", reason: err instanceof Error ? err.message : "Could not compare PDFs.", action: "Ensure both PDFs are valid and unencrypted." });
    }
  };

  const handleSample = async () => {
    const a = await createSamplePdfBytes("Contract Revision v1", 2);
    const b = await createSamplePdfBytes("Contract Revision v2 (Updated Clauses)", 3);
    setBytesA(a);
    setBytesB(b);
    setNameA("contract-v1.pdf");
    setNameB("contract-v2.pdf");
    await compareDocs(a, b);
  };

  return (
    <ToolPage>
      <ToolActionBar statusText={report ? `${report.diffLines.filter((l) => l.type !== "equal").length} diff line(s)` : "Load 2 PDFs"}>
        <div className="flex items-center gap-2">
          <Button size="sm" variant="secondary" onClick={() => void handleSample()}><FilePlus2 className="h-3.5 w-3.5" aria-hidden="true" /> Sample Revision Pair</Button>
          {bytesA && bytesB ? <Button size="sm" variant="primary" onClick={() => void compareDocs()}><GitCompare className="h-3.5 w-3.5" aria-hidden="true" /> Compare Again</Button> : null}
        </div>
      </ToolActionBar>
      <ToolErrorBanner error={error} />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Dropzone
          onFiles={async (f) => {
            if (f[0]) {
              const buf = new Uint8Array(await f[0].arrayBuffer());
              setBytesA(buf);
              setNameA(f[0].name);
              if (bytesB) void compareDocs(buf, bytesB);
            }
          }}
          accept="application/pdf,.pdf"
          title={bytesA ? `A: ${nameA}` : "Drop Original PDF (Version A)"}
        />
        <Dropzone
          onFiles={async (f) => {
            if (f[0]) {
              const buf = new Uint8Array(await f[0].arrayBuffer());
              setBytesB(buf);
              setNameB(f[0].name);
              if (bytesA) void compareDocs(bytesA, buf);
            }
          }}
          accept="application/pdf,.pdf"
          title={bytesB ? `B: ${nameB}` : "Drop Revised PDF (Version B)"}
        />
      </div>

      {report ? (
        <div className="space-y-4">
          <InspectorMetricGrid
            metrics={[
              { label: "Pages (A vs B)", value: `${report.pagesA} vs ${report.pagesB}` },
              { label: "Changed Lines", value: report.diffLines.filter((l) => l.type !== "equal").length },
            ]}
          />
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <WorkbenchPane title={`Page 1 — ${nameA}`}>
              <div className="flex justify-center bg-[var(--surface-2)] p-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={report.thumbA} alt={nameA} className="max-h-72 border border-[var(--edge)] bg-white" />
              </div>
            </WorkbenchPane>
            <WorkbenchPane title={`Page 1 — ${nameB}`}>
              <div className="flex justify-center bg-[var(--surface-2)] p-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={report.thumbB} alt={nameB} className="max-h-72 border border-[var(--edge)] bg-white" />
              </div>
            </WorkbenchPane>
          </div>
          <WorkbenchPane title="Text Diff Across Pages">
            <div className="max-h-80 overflow-auto p-3 font-mono text-[12px]">
              {report.diffLines.map((l, idx) => (
                <div key={idx} className={l.type === "added" ? "bg-emerald-500/15 px-2 py-0.5 text-emerald-700 dark:text-emerald-300" : l.type === "removed" ? "bg-rose-500/15 px-2 py-0.5 text-rose-700 dark:text-rose-300" : "px-2 py-0.5 text-[var(--ink-3)]"}>
                  {l.type === "added" ? "+ " : l.type === "removed" ? "- " : "  "}{l.text}
                </div>
              ))}
            </div>
          </WorkbenchPane>
        </div>
      ) : null}
    </ToolPage>
  );
}
