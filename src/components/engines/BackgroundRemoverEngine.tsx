"use client";

import { Download, Sparkles } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Dropzone, Select, Slider, ToolActionBar, ToolPage, useSyncToolStatus } from "@/components/tool";
import { WorkbenchPane } from "@/components/tool/WorkbenchPane";
import { Button } from "@/components/ui/Button";
import { createSamplePngFile, useLoadedImage } from "@/lib/hooks/useLoadedImage";
import type { ToolEngineProps } from "@/lib/registry/types";
import { removeBackgroundPixels } from "@/lib/tools/image-canvas";

export default function BackgroundRemoverEngine({ preset, initialFiles }: ToolEngineProps) {
  const { image, loadFiles } = useLoadedImage(initialFiles);
  const [mode, setMode] = useState<"white" | "chroma-green" | "corner-flood">(() =>
    preset?.mode === "chroma" ? "chroma-green" : preset?.mode === "global" ? "white" : "corner-flood"
  );
  const [tolerance, setTolerance] = useState(45);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!image || !canvasRef.current) return;
    const canvas = canvasRef.current;
    canvas.width = image.width;
    canvas.height = image.height;
    const ctx = canvas.getContext("2d")!;
    ctx.drawImage(image.element, 0, 0);
    const data = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const processed = removeBackgroundPixels(data, mode, tolerance);
    ctx.putImageData(processed, 0, 0);
  }, [image, mode, tolerance]);

  useSyncToolStatus(`Keying mode: ${mode} (tolerance ${tolerance})`, null, false);

  const exportPng = () => {
    canvasRef.current?.toBlob((b) => {
      if (!b) return;
      const u = URL.createObjectURL(b);
      const a = document.createElement("a");
      a.href = u;
      a.download = "transparent.png";
      a.click();
      setTimeout(() => URL.revokeObjectURL(u), 1000);
    }, "image/png");
  };

  return (
    <ToolPage wide>
      <ToolActionBar>
        <div className="flex flex-wrap items-center gap-3">
          <Select aria-label="Removal mode" value={mode} onChange={(e) => setMode(e.target.value as "white" | "chroma-green" | "corner-flood")} className="h-8 w-44 text-[12px]">
            <option value="corner-flood">Auto Edge Background</option>
            <option value="white">Remove White (#FFF)</option>
            <option value="chroma-green">Green Screen Chroma</option>
          </Select>
          <div className="w-40"><Slider label={`Tolerance (${tolerance})`} value={tolerance} min={5} max={140} onChange={setTolerance} /></div>
        </div>
        <div className="flex items-center gap-1.5">
          <Button size="sm" variant="secondary" onClick={() => void createSamplePngFile().then((f) => loadFiles([f]))}>
            <Sparkles className="h-3.5 w-3.5" /> Sample
          </Button>
          <Button size="sm" variant="primary" disabled={!image} onClick={exportPng}>
            <Download className="h-3.5 w-3.5" /> Export Transparent PNG
          </Button>
        </div>
      </ToolActionBar>

      {!image ? (
        <Dropzone onFiles={loadFiles} accept="image/*" title="Drop image, signature, or green-screen photo" subtitle="Removes background pixels cleanly into a transparent PNG alpha channel locally." badges={["Transparent PNG", "Offline"]} />
      ) : (
        <WorkbenchPane title="Transparent Alpha Preview">
          <div
            className="flex min-h-[340px] items-center justify-center p-4"
            style={{ backgroundImage: "repeating-conic-gradient(#d8d4cb 0% 25%, #f4f0e8 0% 50%)", backgroundSize: "20px 20px" }}
          >
            <canvas ref={canvasRef} className="max-h-[440px] max-w-full border border-[var(--edge)]" />
          </div>
        </WorkbenchPane>
      )}
    </ToolPage>
  );
}
