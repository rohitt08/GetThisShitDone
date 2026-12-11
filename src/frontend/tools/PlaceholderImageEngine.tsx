"use client";

import { Download } from "lucide-react";
import { useMemo, useState } from "react";
import { CalcLayout, CopyButton, Input, NumField, Select } from "@frontend/workspace";
import { Button } from "@frontend/components/Button";

export default function PlaceholderImageEngine() {
  const [width, setWidth] = useState("800");
  const [height, setHeight] = useState("450");
  const [bg, setBg] = useState("#E8E2D6");
  const [fg, setFg] = useState("#2A2723");
  const [label, setLabel] = useState("");
  const [format, setFormat] = useState<"png" | "svg">("png");

  const w = Math.max(16, Math.min(4096, Number(width) || 800));
  const h = Math.max(16, Math.min(4096, Number(height) || 450));
  const caption = label.trim() || `${w} × ${h}`;

  const svgMarkup = useMemo(
    () =>
      `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="${bg}"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="${fg}" font-family="system-ui,sans-serif" font-size="${Math.max(14, Math.round(Math.min(w, h) / 10))}" font-weight="700">${caption.replace(/[<>&"]/g, "")}</text></svg>`,
    [bg, caption, fg, h, w]
  );

  const handleDownload = () => {
    if (format === "svg") {
      const blob = new Blob([svgMarkup], { type: "image/svg+xml" });
      const u = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = u;
      a.download = `placeholder-${w}x${h}.svg`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(u), 1000);
      return;
    }

    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = fg;
    ctx.font = `700 ${Math.max(14, Math.round(Math.min(w, h) / 10))}px system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(caption, w / 2, h / 2);
    canvas.toBlob((blob) => {
      if (!blob) return;
      const u = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = u;
      a.download = `placeholder-${w}x${h}.png`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(u), 1000);
    }, "image/png");
  };

  const dataUri = `data:image/svg+xml;utf8,${encodeURIComponent(svgMarkup)}`;

  return (
    <CalcLayout
      inputs={
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <NumField label="Width (px)" value={width} onChange={setWidth} min={16} max={4096} />
            <NumField label="Height (px)" value={height} onChange={setHeight} min={16} max={4096} />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <label className="flex flex-col gap-1 text-[12px] font-semibold">
              Background <input aria-label="Background" type="color" value={bg} onChange={(e) => setBg(e.target.value)} className="h-9 w-full rounded border border-[var(--edge)]" />
            </label>
            <label className="flex flex-col gap-1 text-[12px] font-semibold">
              Text Color <input aria-label="Text Color" type="color" value={fg} onChange={(e) => setFg(e.target.value)} className="h-9 w-full rounded border border-[var(--edge)]" />
            </label>
          </div>
          <div>
            <label htmlFor="ph-text" className="text-[12px] font-semibold">Custom Label</label>
            <Input id="ph-text" value={label} onChange={(e) => setLabel(e.target.value)} placeholder={`${w} × ${h}`} />
          </div>
          <div className="flex items-center gap-2">
            <Select aria-label="Export format" value={format} onChange={(e) => setFormat(e.target.value as "png" | "svg")}>
              <option value="png">PNG Raster</option>
              <option value="svg">SVG Vector</option>
            </Select>
            <Button variant="primary" onClick={handleDownload}>
              <Download className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              Download {format.toUpperCase()}
            </Button>
          </div>
        </div>
      }
      results={
        <div className="card space-y-3 p-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={dataUri} alt={caption} className="max-h-72 w-full rounded border border-[var(--edge)] object-contain" />
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[12px] text-[var(--ink-3)]">{w}×{h} px</span>
            <CopyButton value={svgMarkup} label="Copy SVG" />
          </div>
        </div>
      }
      statusText={`Placeholder ${w}×${h} ready`}
    />
  );
}
