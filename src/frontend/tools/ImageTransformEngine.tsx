"use client";

import { Download, RotateCw, Sparkles } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Checkbox, Dropzone, Slider, ToolActionBar, ToolPage, useSyncToolStatus } from "@frontend/workspace";
import { WorkbenchPane } from "@frontend/workspace/WorkbenchPane";
import { Button } from "@frontend/components/Button";
import { createSamplePngFile, useLoadedImage } from "@frontend/hooks/useLoadedImage";
import type { ToolEngineProps } from "@backend/catalog/types";

export default function ImageTransformEngine({ preset, initialFiles }: ToolEngineProps) {
  const { image, loadFiles } = useLoadedImage(initialFiles);
  const [rotation, setRotation] = useState(0);
  const [flipH, setFlipH] = useState(() => preset?.flip === "h");
  const [flipV, setFlipV] = useState(false);
  const [circleCrop, setCircleCrop] = useState(() => preset?.shape === "circle");
  const [cornerRadius, setCornerRadius] = useState(() => (preset?.focus === "round" ? 36 : 0));
  const [borderPx, setBorderPx] = useState(() => (preset?.focus === "frame" ? 20 : 0));
  const [borderColor, setBorderColor] = useState("#161513");
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!image || !canvasRef.current) return;
    const swapped = rotation % 180 !== 0;
    const baseW = swapped ? image.height : image.width;
    const baseH = swapped ? image.width : image.height;
    const w = baseW + borderPx * 2;
    const h = baseH + borderPx * 2;

    const canvas = canvasRef.current;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d")!;

    if (borderPx > 0 && !circleCrop) {
      ctx.fillStyle = borderColor;
      ctx.fillRect(0, 0, w, h);
    }

    ctx.save();
    ctx.beginPath();
    if (circleCrop) {
      const r = Math.min(baseW, baseH) / 2;
      ctx.arc(w / 2, h / 2, r, 0, Math.PI * 2);
    } else if (cornerRadius > 0) {
      ctx.roundRect(borderPx, borderPx, baseW, baseH, cornerRadius);
    } else {
      ctx.rect(borderPx, borderPx, baseW, baseH);
    }
    ctx.clip();

    ctx.translate(w / 2, h / 2);
    ctx.rotate((rotation * Math.PI) / 180);
    ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
    ctx.drawImage(image.element, -image.width / 2, -image.height / 2);
    ctx.restore();
  }, [borderColor, borderPx, circleCrop, cornerRadius, flipH, flipV, image, rotation]);

  useSyncToolStatus(image ? `${image.width}×${image.height} transformed` : "Drop image to transform", null, false);

  const exportPng = () => {
    canvasRef.current?.toBlob((b) => {
      if (!b) return;
      const u = URL.createObjectURL(b);
      const a = document.createElement("a");
      a.href = u;
      a.download = "transformed-image.png";
      a.click();
      setTimeout(() => URL.revokeObjectURL(u), 1000);
    }, "image/png");
  };

  return (
    <ToolPage wide>
      <ToolActionBar>
        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm" variant="secondary" onClick={() => setRotation((r) => (r + 90) % 360)}>
            <RotateCw className="h-3.5 w-3.5" /> Rotate 90°
          </Button>
          <Checkbox checked={flipH} onCheckedChange={setFlipH} label="Flip H" />
          <Checkbox checked={flipV} onCheckedChange={setFlipV} label="Flip V" />
          <Checkbox checked={circleCrop} onCheckedChange={setCircleCrop} label="Circle mask" />
        </div>
        <div className="flex items-center gap-1.5">
          <Button size="sm" variant="secondary" onClick={() => void createSamplePngFile().then((f) => loadFiles([f]))}>
            <Sparkles className="h-3.5 w-3.5" /> Sample
          </Button>
          <Button size="sm" variant="primary" disabled={!image} onClick={exportPng}>
            <Download className="h-3.5 w-3.5" /> Download PNG
          </Button>
        </div>
      </ToolActionBar>

      {!image ? (
        <Dropzone onFiles={loadFiles} accept="image/*" title="Drop an image to rotate, flip, round corners, or circle-crop" badges={["PNG", "JPG", "WebP"]} />
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="card space-y-4 p-4 lg:col-span-4">
            <Slider label={`Corner Radius (${cornerRadius}px)`} value={cornerRadius} min={0} max={200} onChange={setCornerRadius} />
            <Slider label={`Border Width (${borderPx}px)`} value={borderPx} min={0} max={80} onChange={setBorderPx} />
            <label className="flex items-center justify-between text-[12px] font-semibold">
              Border Color
              <input aria-label="Border color" type="color" value={borderColor} onChange={(e) => setBorderColor(e.target.value)} className="h-8 w-10 rounded border border-[var(--edge)]" />
            </label>
          </div>
          <WorkbenchPane title="Transformed Canvas" className="lg:col-span-8">
            <div className="flex min-h-[320px] items-center justify-center bg-[var(--surface-2)] p-4">
              <canvas ref={canvasRef} className="max-h-[420px] max-w-full border border-[var(--edge)]" />
            </div>
          </WorkbenchPane>
        </div>
      )}
    </ToolPage>
  );
}
