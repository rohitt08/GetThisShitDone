"use client";

import { Download, Sparkles } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Dropzone, NumField, ToolActionBar, ToolPage, useSyncToolStatus } from "@frontend/workspace";
import { WorkbenchPane } from "@frontend/workspace/WorkbenchPane";
import { Button } from "@frontend/components/Button";
import { createSamplePngFile, loadImageFile, type LoadedImageInfo } from "@frontend/hooks/useLoadedImage";

export default function ContactSheetEngine({ initialFiles }: { initialFiles?: File[] }) {
  const [images, setImages] = useState<LoadedImageInfo[]>([]);
  const [cols, setCols] = useState("4");
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const addFiles = async (files: File[]) => {
    const next: LoadedImageInfo[] = [];
    for (const f of files) {
      if (f.type.startsWith("image/")) next.push(await loadImageFile(f));
    }
    setImages((p) => [...p, ...next]);
  };

  useEffect(() => {
    if (initialFiles && initialFiles.length > 0) void addFiles(initialFiles);
  }, [initialFiles]);

  useEffect(() => {
    if (images.length === 0 || !canvasRef.current) return;
    const cCount = Math.max(1, Math.min(8, Number(cols) || 4));
    const rCount = Math.ceil(images.length / cCount);
    const cellW = 240;
    const cellH = 180;
    const pad = 20;
    const canvas = canvasRef.current;
    canvas.width = cCount * (cellW + pad) + pad;
    canvas.height = rCount * (cellH + pad) + pad + 40;
    const ctx = canvas.getContext("2d")!;

    ctx.fillStyle = "#fffdf8";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#161513";
    ctx.font = "700 15px monospace";
    ctx.fillText(`GETTHISSHITDONE CONTACT SHEET (${images.length} IMAGES)`, pad, 28);

    images.forEach((im, idx) => {
      const c = idx % cCount;
      const r = Math.floor(idx / cCount);
      const x = pad + c * (cellW + pad);
      const y = 44 + pad + r * (cellH + pad);
      const scale = Math.min(cellW / im.width, (cellH - 24) / im.height);
      const dw = im.width * scale;
      const dh = im.height * scale;
      ctx.drawImage(im.element, x + (cellW - dw) / 2, y, dw, dh);
      ctx.fillStyle = "#4d4943";
      ctx.font = "500 11px monospace";
      ctx.fillText(im.file.name.slice(0, 26), x, y + cellH - 8);
    });
  }, [cols, images]);

  useSyncToolStatus(`${images.length} images on contact sheet`, null, false);

  const exportPng = () => {
    canvasRef.current?.toBlob((b) => {
      if (!b) return;
      const u = URL.createObjectURL(b);
      const a = document.createElement("a");
      a.href = u;
      a.download = "contact-sheet.png";
      a.click();
      setTimeout(() => URL.revokeObjectURL(u), 1000);
    }, "image/png");
  };

  return (
    <ToolPage wide>
      <ToolActionBar>
        <div className="w-28"><NumField label="Columns" value={cols} onChange={setCols} min={1} max={8} /></div>
        <div className="flex items-center gap-1.5">
          <Button size="sm" variant="secondary" onClick={async () => addFiles([await createSamplePngFile("p1.png"), await createSamplePngFile("p2.png"), await createSamplePngFile("p3.png"), await createSamplePngFile("p4.png")])}>
            <Sparkles className="h-3.5 w-3.5" /> Sample Grid
          </Button>
          <Button size="sm" variant="primary" disabled={images.length === 0} onClick={exportPng}>
            <Download className="h-3.5 w-3.5" /> Download PNG
          </Button>
        </div>
      </ToolActionBar>

      <Dropzone onFiles={addFiles} multiple accept="image/*" title="Drop multiple photos to build a labeled contact sheet grid" badges={["Multi-photo", "Labels", "PNG"]} />

      {images.length > 0 ? (
        <WorkbenchPane title="Contact Sheet">
          <div className="flex justify-center overflow-auto bg-[var(--surface-2)] p-4">
            <canvas ref={canvasRef} className="max-w-full border border-[var(--edge)]" />
          </div>
        </WorkbenchPane>
      ) : null}
    </ToolPage>
  );
}
