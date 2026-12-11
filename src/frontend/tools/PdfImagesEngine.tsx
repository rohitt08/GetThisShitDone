"use client";

import JSZip from "jszip";
import { useState } from "react";
import { Download, FilePlus2 } from "lucide-react";
import { Button, Dropzone, ToolActionBar, ToolErrorBanner, ToolPage, type ToolError } from "@frontend/workspace";
import { canvasToBytes, createSamplePdfBytes, openPdfJsDoc, renderPdfPageToCanvas } from "@backend/processors/pdf-shared";
import { formatBytes } from "@backend/files/clipboard";

interface ExtractedImage {
  label: string;
  url: string;
  bytes: Uint8Array<ArrayBuffer>;
  ext: string;
}

export default function PdfImagesEngine() {
  const [fileName, setFileName] = useState("");
  const [images, setImages] = useState<ExtractedImage[]>([]);
  const [zipUrl, setZipUrl] = useState<string | null>(null);
  const [error, setError] = useState<ToolError | null>(null);

  const extractImages = async (file: File) => {
    setError(null);
    setFileName(file.name);
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const jsDoc = await openPdfJsDoc(bytes);
      const found: ExtractedImage[] = [];
      const zip = new JSZip();

      // Carve any embedded raw JPEG streams directly first (SOI FFD8FF .. EOI FFD9)
      let rawJpgIdx = 0;
      for (let i = 0; i < bytes.length - 4; i += 1) {
        if (bytes[i] === 0xff && bytes[i + 1] === 0xd8 && bytes[i + 2] === 0xff) {
          let end = -1;
          for (let j = i + 3; j < Math.min(bytes.length - 1, i + 4_000_000); j += 1) {
            if (bytes[j] === 0xff && bytes[j + 1] === 0xd9) {
              end = j + 2;
              break;
            }
          }
          if (end > i + 500) {
            rawJpgIdx += 1;
            const slice = bytes.slice(i, end);
            const copy = new Uint8Array(new ArrayBuffer(slice.byteLength));
            copy.set(slice);
            const url = URL.createObjectURL(new Blob([copy], { type: "image/jpeg" }));
            const name = `embedded-${rawJpgIdx}.jpg`;
            found.push({ label: name, url, bytes: copy, ext: "jpg" });
            zip.file(name, copy);
            i = end;
          }
        }
      }

      // Also render crisp page snapshots so vector-heavy PDFs always yield usable assets
      try {
        for (let p = 1; p <= jsDoc.numPages; p += 1) {
          const { canvas } = await renderPdfPageToCanvas(jsDoc, p, 1.5);
          const png = await canvasToBytes(canvas, "image/png");
          const name = `page-render-${p}.png`;
          found.push({ label: name, url: URL.createObjectURL(new Blob([png], { type: "image/png" })), bytes: png, ext: "png" });
          zip.file(name, png);
        }
      } finally {
        await jsDoc.destroy();
      }

      const zipBlob = await zip.generateAsync({ type: "blob" });
      setImages(found);
      setZipUrl((prev) => { if (prev) URL.revokeObjectURL(prev); return URL.createObjectURL(zipBlob); });
    } catch (err) {
      setError({ title: "Image extraction failed", reason: err instanceof Error ? err.message : "Could not inspect PDF.", action: "Drop an unencrypted PDF." });
    }
  };

  const handleSample = async () => {
    const bytes = await createSamplePdfBytes("Visual Asset Sample", 2);
    await extractImages(new File([bytes], "visual-assets.pdf", { type: "application/pdf" }));
  };

  return (
    <ToolPage>
      <ToolActionBar statusText={images.length ? `${images.length} extracted image(s)` : "Drop PDF"}>
        <Button size="sm" variant="secondary" onClick={() => void handleSample()}><FilePlus2 className="h-3.5 w-3.5" aria-hidden="true" /> Sample PDF</Button>
        {zipUrl ? (
          <a href={zipUrl} download={`${fileName.replace(/\.pdf$/i, "") || "images"}-extracted.zip`} className="inline-flex h-8 items-center gap-1.5 rounded-[var(--r)] border border-[var(--accent)] bg-[var(--accent)] px-3 text-[12.5px] font-semibold text-[var(--accent-fg)] no-underline hover:bg-[var(--accent-hover)]">
            <Download className="h-3.5 w-3.5" aria-hidden="true" /> Download All ZIP
          </a>
        ) : null}
      </ToolActionBar>
      <ToolErrorBanner error={error} />
      <Dropzone onFiles={(f) => { if (f[0]) void extractImages(f[0]); }} accept="application/pdf,.pdf" title={fileName || "Drop a PDF to carve embedded JPEGs and export full-page renders cleanly"} badges={["Embedded JPG Carve", "Page PNG Export"]} />

      {images.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {images.map((im) => (
            <div key={im.label} className="card space-y-2 p-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={im.url} alt={im.label} className="max-h-52 w-full rounded border border-[var(--edge)] bg-white object-contain" />
              <div className="flex items-center justify-between text-[12px]">
                <span className="font-mono font-semibold">{im.label} · {formatBytes(im.bytes.byteLength)}</span>
                <a href={im.url} download={im.label} className="font-bold text-[var(--ink)] underline">Save</a>
              </div>
            </div>
          ))}
        </div>
      ) : null}
    </ToolPage>
  );
}
