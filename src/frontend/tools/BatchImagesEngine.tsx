"use client";

import JSZip from "jszip";
import { Download } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Dropzone, NumField, Select, Slider, ToolActionBar, ToolErrorBanner, ToolPage, useSyncToolStatus, type ToolError } from "@frontend/workspace";
import { WorkbenchPane } from "@frontend/workspace/WorkbenchPane";
import { Button } from "@frontend/components/Button";
import { downloadBlob, formatBytes } from "@backend/files/clipboard";
import type { ToolEngineProps } from "@backend/catalog/types";

interface ProcessedImg {
  name: string;
  origSize: number;
  newSize: number;
  width: number;
  height: number;
  blob: Blob;
  url: string;
}

export default function BatchImagesEngine({ initialFiles }: ToolEngineProps) {
  const [files, setFiles] = useState<File[]>(() => initialFiles ?? []);
  const [format, setFormat] = useState<"image/webp" | "image/jpeg" | "image/png">("image/webp");
  const [quality, setQuality] = useState(82);
  const [maxWidth, setMaxWidth] = useState("1920");
  const [results, setResults] = useState<ProcessedImg[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<ToolError | null>(null);
  const resultUrlsRef = useRef<string[]>([]);

  useEffect(() => {
    if (initialFiles && initialFiles.length > 0) setFiles(initialFiles);
  }, [initialFiles]);

  useEffect(() => {
    resultUrlsRef.current = results.map((r) => r.url);
  }, [results]);

  useEffect(() => {
    return () => {
      for (const url of resultUrlsRef.current) URL.revokeObjectURL(url);
    };
  }, []);

  useSyncToolStatus(`${files.length} images · ${results.length} processed`, error, busy);

  const handleProcessAll = async () => {
    if (files.length === 0) return;
    setBusy(true);
    setError(null);
    for (const prevUrl of resultUrlsRef.current) URL.revokeObjectURL(prevUrl);
    const nextResults: ProcessedImg[] = [];
    const failedNames: string[] = [];
    const capW = Math.max(32, Number(maxWidth) || 1920);
    const ext = format === "image/jpeg" ? "jpg" : format === "image/png" ? "png" : "webp";

    try {
      for (const file of files) {
        if (!file.type.startsWith("image/")) continue;
        const srcUrl = URL.createObjectURL(file);
        try {
          const img = await new Promise<HTMLImageElement>((resolve, reject) => {
            const el = new Image();
            el.onload = () => resolve(el);
            el.onerror = () => reject(new Error(`Failed to decode ${file.name}`));
            el.src = srcUrl;
          });

          const scale = img.naturalWidth > capW ? capW / img.naturalWidth : 1;
          const w = Math.max(1, Math.round(img.naturalWidth * scale));
          const h = Math.max(1, Math.round(img.naturalHeight * scale));

          const canvas = document.createElement("canvas");
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext("2d")!;
          if (format === "image/jpeg") {
            ctx.fillStyle = "#FFFFFF";
            ctx.fillRect(0, 0, w, h);
          }
          ctx.drawImage(img, 0, 0, w, h);

          const blob = await new Promise<Blob>((resolve) =>
            canvas.toBlob((b) => resolve(b ?? new Blob()), format, quality / 100)
          );
          const stem = file.name.replace(/\.[^.]+$/, "");
          nextResults.push({
            name: `${stem}.${ext}`,
            origSize: file.size,
            newSize: blob.size,
            width: w,
            height: h,
            blob,
            url: URL.createObjectURL(blob),
          });
        } catch {
          failedNames.push(file.name);
        } finally {
          URL.revokeObjectURL(srcUrl);
        }
      }

      if (failedNames.length > 0) {
        setError({
          title: "Skipped unreadable images",
          reason: `Could not decode: ${failedNames.join(", ")}`,
          action: "Ensure dropped files are valid browser-supported image files.",
        });
      }
      setResults(nextResults);
    } finally {
      setBusy(false);
    }
  };

  const handleDownloadZip = async () => {
    const zip = new JSZip();
    for (const item of results) zip.file(item.name, item.blob);
    const blob = await zip.generateAsync({ type: "blob" });
    downloadBlob(blob, "getthisshitdone-batch-images.zip");
  };

  return (
    <ToolPage wide>
      <ToolActionBar>
        <div className="flex flex-wrap items-center gap-3">
          <Select aria-label="Target format" value={format} onChange={(e) => setFormat(e.target.value as "image/webp" | "image/jpeg" | "image/png")} className="h-8 w-36 text-[12px]">
            <option value="image/webp">WebP</option>
            <option value="image/jpeg">JPEG</option>
            <option value="image/png">PNG</option>
          </Select>
          <div className="w-36"><NumField label="Max Width (px)" value={maxWidth} onChange={setMaxWidth} min={32} max={8000} /></div>
          <div className="w-40"><Slider label={`Quality (${quality}%)`} value={quality} min={10} max={100} onChange={setQuality} /></div>
        </div>
        <div className="flex items-center gap-2">
          <Button size="sm" variant="primary" disabled={files.length === 0 || busy} onClick={() => void handleProcessAll()}>
            {busy ? "Converting…" : `Process ${files.length} Images`}
          </Button>
          {results.length > 0 ? (
            <Button size="sm" variant="secondary" onClick={() => void handleDownloadZip()}>
              <Download className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              Download ZIP
            </Button>
          ) : null}
        </div>
      </ToolActionBar>

      <ToolErrorBanner error={error} onDismiss={() => setError(null)} />

      <Dropzone
        onFiles={(list) => setFiles((prev) => [...prev, ...list])}
        multiple
        accept="image/*"
        title={files.length > 0 ? `${files.length} images ready to batch process` : "Drop multiple images to resize, convert & compress"}
        subtitle="All pixel decoding and re-encoding stays inside your browser Canvas."
        badges={["PNG", "JPG", "WebP", "ZIP Pack"]}
      />

      {results.length > 0 ? (
        <WorkbenchPane title="Processed Batch Output" badge={`${results.length} ready`}>
          <div className="divide-y divide-[var(--line-soft)] text-[13px]">
            {results.map((r, i) => (
              <div key={`${r.name}-${i}`} className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5">
                <div className="flex items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={r.url} alt={r.name} className="h-10 w-10 rounded border border-[var(--edge)] object-cover" />
                  <div>
                    <p className="font-mono font-bold">{r.name}</p>
                    <p className="text-[11.5px] text-[var(--ink-3)]">{r.width}×{r.height} · {formatBytes(r.origSize)} → {formatBytes(r.newSize)}</p>
                  </div>
                </div>
                <a href={r.url} download={r.name} className="font-mono text-[12px] font-bold underline">Download</a>
              </div>
            ))}
          </div>
        </WorkbenchPane>
      ) : null}
    </ToolPage>
  );
}
