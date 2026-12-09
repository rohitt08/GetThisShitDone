"use client";

import { Download, FlipHorizontal, FlipVertical, RotateCcw, RotateCw, Sparkles } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Dropzone, Slider, ToolActionBar, ToolErrorBanner, ToolPage, useSyncToolStatus } from "@/components/tool";
import { WorkbenchPane } from "@/components/tool/WorkbenchPane";
import { Button } from "@/components/ui/Button";
import { downloadBlob } from "@/lib/file/clipboard";
import { createSamplePngFile, useLoadedImage } from "@/lib/hooks/useLoadedImage";
import type { ToolEngineProps } from "@/lib/registry/types";

function applyFallbackColorMatrix(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  brightnessPct: number,
  contrastPct: number,
  saturatePct: number
) {
  const imgData = ctx.getImageData(0, 0, w, h);
  const d = imgData.data;
  const bMul = brightnessPct / 100;
  const cMul = contrastPct / 100;
  const sMul = saturatePct / 100;

  for (let i = 0; i < d.length; i += 4) {
    let r = d[i]! * bMul;
    let g = d[i + 1]! * bMul;
    let b = d[i + 2]! * bMul;

    r = (r - 128) * cMul + 128;
    g = (g - 128) * cMul + 128;
    b = (b - 128) * cMul + 128;

    const luma = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    r = luma + (r - luma) * sMul;
    g = luma + (g - luma) * sMul;
    b = luma + (b - luma) * sMul;

    d[i] = Math.max(0, Math.min(255, Math.round(r)));
    d[i + 1] = Math.max(0, Math.min(255, Math.round(g)));
    d[i + 2] = Math.max(0, Math.min(255, Math.round(b)));
  }
  ctx.putImageData(imgData, 0, 0);
}

export default function PhotoEditorEngine({ initialFiles }: ToolEngineProps) {
  const { image, error, loadFiles, clear } = useLoadedImage(initialFiles);
  const [rotation, setRotation] = useState(0);
  const [flipH, setFlipH] = useState(false);
  const [flipV, setFlipV] = useState(false);
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [saturate, setSaturate] = useState(100);
  const [blur, setBlur] = useState(0);
  const [cropX, setCropX] = useState(0);
  const [cropY, setCropY] = useState(0);
  const [cropW, setCropW] = useState(100);
  const [cropH, setCropH] = useState(100);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!image || !canvasRef.current) return;
    const rafId = requestAnimationFrame(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const el = image.element;
      const sx = Math.round((image.width * cropX) / 100);
      const sy = Math.round((image.height * cropY) / 100);
      const sw = Math.max(1, Math.round((image.width * cropW) / 100));
      const sh = Math.max(1, Math.round((image.height * cropH) / 100));

      const swapped = rotation % 180 !== 0;
      const cw = swapped ? sh : sw;
      const ch = swapped ? sw : sh;
      canvas.width = cw;
      canvas.height = ch;
      const ctx = canvas.getContext("2d")!;
      const supportsFilter = "filter" in ctx;

      ctx.save();
      if (supportsFilter) {
        ctx.filter = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturate}%) blur(${blur}px)`;
      }
      ctx.translate(cw / 2, ch / 2);
      ctx.rotate((rotation * Math.PI) / 180);
      ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
      ctx.drawImage(el, sx, sy, sw, sh, -sw / 2, -sh / 2, sw, sh);
      ctx.restore();

      if (!supportsFilter && (brightness !== 100 || contrast !== 100 || saturate !== 100)) {
        applyFallbackColorMatrix(ctx, cw, ch, brightness, contrast, saturate);
      }
    });
    return () => cancelAnimationFrame(rafId);
  }, [blur, brightness, contrast, cropH, cropW, cropX, cropY, flipH, flipV, image, rotation, saturate]);

  useSyncToolStatus(image ? `${image.width}×${image.height} · ${rotation}°` : "Drop image to edit", error, false);

  const exportPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.toBlob((blob) => {
      if (blob) downloadBlob(blob, "edited-photo.png");
    }, "image/png");
  };

  return (
    <ToolPage wide>
      <ToolActionBar>
        <div className="flex flex-wrap items-center gap-1.5">
          <Button size="sm" variant="secondary" onClick={() => void createSamplePngFile().then((f) => loadFiles([f]))}>
            <Sparkles className="h-3.5 w-3.5" /> Sample
          </Button>
          <Button size="sm" variant="secondary" disabled={!image} onClick={() => setRotation((r) => (r - 90 + 360) % 360)}>
            <RotateCcw className="h-3.5 w-3.5" /> -90°
          </Button>
          <Button size="sm" variant="secondary" disabled={!image} onClick={() => setRotation((r) => (r + 90) % 360)}>
            <RotateCw className="h-3.5 w-3.5" /> +90°
          </Button>
          <Button size="sm" variant="secondary" disabled={!image} onClick={() => setFlipH((f) => !f)}>
            <FlipHorizontal className="h-3.5 w-3.5" /> Flip H
          </Button>
          <Button size="sm" variant="secondary" disabled={!image} onClick={() => setFlipV((f) => !f)}>
            <FlipVertical className="h-3.5 w-3.5" /> Flip V
          </Button>
        </div>
        <div className="flex items-center gap-1.5">
          <Button size="sm" variant="ghost" disabled={!image} onClick={() => { setRotation(0); setFlipH(false); setFlipV(false); setBrightness(100); setContrast(100); setSaturate(100); setBlur(0); setCropX(0); setCropY(0); setCropW(100); setCropH(100); }}>
            Reset
          </Button>
          <Button size="sm" variant="ghost" disabled={!image} onClick={clear}>Clear</Button>
          <Button size="sm" variant="primary" disabled={!image} onClick={exportPng}>
            <Download className="h-3.5 w-3.5" /> Export PNG
          </Button>
        </div>
      </ToolActionBar>

      <ToolErrorBanner error={error} />

      {!image ? (
        <Dropzone onFiles={loadFiles} accept="image/*" title="Drop an image into Photo Editor" subtitle="Crop, rotate, flip, and adjust filters locally in Canvas." badges={["PNG", "JPG", "WebP", "AVIF"]} />
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="card space-y-3 p-4 lg:col-span-4">
            <Slider label={`Brightness (${brightness}%)`} value={brightness} min={20} max={200} onChange={setBrightness} />
            <Slider label={`Contrast (${contrast}%)`} value={contrast} min={20} max={200} onChange={setContrast} />
            <Slider label={`Saturation (${saturate}%)`} value={saturate} min={0} max={200} onChange={setSaturate} />
            <Slider label={`Blur (${blur}px)`} value={blur} min={0} max={20} onChange={setBlur} />
            <Slider label={`Crop X (${cropX}%)`} value={cropX} min={0} max={80} onChange={setCropX} />
            <Slider label={`Crop Y (${cropY}%)`} value={cropY} min={0} max={80} onChange={setCropY} />
            <Slider label={`Crop Width (${cropW}%)`} value={cropW} min={10} max={100 - cropX} onChange={setCropW} />
            <Slider label={`Crop Height (${cropH}%)`} value={cropH} min={10} max={100 - cropY} onChange={setCropH} />
          </div>
          <WorkbenchPane title="Live Canvas" className="lg:col-span-8">
            <div className="flex min-h-[340px] items-center justify-center bg-[var(--surface-2)] p-4">
              <canvas ref={canvasRef} className="max-h-[460px] max-w-full border border-[var(--edge)] shadow-[var(--sh-sm)]" />
            </div>
          </WorkbenchPane>
        </div>
      )}
    </ToolPage>
  );
}
