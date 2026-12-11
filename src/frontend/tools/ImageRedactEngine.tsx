"use client";

import { Download, Sparkles, Trash2 } from "lucide-react";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { Dropzone, SegmentedControl, ToolActionBar, ToolPage, useSyncToolStatus } from "@frontend/workspace";
import { WorkbenchPane } from "@frontend/workspace/WorkbenchPane";
import { Button } from "@frontend/components/Button";
import { createSamplePngFile, useLoadedImage } from "@frontend/hooks/useLoadedImage";
import type { ToolEngineProps } from "@backend/catalog/types";

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

export default function ImageRedactEngine({ preset, initialFiles }: ToolEngineProps) {
  const { image, loadFiles } = useLoadedImage(initialFiles);
  const [mode, setMode] = useState<"blackout" | "pixelate">(() =>
    preset?.tool === "pixelate" ? "pixelate" : "blackout"
  );
  const [boxes, setBoxes] = useState<Box[]>([]);
  const [dragStart, setDragStart] = useState<{ x: number; y: number } | null>(null);
  const [dragNow, setDragNow] = useState<{ x: number; y: number } | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!image || !canvasRef.current) return;
    const canvas = canvasRef.current;
    canvas.width = image.width;
    canvas.height = image.height;
    const ctx = canvas.getContext("2d")!;
    ctx.drawImage(image.element, 0, 0);

    const drawBoxes = [...boxes];
    if (dragStart && dragNow) {
      drawBoxes.push({
        x: Math.min(dragStart.x, dragNow.x),
        y: Math.min(dragStart.y, dragNow.y),
        w: Math.abs(dragNow.x - dragStart.x),
        h: Math.abs(dragNow.y - dragStart.y),
      });
    }

    for (const box of drawBoxes) {
      if (box.w < 2 || box.h < 2) continue;
      if (mode === "blackout") {
        ctx.fillStyle = "#111111";
        ctx.fillRect(box.x, box.y, box.w, box.h);
      } else {
        const block = Math.max(8, Math.round(Math.min(box.w, box.h) / 5));
        const region = ctx.getImageData(box.x, box.y, box.w, box.h);
        for (let py = 0; py < box.h; py += block) {
          for (let px = 0; px < box.w; px += block) {
            const idx = (py * box.w + px) * 4;
            ctx.fillStyle = `rgb(${region.data[idx]},${region.data[idx + 1]},${region.data[idx + 2]})`;
            ctx.fillRect(box.x + px, box.y + py, block, block);
          }
        }
      }
    }
  }, [boxes, dragNow, dragStart, image, mode]);

  const toCanvasCoords = (ev: MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: Math.round(((ev.clientX - rect.left) / rect.width) * canvas.width),
      y: Math.round(((ev.clientY - rect.top) / rect.height) * canvas.height),
    };
  };

  useSyncToolStatus(`${boxes.length} redacted regions (${mode})`, null, false);

  const exportPng = () => {
    canvasRef.current?.toBlob((b) => {
      if (!b) return;
      const u = URL.createObjectURL(b);
      const a = document.createElement("a");
      a.href = u;
      a.download = "redacted.png";
      a.click();
      setTimeout(() => URL.revokeObjectURL(u), 1000);
    }, "image/png");
  };

  return (
    <ToolPage wide>
      <ToolActionBar>
        <SegmentedControl
          ariaLabel="Redaction style"
          options={[{ value: "blackout", label: "Solid Redact" }, { value: "pixelate", label: "Blur / Pixelate" }]}
          value={mode}
          onChange={setMode}
        />
        <div className="flex items-center gap-1.5">
          <Button size="sm" variant="secondary" onClick={() => void createSamplePngFile().then((f) => { setBoxes([]); return loadFiles([f]); })}>
            <Sparkles className="h-3.5 w-3.5" /> Sample
          </Button>
          <Button size="sm" variant="ghost" disabled={boxes.length === 0} onClick={() => setBoxes([])}>
            <Trash2 className="h-3.5 w-3.5" /> Undo All
          </Button>
          <Button size="sm" variant="primary" disabled={!image} onClick={exportPng}>
            <Download className="h-3.5 w-3.5" /> Export Permanently Redacted PNG
          </Button>
        </div>
      </ToolActionBar>

      {!image ? (
        <Dropzone onFiles={loadFiles} accept="image/*" title="Drop an image, then drag rectangles over sensitive text or faces" badges={["Flattened PNG", "Permanent"]} />
      ) : (
        <WorkbenchPane title="Drag on Canvas to Redact Regions">
          <div className="flex justify-center bg-[var(--surface-2)] p-4">
            <canvas
              ref={canvasRef}
              onMouseDown={(e) => { const p = toCanvasCoords(e); setDragStart(p); setDragNow(p); }}
              onMouseMove={(e) => { if (dragStart) setDragNow(toCanvasCoords(e)); }}
              onMouseUp={() => {
                if (dragStart && dragNow) {
                  const box = {
                    x: Math.min(dragStart.x, dragNow.x),
                    y: Math.min(dragStart.y, dragNow.y),
                    w: Math.abs(dragNow.x - dragStart.x),
                    h: Math.abs(dragNow.y - dragStart.y),
                  };
                  if (box.w >= 4 && box.h >= 4) setBoxes((b) => [...b, box]);
                }
                setDragStart(null);
                setDragNow(null);
              }}
              className="max-h-[460px] max-w-full cursor-crosshair border border-[var(--edge)]"
            />
          </div>
        </WorkbenchPane>
      )}
    </ToolPage>
  );
}
