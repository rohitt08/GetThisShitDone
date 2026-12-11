"use client";

import { Download, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { Dropzone, Select, Slider, ToolActionBar, ToolPage, useSyncToolStatus } from "@frontend/workspace";
import { Button } from "@frontend/components/Button";
import { formatBytes } from "@backend/files/clipboard";
import { createSamplePngFile, useLoadedImage } from "@frontend/hooks/useLoadedImage";
import type { ToolEngineProps } from "@backend/catalog/types";

export default function ImageConvertEngine({ preset, initialFiles }: ToolEngineProps) {
  const { image, loadFiles, clear } = useLoadedImage(initialFiles);
  const [format, setFormat] = useState<"image/png" | "image/jpeg" | "image/webp" | "image/avif">(() =>
    typeof preset?.format === "string" ? (preset.format as "image/png" | "image/jpeg" | "image/webp") : "image/png"
  );
  const [quality, setQuality] = useState(92);
  const [outUrl, setOutUrl] = useState("");
  const [outBytes, setOutBytes] = useState(0);

  useEffect(() => {
    if (!image) { setOutUrl(""); return; }
    let active = true;
    const canvas = document.createElement("canvas");
    canvas.width = image.width;
    canvas.height = image.height;
    const ctx = canvas.getContext("2d")!;
    if (format === "image/jpeg") {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    ctx.drawImage(image.element, 0, 0);
    let url = "";
    canvas.toBlob(
      (b) => {
        if (!active || !b) return;
        url = URL.createObjectURL(b);
        setOutUrl(url);
        setOutBytes(b.size);
      },
      format,
      quality / 100
    );
    return () => {
      active = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [format, image, quality]);

  const ext = format.split("/")[1] === "jpeg" ? "jpg" : format.split("/")[1] ?? "png";
  useSyncToolStatus(image ? `${image.file.name} -> .${ext.toUpperCase()} (${formatBytes(outBytes)})` : "Drop image to convert", null, false);

  return (
    <ToolPage wide>
      <ToolActionBar>
        <div className="flex flex-wrap items-center gap-3">
          <Select aria-label="Target format" value={format} onChange={(e) => setFormat(e.target.value as "image/png" | "image/jpeg" | "image/webp" | "image/avif")} className="h-8 w-40 text-[12px]">
            <option value="image/png">PNG</option>
            <option value="image/jpeg">JPG / JPEG</option>
            <option value="image/webp">WebP</option>
            <option value="image/avif">AVIF</option>
          </Select>
          {format !== "image/png" ? (
            <div className="w-40"><Slider label={`Quality (${quality}%)`} value={quality} min={10} max={100} onChange={setQuality} /></div>
          ) : null}
        </div>
        <div className="flex items-center gap-1.5">
          <Button size="sm" variant="secondary" onClick={() => void createSamplePngFile().then((f) => loadFiles([f]))}>
            <Sparkles className="h-3.5 w-3.5" /> Sample
          </Button>
          {image ? <Button size="sm" variant="ghost" onClick={clear}>Clear</Button> : null}
          {outUrl ? (
            <a href={outUrl} download={`${image?.file.name.replace(/\.[^.]+$/, "") || "converted"}.${ext}`} className="inline-flex h-8 items-center gap-1.5 rounded-[var(--r)] border border-[var(--accent)] bg-[var(--accent)] px-3 text-[12.5px] font-semibold text-[var(--accent-fg)] no-underline hover:bg-[var(--accent-hover)]">
              <Download className="h-3.5 w-3.5" /> Download .{ext.toUpperCase()}
            </a>
          ) : null}
        </div>
      </ToolActionBar>

      {!image ? (
        <Dropzone onFiles={loadFiles} accept="image/*" title="Drop any JPG, PNG, WebP, AVIF, BMP, GIF or SVG" subtitle="Converts pixels cleanly in Canvas without remote uploads." badges={["PNG", "JPG", "WebP", "AVIF"]} />
      ) : (
        <div className="card flex flex-col items-center gap-3 p-6">
          {outUrl ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img src={outUrl} alt="Converted preview" className="max-h-[420px] rounded border border-[var(--edge)] object-contain" />
          ) : null}
          <p className="font-mono text-[12.5px] text-[var(--ink-3)]">{image.width}×{image.height} px · {formatBytes(outBytes)}</p>
        </div>
      )}
    </ToolPage>
  );
}
