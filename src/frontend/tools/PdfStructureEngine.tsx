"use client";

import { useState } from "react";
import { FilePlus2 } from "lucide-react";
import { PDFDocument } from "pdf-lib";
import { Button, Dropzone, InspectorMetricGrid, SegmentedControl, ToolActionBar, ToolErrorBanner, ToolPage, WorkbenchPane, type ToolError } from "@frontend/workspace";
import type { ToolEngineProps } from "@backend/catalog/types";
import { createSamplePdfBytes, openPdfJsDoc } from "@backend/processors/pdf-shared";
import { formatBytes } from "@backend/files/clipboard";

type StructTab = "overview" | "pages" | "fonts" | "attachments" | "images";

interface PageDimInfo {
  page: number;
  widthPt: number;
  heightPt: number;
  rotation: number;
  aspect: string;
}

interface StructReport {
  fileName: string;
  fileSize: number;
  pdfVersion: string;
  pageCount: number;
  pages: PageDimInfo[];
  fonts: string[];
  colorSpaces: string[];
  attachments: string[];
}

export default function PdfStructureEngine({ preset }: ToolEngineProps) {
  const initialTab = (typeof preset?.tab === "string" ? preset.tab : "overview") as StructTab;
  const [tab, setTab] = useState<StructTab>(initialTab);
  const [report, setReport] = useState<StructReport | null>(null);
  const [error, setError] = useState<ToolError | null>(null);

  const analyze = async (file: File) => {
    setError(null);
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const rawLatin = new TextDecoder("latin1").decode(bytes.subarray(0, Math.min(bytes.length, 262144)));
      const fullLatin = new TextDecoder("latin1").decode(bytes);
      const verMatch = /%PDF-(\d\.\d)/.exec(rawLatin);
      const pdfLibDoc = await PDFDocument.load(bytes, { ignoreEncryption: true });
      const pages: PageDimInfo[] = pdfLibDoc.getPages().map((p, i) => {
        const { width, height } = p.getSize();
        const orient = Math.abs(width - height) < 4 ? "Square" : width > height ? "Landscape" : "Portrait";
        return {
          page: i + 1,
          widthPt: Math.round(width * 10) / 10,
          heightPt: Math.round(height * 10) / 10,
          rotation: p.getRotation().angle,
          aspect: orient,
        };
      });

      const fontMatches = Array.from(fullLatin.matchAll(/\/BaseFont\s*\/([A-Za-z0-9_+.-]+)/g)).map((m) => m[1]!);
      const fonts = Array.from(new Set(fontMatches));
      const csMatches = Array.from(fullLatin.matchAll(/\/ColorSpace\s*\/([A-Za-z0-9]+)/g)).map((m) => m[1]!);
      const colorSpaces = Array.from(new Set(csMatches.length ? csMatches : ["DeviceRGB / Standard"]));

      let attachments: string[] = [];
      try {
        const jsDoc = await openPdfJsDoc(bytes);
        const att = (await jsDoc.getAttachments?.()) ?? null;
        if (att) attachments = Object.keys(att);
        await jsDoc.destroy();
      } catch {
        // Optional attachment probe
      }

      setReport({
        fileName: file.name,
        fileSize: bytes.byteLength,
        pdfVersion: verMatch ? `PDF ${verMatch[1]}` : "Unknown",
        pageCount: pages.length,
        pages,
        fonts: fonts.length ? fonts : ["None embedded (Standard Type1/CID or Raster)"],
        colorSpaces,
        attachments,
      });
    } catch (err) {
      setError({ title: "Structure inspection failed", reason: err instanceof Error ? err.message : "Could not inspect PDF.", action: "Drop a valid PDF file." });
    }
  };

  const handleSample = async () => {
    const bytes = await createSamplePdfBytes("Architecture Blueprint", 4);
    await analyze(new File([bytes], "architecture-blueprint.pdf", { type: "application/pdf" }));
  };

  return (
    <ToolPage>
      <ToolActionBar statusText={report ? `${report.pdfVersion} · ${report.pageCount} pages` : "Drop PDF"}>
        <SegmentedControl
          ariaLabel="Structure inspection view"
          value={tab}
          onChange={setTab}
          options={[
            { value: "overview", label: "Overview" },
            { value: "pages", label: "Dimensions" },
            { value: "fonts", label: "Fonts" },
            { value: "attachments", label: "Attachments" },
            { value: "images", label: "Color Spaces" },
          ]}
        />
        <Button size="sm" variant="secondary" onClick={() => void handleSample()}>
          <FilePlus2 className="h-3.5 w-3.5" aria-hidden="true" />
          Sample PDF
        </Button>
      </ToolActionBar>

      <ToolErrorBanner error={error} />
      <Dropzone onFiles={(f) => { if (f[0]) void analyze(f[0]); }} accept="application/pdf,.pdf" title={report ? `${report.fileName} (${formatBytes(report.fileSize)})` : "Drop a PDF file to audit version, page geometry, fonts, color spaces, and attachments"} badges={["PDF Internals", "Font Audit"]} />

      {report ? (
        <div className="space-y-4">
          <InspectorMetricGrid
            metrics={[
              { label: "PDF Spec Version", value: report.pdfVersion },
              { label: "Total Pages", value: report.pageCount },
              { label: "Embedded Fonts", value: report.fonts.length },
              { label: "Attachments", value: report.attachments.length },
            ]}
          />

          {tab === "overview" || tab === "pages" ? (
            <WorkbenchPane title="Per-Page Geometry (Points & Orientation)">
              <div className="max-h-72 divide-y divide-[var(--edge)] overflow-auto font-mono text-[12px]">
                {report.pages.map((p) => (
                  <div key={p.page} className="flex flex-wrap justify-between gap-4 px-4 py-2">
                    <span className="font-bold">Page {p.page}</span>
                    <span>{p.widthPt} × {p.heightPt} pt ({(p.widthPt / 72).toFixed(2)}″ × {(p.heightPt / 72).toFixed(2)}″)</span>
                    <span className="text-[var(--ink-3)]">{p.aspect} · rot {p.rotation}°</span>
                  </div>
                ))}
              </div>
            </WorkbenchPane>
          ) : tab === "fonts" ? (
            <WorkbenchPane title="Detected Font Families">
              <ul className="divide-y divide-[var(--edge)] font-mono text-[12.5px]">
                {report.fonts.map((f, i) => <li key={i} className="px-4 py-2">{f}</li>)}
              </ul>
            </WorkbenchPane>
          ) : tab === "attachments" ? (
            <WorkbenchPane title="Embedded File Attachments">
              {report.attachments.length === 0 ? (
                <p className="p-4 text-[13px] text-[var(--ink-3)]">No embedded file streams detected inside this PDF.</p>
              ) : (
                <ul className="divide-y divide-[var(--edge)] font-mono text-[12.5px]">
                  {report.attachments.map((a, i) => <li key={i} className="px-4 py-2">{a}</li>)}
                </ul>
              )}
            </WorkbenchPane>
          ) : (
            <WorkbenchPane title="Detected PDF Color Spaces">
              <ul className="divide-y divide-[var(--edge)] font-mono text-[12.5px]">
                {report.colorSpaces.map((cs, i) => <li key={i} className="px-4 py-2">{cs}</li>)}
              </ul>
            </WorkbenchPane>
          )}
        </div>
      ) : null}
    </ToolPage>
  );
}
