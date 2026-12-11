"use client";

import { useState } from "react";
import { Download, FilePlus2 } from "lucide-react";
import { Button, CopyButton, Dropzone, ToolActionBar, ToolErrorBanner, ToolPage, WorkbenchPane, type ToolError } from "@frontend/workspace";
import { createSamplePdfBytes, openPdfJsDoc } from "@backend/processors/pdf-shared";

export default function PdfToTextEngine() {
  const [fileName, setFileName] = useState("");
  const [text, setText] = useState("");
  const [includeHeaders, setIncludeHeaders] = useState(true);
  const [pageCount, setPageCount] = useState(0);
  const [error, setError] = useState<ToolError | null>(null);

  const extractFile = async (file: File, headers = includeHeaders) => {
    setError(null);
    setFileName(file.name);
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const jsDoc = await openPdfJsDoc(bytes);
      const sections: string[] = [];
      try {
        setPageCount(jsDoc.numPages);
        for (let p = 1; p <= jsDoc.numPages; p += 1) {
          const page = await jsDoc.getPage(p);
          const tc = await page.getTextContent();
          const lines: string[] = [];
          let lastY: number | null = null;
          let buf = "";
          for (const it of tc.items) {
            const s = it.str ?? "";
            const y = it.transform?.[5] ?? 0;
            if (lastY !== null && Math.abs(y - lastY) > 4) {
              if (buf.trim()) lines.push(buf.trim());
              buf = s;
            } else {
              buf += (buf && s && !buf.endsWith(" ") && !s.startsWith(" ") ? " " : "") + s;
            }
            lastY = y;
          }
          if (buf.trim()) lines.push(buf.trim());
          sections.push(headers ? `--- Page ${p} ---\n${lines.join("\n")}` : lines.join("\n"));
        }
      } finally {
        await jsDoc.destroy();
      }
      setText(sections.join("\n\n"));
    } catch (err) {
      setError({ title: "Text extraction failed", reason: err instanceof Error ? err.message : "Could not read PDF text layer.", action: "Ensure the PDF is unencrypted and contains selectable text." });
    }
  };

  const handleSample = async () => {
    const bytes = await createSamplePdfBytes("Extracted Notes Sample", 3);
    await extractFile(new File([bytes], "notes-sample.pdf", { type: "application/pdf" }));
  };

  const downloadTxt = () => {
    const blob = new Blob([text], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${fileName.replace(/\.pdf$/i, "") || "extracted"}.txt`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <ToolPage>
      <ToolActionBar statusText={pageCount ? `${pageCount} pages · ${text.length.toLocaleString()} chars` : "Drop PDF"}>
        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm" variant="secondary" onClick={() => void handleSample()}><FilePlus2 className="h-3.5 w-3.5" aria-hidden="true" /> Sample PDF</Button>
          <Button size="sm" variant={includeHeaders ? "primary" : "secondary"} onClick={() => setIncludeHeaders(!includeHeaders)}>
            {includeHeaders ? "Page Markers: On" : "Page Markers: Off"}
          </Button>
        </div>
        {text ? (
          <div className="flex items-center gap-2">
            <CopyButton value={text} />
            <Button size="sm" variant="secondary" onClick={downloadTxt}><Download className="h-3.5 w-3.5" aria-hidden="true" /> Download .TXT</Button>
          </div>
        ) : null}
      </ToolActionBar>
      <ToolErrorBanner error={error} />
      <Dropzone onFiles={(f) => { if (f[0]) void extractFile(f[0]); }} accept="application/pdf,.pdf" title={fileName || "Drop a PDF file to extract clean plain text preserving line layout"} badges={["Offline PDF.js", ".TXT Export"]} />
      {text ? (
        <WorkbenchPane title="Extracted Plain Text">
          <textarea readOnly aria-label="Extracted PDF text" value={text} className="min-h-[380px] w-full resize-y bg-transparent p-4 font-mono text-[13px] outline-none" />
        </WorkbenchPane>
      ) : null}
    </ToolPage>
  );
}
