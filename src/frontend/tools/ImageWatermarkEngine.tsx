"use client";

import { Download, Sparkles } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Checkbox, Dropzone, Input, Slider, ToolActionBar, ToolPage, useSyncToolStatus } from "@frontend/workspace";
import { WorkbenchPane } from "@frontend/workspace/WorkbenchPane";
import { Button } from "@frontend/components/Button";
import { createSamplePngFile, useLoadedImage } from "@frontend/hooks/useLoadedImage";

export default function ImageWatermarkEngine({ initialFiles }: { initialFiles?: File[] }) {
  const { image, loadFiles } = useLoadedImage(initialFiles);
  const [text, setText] = useState("© getthisshitdone.com Confidential");
  const [opacity, setOpacity] = useState(32);
  const [fontSize, setFontSize] = useState(28);
  const [tiled, setTiled] = useState(true);
  const [color, setColor] = useState("#111111");
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!image || !canvasRef.current) return;
    const canvas = canvasRef.current;
    canvas.width = image.width;
    canvas.height = image.height;
    const ctx = canvas.getContext("2d")!;
    ctx.drawImage(image.element, 0, 0);

    ctx.save();
    ctx.globalAlpha = opacity / 100;
    ctx.fillStyle = color;
    ctx.font = `700 ${fontSize}px system-ui, sans-serif`;

    if (tiled) {
      ctx.rotate(-Math.PI / 6);
      const stepX = Math.max(180, text.length * fontSize * 0.72);
      const stepY = fontSize * 4;
      for (let y = -canvas.height; y < canvas.height * 2; y += stepY) {
        for (let x = -canvas.width; x < canvas.width * 2; x += stepX) {
          ctx.fillText(text, x, y);
        }
      }
    } else {
      ctx.textAlign = "right";
      ctx.fillText(text, canvas.width - 24, canvas.height - 24);
    }
    ctx.restore();
  }, [color, fontSize, image, opacity, text, tiled]);

  useSyncToolStatus(`Watermark (${tiled ? "Tiled" : "Corner"}, ${opacity}%)`, null, false);

  const exportPng = () => {
    canvasRef.current?.toBlob((b) => {
      if (!b) return;
      const u = URL.createObjectURL(b);
      const a = document.createElement("a");
      a.href = u;
      a.download = "watermarked.png";
      a.click();
      setTimeout(() => URL.revokeObjectURL(u), 1000);
    }, "image/png");
  };

  return (
    <ToolPage wide>
      <ToolActionBar>
        <div className="flex flex-wrap items-center gap-2">
          <Input aria-label="Watermark text" value={text} onChange={(e) => setText(e.target.value)} className="h-8 w-48 text-[12px]" />
          <input aria-label="Watermark color" type="color" value={color} onChange={(e) => setColor(e.target.value)} className="h-8 w-9 rounded border border-[var(--edge)]" />
          <div className="w-36"><Slider label={`Opacity (${opacity}%)`} value={opacity} min={5} max={90} onChange={setOpacity} /></div>
          <div className="w-32"><Slider label={`Size (${fontSize}px)`} value={fontSize} min={12} max={72} onChange={setFontSize} /></div>
          <Checkbox checked={tiled} onCheckedChange={setTiled} label="Diagonal grid" />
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
        <Dropzone onFiles={loadFiles} accept="image/*" title="Drop an image to apply a custom diagonal or corner watermark" badges={["PNG", "JPG"]} />
      ) : (
        <WorkbenchPane title="Watermarked Preview">
          <div className="flex justify-center bg-[var(--surface-2)] p-4">
            <canvas ref={canvasRef} className="max-h-[440px] max-w-full rounded border border-[var(--edge)]" />
          </div>
        </WorkbenchPane>
      )}
    </ToolPage>
  );
}
