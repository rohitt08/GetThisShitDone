"use client";

import JSZip from "jszip";
import { useState } from "react";
import { Download, FileText } from "lucide-react";
import { Button, Dropzone, InspectorMetricGrid, ToolActionBar, ToolErrorBanner, ToolPage, WorkbenchPane, type ToolError } from "@frontend/workspace";
import type { ToolEngineProps } from "@backend/catalog/types";
import { bytesToObjectUrl, extractOfficeSections, officeSectionsToPdf } from "@backend/processors/pdf-shared";
import { formatBytes } from "@backend/files/clipboard";

export default function OfficeToPdfEngine({ preset }: ToolEngineProps) {
  const kind = preset?.kind === "pptx" ? "pptx" : "docx";
  const [sourceName, setSourceName] = useState("");
  const [previewText, setPreviewText] = useState("");
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [pdfBytes, setPdfBytes] = useState(0);
  const [sectionCount, setSectionCount] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<ToolError | null>(null);

  const convertFile = async (file: File) => {
    setBusy(true);
    setError(null);
    setSourceName(file.name);
    const extracted = await extractOfficeSections(file);
    if (!extracted.ok) {
      setError(extracted.error);
      setBusy(false);
      return;
    }
    const pdfData = await officeSectionsToPdf(extracted.data, file.name.replace(/\.[^.]+$/, ""));
    setSectionCount(extracted.data.length);
    setPreviewText(
      extracted.data
        .map((s) => `[${s.title}]\n` + s.blocks.map((b) => b.text).filter(Boolean).join("\n"))
        .join("\n\n")
    );
    setPdfBytes(pdfData.byteLength);
    setPdfUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return bytesToObjectUrl(pdfData, "application/pdf");
    });
    setBusy(false);
  };

  const handleSample = async () => {
    const zip = new JSZip();
    if (kind === "pptx") {
      zip.file(
        "ppt/slides/slide1.xml",
        `<p:sld xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><p:cSld><p:spTree><p:sp><p:txBody><a:p><a:r><a:t>GetThisShitDone Quarterly Architecture Review</a:t></a:r></a:p><a:p><a:r><a:t>100% browser-local OOXML deck converted offline without uploading confidential slides.</a:t></a:r></a:p></p:txBody></p:sp></p:spTree></p:cSld></p:sld>`
      );
      zip.file(
        "ppt/slides/slide2.xml",
        `<p:sld xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><p:cSld><p:spTree><p:sp><p:txBody><a:p><a:r><a:t>Zero Network Transmission</a:t></a:r></a:p><a:p><a:r><a:t>Slides unpack cleanly via JSZip and paginate directly into crisp vector PDF.</a:t></a:r></a:p></p:txBody></p:sp></p:spTree></p:cSld></p:sld>`
      );
      const blob = await zip.generateAsync({ type: "blob" });
      await convertFile(new File([blob], "sample-presentation.pptx", { type: "application/vnd.openxmlformats-officedocument.presentationml.presentation" }));
    } else {
      zip.file(
        "word/document.xml",
        `<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p><w:pPr><w:pStyle w:val="Heading1"/></w:pPr><w:r><w:t>GetThisShitDone Sample Word Specification</w:t></w:r></w:p><w:p><w:r><w:t>This document was unpacked locally from OOXML word/document.xml in your browser and converted to clean A4 PDF.</w:t></w:r></w:p><w:p><w:pPr><w:pStyle w:val="Heading2"/></w:pPr><w:r><w:t>Privacy Guarantee</w:t></w:r></w:p><w:p><w:r><w:t>No files ever leave your computer during parsing or PDF typesetting.</w:t></w:r></w:p></w:body></w:document>`
      );
      const blob = await zip.generateAsync({ type: "blob" });
      await convertFile(new File([blob], "sample-specification.docx", { type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" }));
    }
  };

  return (
    <ToolPage>
      <ToolActionBar statusText={pdfUrl ? `Converted · ${formatBytes(pdfBytes)}` : `Offline ${kind.toUpperCase()} -> PDF`}>
        <div className="flex items-center gap-2">
          <Button size="sm" variant="secondary" onClick={() => void handleSample()} disabled={busy}>
            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
            Sample .{kind.toUpperCase()}
          </Button>
          {pdfUrl ? (
            <a href={pdfUrl} download={`${sourceName.replace(/\.[^.]+$/, "") || "document"}.pdf`} className="inline-flex h-8 items-center gap-1.5 rounded-[var(--r)] border border-[var(--accent)] bg-[var(--accent)] px-3 text-[12.5px] font-semibold text-[var(--accent-fg)] no-underline hover:bg-[var(--accent-hover)]">
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Download PDF
            </a>
          ) : null}
        </div>
      </ToolActionBar>

      <ToolErrorBanner error={error} />
      <Dropzone
        onFiles={(list) => { if (list[0]) void convertFile(list[0]); }}
        accept={kind === "pptx" ? ".pptx,.docx,.txt" : ".docx,.pptx,.txt"}
        title={sourceName || `Drop any .${kind} file to convert offline to PDF`}
        subtitle="Extracts document/slide structure locally using JSZip + pdf-lib."
        badges={[kind.toUpperCase(), "Offline XML", "A4 PDF"]}
      />

      {pdfUrl ? (
        <div className="space-y-4">
          <InspectorMetricGrid
            metrics={[
              { label: "Source", value: sourceName, monospace: false },
              { label: "Sections / Slides", value: sectionCount },
              { label: "Output PDF Size", value: formatBytes(pdfBytes) },
            ]}
          />
          <WorkbenchPane title="Extracted Content Preview">
            <pre className="max-h-72 overflow-auto p-4 font-mono text-[12px] whitespace-pre-wrap text-[var(--ink-2)]">{previewText}</pre>
          </WorkbenchPane>
        </div>
      ) : null}
    </ToolPage>
  );
}
