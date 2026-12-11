"use client";

import { Download, Sparkles } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Dropzone, Select, Slider, ToolActionBar, ToolPage, useSyncToolStatus } from "@frontend/workspace";
import { WorkbenchPane } from "@frontend/workspace/WorkbenchPane";
import { Button } from "@frontend/components/Button";
import { createSamplePngFile, useLoadedImage } from "@frontend/hooks/useLoadedImage";
import type { ToolEngineProps } from "@backend/catalog/types";
import { applyImageEffect, type ImageEffectKind } from "@backend/processors/image-canvas";

const EFFECTS: Array<{ value: ImageEffectKind; label: string }> = [
  { value: "grayscale", label: "Grayscale" },
  { value: "sepia", label: "Sepia Tone" },
  { value: "invert", label: "Invert Colors" },
  { value: "duotone", label: "Duotone Indigo" },
  { value: "posterize", label: "Posterize" },
  { value: "threshold", label: "Threshold B&W" },
  { value: "emboss", label: "Emboss 3×3" },
  { value: "edges", label: "Edge Detection" },
  { value: "sketch", label: "Pencil Sketch" },
  { value: "halftone", label: "Halftone Dots" },
  { value: "pixelate", label: "Pixelate / Mosaic" },
  { value: "colorize", label: "Colorize" },
  { value: "vignette", label: "Vignette" },
  { value: "grain", label: "Film Grain" },
  { value: "blur", label: "Gaussian Blur" },
  { value: "sharpen", label: "Sharpen" },
  { value: "gamma", label: "Gamma Correction" },
  { value: "hue-saturation", label: "Vibrance / Boost" },
  { value: "solarize", label: "Solarize" },
];

export default function ImageEffectsEngine({ preset, initialFiles }: ToolEngineProps) {
  const { image, loadFiles } = useLoadedImage(initialFiles);
  const initEffect: ImageEffectKind =
    typeof preset?.effect === "string" && EFFECTS.some((e) => e.value === preset.effect)
      ? (preset.effect as ImageEffectKind)
      : "grayscale";

  const [effect, setEffect] = useState<ImageEffectKind>(initEffect);
  const [intensity, setIntensity] = useState(65);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!image || !canvasRef.current) return;
    const canvas = canvasRef.current;
    canvas.width = image.width;
    canvas.height = image.height;
    const ctx = canvas.getContext("2d")!;
    ctx.drawImage(image.element, 0, 0);
    applyImageEffect(ctx, canvas.width, canvas.height, effect, intensity);
  }, [effect, image, intensity]);

  useSyncToolStatus(`Effect: ${effect} (${intensity}%)`, null, false);

  const exportPng = () => {
    canvasRef.current?.toBlob((b) => {
      if (!b) return;
      const u = URL.createObjectURL(b);
      const a = document.createElement("a");
      a.href = u;
      a.download = `effect-${effect}.png`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(u), 1000);
    }, "image/png");
  };

  return (
    <ToolPage wide>
      <ToolActionBar>
        <div className="flex flex-wrap items-center gap-3">
          <Select aria-label="Image filter effect" value={effect} onChange={(e) => setEffect(e.target.value as ImageEffectKind)} className="h-8 w-48 text-[12px]">
            {EFFECTS.map((ef) => (
              <option key={ef.value} value={ef.value}>{ef.label}</option>
            ))}
          </Select>
          <div className="w-40"><Slider label={`Intensity (${intensity}%)`} value={intensity} min={5} max={100} onChange={setIntensity} /></div>
        </div>
        <div className="flex items-center gap-1.5">
          <Button size="sm" variant="secondary" onClick={() => void createSamplePngFile().then((f) => loadFiles([f]))}>
            <Sparkles className="h-3.5 w-3.5" /> Sample
          </Button>
          <Button size="sm" variant="primary" disabled={!image} onClick={exportPng}>
            <Download className="h-3.5 w-3.5" /> Export PNG
          </Button>
        </div>
      </ToolActionBar>

      {!image ? (
        <Dropzone onFiles={loadFiles} accept="image/*" title="Drop an image to apply pixel & shader effects" subtitle="Runs 100% locally using HTML5 Canvas ImageData kernels." badges={["19 Effects", "Instant PNG"]} />
      ) : (
        <WorkbenchPane title={`Filtered Preview (${effect})`}>
          <div className="flex min-h-[340px] items-center justify-center bg-[var(--surface-2)] p-4">
            <canvas ref={canvasRef} className="max-h-[460px] max-w-full rounded border border-[var(--edge)]" />
          </div>
        </WorkbenchPane>
      )}
    </ToolPage>
  );
}
