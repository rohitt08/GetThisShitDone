"use client";

import { Download, Sparkles } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Dropzone, Select, ToolActionBar, ToolPage, useSyncToolStatus } from "@frontend/workspace";
import { WorkbenchPane } from "@frontend/workspace/WorkbenchPane";
import { Button } from "@frontend/components/Button";
import { createSamplePngFile, useLoadedImage } from "@frontend/hooks/useLoadedImage";
import { simulateColorBlindness, type ColorBlindnessType } from "@backend/processors/image-canvas";

export default function ColorBlindnessSimulatorEngine({ initialFiles }: { initialFiles?: File[] }) {
  const { image, loadFiles } = useLoadedImage(initialFiles);
  const [simType, setSimType] = useState<ColorBlindnessType>("deuteranopia");
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!image || !canvasRef.current) return;
    const canvas = canvasRef.current;
    canvas.width = image.width;
    canvas.height = image.height;
    const ctx = canvas.getContext("2d")!;
    ctx.drawImage(image.element, 0, 0);
    const data = ctx.getImageData(0, 0, canvas.width, canvas.height);
    ctx.putImageData(simulateColorBlindness(data, simType), 0, 0);
  }, [image, simType]);

  useSyncToolStatus(`Simulation: ${simType}`, null, false);

  const exportPng = () => {
    canvasRef.current?.toBlob((b) => {
      if (!b) return;
      const u = URL.createObjectURL(b);
      const a = document.createElement("a");
      a.href = u;
      a.download = `cb-${simType}.png`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(u), 1000);
    }, "image/png");
  };

  return (
    <ToolPage wide>
      <ToolActionBar>
        <Select aria-label="Color blindness mode" value={simType} onChange={(e) => setSimType(e.target.value as ColorBlindnessType)} className="h-8 w-52 text-[12px]">
          <option value="deuteranopia">Deuteranopia (Green-weak)</option>
          <option value="protanopia">Protanopia (Red-weak)</option>
          <option value="tritanopia">Tritanopia (Blue-yellow)</option>
          <option value="achromatopsia">Achromatopsia (Monochrome)</option>
          <option value="normal">Normal Vision</option>
        </Select>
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
        <Dropzone onFiles={loadFiles} accept="image/*" title="Drop any UI screenshot or photo to test colorblind accessibility" badges={["Protanopia", "Deuteranopia", "Tritanopia"]} />
      ) : (
        <WorkbenchPane title={`Simulated Vision (${simType})`}>
          <div className="flex justify-center bg-[var(--surface-2)] p-4">
            <canvas ref={canvasRef} className="max-h-[460px] max-w-full rounded border border-[var(--edge)]" />
          </div>
        </WorkbenchPane>
      )}
    </ToolPage>
  );
}
