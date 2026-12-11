"use client";

import { Download, Sparkles } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Dropzone, NumField, SegmentedControl, ToolActionBar, ToolPage, useSyncToolStatus } from "@frontend/workspace";
import { WorkbenchPane } from "@frontend/workspace/WorkbenchPane";
import { Button } from "@frontend/components/Button";
import { createSamplePngFile, loadImageFile, type LoadedImageInfo } from "@frontend/hooks/useLoadedImage";
import type { ToolEngineProps } from "@backend/catalog/types";

export default function ImageCombineEngine({ preset, initialFiles }: ToolEngineProps) {
  const [images, setImages] = useState<LoadedImageInfo[]>([]);
  const [direction, setDirection] = useState<"vertical" | "horizontal">(() =>
    preset?.direction === "horizontal" ? "horizontal" : "vertical"
  );
  const [gap, setGap] = useState("12");
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const addFiles = async (files: File[]) => {
    const loaded: LoadedImageInfo[] = [];
    for (const f of files) {
      if (!f.type.startsWith("image/")) continue;
      loaded.push(await loadImageFile(f));
    }
    setImages((prev) => [...prev, ...loaded]);
  };

  useEffect(() => {
    if (initialFiles && initialFiles.length > 0) void addFiles(initialFiles);
  }, [initialFiles]);

  useEffect(() => {
    if (images.length === 0 || !canvasRef.current) return;
    const g = Math.max(0, Number(gap) || 0);
    const canvas = canvasRef.current;

    if (direction === "vertical") {
      canvas.width = Math.max(...images.map((im) => im.width));
      canvas.height = images.reduce((s, im) => s + im.height, 0) + g * Math.max(0, images.length - 1);
      const ctx = canvas.getContext("2d")!;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      let y = 0;
      for (const im of images) {
        ctx.drawImage(im.element, 0, y);
        y += im.height + g;
      }
    } else {
      canvas.width = images.reduce((s, im) => s + im.width, 0) + g * Math.max(0, images.length - 1);
      canvas.height = Math.max(...images.map((im) => im.height));
      const ctx = canvas.getContext("2d")!;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      let x = 0;
      for (const im of images) {
        ctx.drawImage(im.element, x, 0);
        x += im.width + g;
      }
    }
  }, [direction, gap, images]);

  useSyncToolStatus(`${images.length} images stitched (${direction})`, null, false);

  const exportPng = () => {
    canvasRef.current?.toBlob((b) => {
      if (!b) return;
      const u = URL.createObjectURL(b);
      const a = document.createElement("a");
      a.href = u;
      a.download = `stitched-${direction}.png`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(u), 1000);
    }, "image/png");
  };

  return (
    <ToolPage wide>
      <ToolActionBar>
        <div className="flex flex-wrap items-center gap-3">
          <SegmentedControl
            ariaLabel="Stitch direction"
            options={[{ value: "vertical", label: "Vertical Stitch" }, { value: "horizontal", label: "Horizontal Stitch" }]}
            value={direction}
            onChange={setDirection}
          />
          <div className="w-28"><NumField label="Gap (px)" value={gap} onChange={setGap} min={0} max={120} /></div>
        </div>
        <div className="flex items-center gap-1.5">
          <Button size="sm" variant="secondary" onClick={async () => {
            const f1 = await createSamplePngFile("shot-1.png", 480, 260);
            const f2 = await createSamplePngFile("shot-2.png", 480, 260);
            await addFiles([f1, f2]);
          }}>
            <Sparkles className="h-3.5 w-3.5" /> Sample Pair
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setImages([])} disabled={images.length === 0}>Clear</Button>
          <Button size="sm" variant="primary" disabled={images.length === 0} onClick={exportPng}>
            <Download className="h-3.5 w-3.5" /> Export PNG
          </Button>
        </div>
      </ToolActionBar>

      <Dropzone onFiles={addFiles} multiple accept="image/*" title={images.length > 0 ? `${images.length} images stitched (drop more to append)` : "Drop multiple images to stitch together"} badges={["PNG", "JPG", "WebP"]} />

      {images.length > 0 ? (
        <WorkbenchPane title="Stitched Result">
          <div className="flex max-h-[480px] justify-center overflow-auto bg-[var(--surface-2)] p-4">
            <canvas ref={canvasRef} className="max-w-full border border-[var(--edge)]" />
          </div>
        </WorkbenchPane>
      ) : null}
    </ToolPage>
  );
}
