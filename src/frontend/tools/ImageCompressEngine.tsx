"use client";

import { Download, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { Dropzone, InspectorMetricGrid, NumField, Select, Slider, ToolActionBar, ToolPage, useSyncToolStatus } from "@frontend/workspace";
import { Button } from "@frontend/components/Button";
import { formatBytes } from "@backend/files/clipboard";
import { createSamplePngFile, useLoadedImage } from "@frontend/hooks/useLoadedImage";
import type { ToolEngineProps } from "@backend/catalog/types";

export default function ImageCompressEngine({ preset, initialFiles }: ToolEngineProps) {
  const { image, loadFiles, clear } = useLoadedImage(initialFiles);
  const [format, setFormat] = useState<"image/webp" | "image/jpeg" | "image/png">(() =>
    preset?.format === "image/webp" ? "image/webp" : "image/jpeg"
  );
  const [quality, setQuality] = useState(() => (typeof preset?.quality === "number" ? preset.quality : 80));
  const [maxSide, setMaxSide] = useState(() => (typeof preset?.maxSide === "number" ? String(preset.maxSide) : "2560"));
  const [outBlob, setOutBlob] = useState<Blob | null>(null);
  const [outUrl, setOutUrl] = useState<string>("");

  useEffect(() => {
    if (!image) { setOutBlob(null); setOutUrl(""); return; }
    let active = true;
    const cap = Math.max(64, Number(maxSide) || 2560);
    const scale = Math.min(1, cap / Math.max(image.width, image.height));
    const w = Math.max(1, Math.round(image.width * scale));
    const h = Math.max(1, Math.round(image.height * scale));
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d")!;
    if (format === "image/jpeg") {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, w, h);
    }
    ctx.drawImage(image.element, 0, 0, w, h);
    let urlCreated = "";
    canvas.toBlob(
      (b) => {
        if (!active || !b) return;
        urlCreated = URL.createObjectURL(b);
        setOutBlob(b);
        setOutUrl(urlCreated);
      },
      format,
      quality / 100
    );
    return () => {
      active = false;
      if (urlCreated) URL.revokeObjectURL(urlCreated);
    };
  }, [format, image, maxSide, quality]);

  const savedPct =
    image && outBlob ? Math.round(((image.file.size - outBlob.size) / Math.max(1, image.file.size)) * 100) : 0;

  useSyncToolStatus(
    image && outBlob ? `${formatBytes(image.file.size)} → ${formatBytes(outBlob.size)} (${savedPct}% smaller)` : "Drop image to compress",
    null,
    false
  );

  const ext = format === "image/png" ? "png" : format === "image/webp" ? "webp" : "jpg";

  return (
    <ToolPage wide>
      <ToolActionBar>
        <div className="flex flex-wrap items-center gap-3">
          <Select aria-label="Compression format" value={format} onChange={(e) => setFormat(e.target.value as "image/webp" | "image/jpeg" | "image/png")} className="h-8 w-36 text-[12px]">
            <option value="image/webp">WebP (Smallest)</option>
            <option value="image/jpeg">JPEG</option>
            <option value="image/png">PNG Lossless</option>
          </Select>
          <div className="w-36"><NumField label="Max side (px)" value={maxSide} onChange={setMaxSide} min={64} max={8000} /></div>
          <div className="w-40"><Slider label={`Quality (${quality}%)`} value={quality} min={10} max={100} onChange={setQuality} /></div>
        </div>
        <div className="flex items-center gap-1.5">
          <Button size="sm" variant="secondary" onClick={() => void createSamplePngFile().then((f) => loadFiles([f]))}>
            <Sparkles className="h-3.5 w-3.5" /> Sample
          </Button>
          {image ? <Button size="sm" variant="ghost" onClick={clear}>Clear</Button> : null}
          {outUrl ? (
            <a href={outUrl} download={`compressed.${ext}`} className="inline-flex h-8 items-center gap-1.5 rounded-[var(--r)] border border-[var(--accent)] bg-[var(--accent)] px-3 text-[12.5px] font-semibold text-[var(--accent-fg)] no-underline hover:bg-[var(--accent-hover)]">
              <Download className="h-3.5 w-3.5" /> Download .{ext.toUpperCase()}
            </a>
          ) : null}
        </div>
      </ToolActionBar>

      {!image ? (
        <Dropzone onFiles={loadFiles} accept="image/*" title="Drop PNG, JPG, WebP, or AVIF to compress" subtitle="Shrinks file size and strips hidden EXIF metadata right inside your browser." badges={["WebP", "JPEG", "Zero Upload"]} />
      ) : (
        <div className="space-y-4">
          <InspectorMetricGrid
            metrics={[
              { label: "Original Size", value: formatBytes(image.file.size) },
              { label: "Compressed Size", value: outBlob ? formatBytes(outBlob.size) : "…" },
              { label: "Savings", value: `${savedPct >= 0 ? "-" : "+"}${Math.abs(savedPct)}%`, tone: savedPct > 0 ? "success" : "warning" },
              { label: "Dimensions", value: `${image.width}×${image.height}` },
            ]}
          />
          {outUrl ? (
            <div className="card flex justify-center p-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={outUrl} alt="Compressed preview" className="max-h-[420px] rounded border border-[var(--edge)] object-contain" />
            </div>
          ) : null}
        </div>
      )}
    </ToolPage>
  );
}
