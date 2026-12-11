"use client";

import { Download, Sparkles } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Dropzone, Input, Slider, ToolActionBar, ToolPage, useSyncToolStatus } from "@frontend/workspace";
import { WorkbenchPane } from "@frontend/workspace/WorkbenchPane";
import { Button } from "@frontend/components/Button";
import { createSamplePngFile, useLoadedImage } from "@frontend/hooks/useLoadedImage";

export default function ImageCaptionEngine({ initialFiles }: { initialFiles?: File[] }) {
  const { image, loadFiles } = useLoadedImage(initialFiles);
  const [topText, setTopText] = useState("WHEN YOUR TOOLS");
  const [bottomText, setBottomText] = useState("RUN 100% LOCALLY");
  const [fontSize, setFontSize] = useState(42);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!image || !canvasRef.current) return;
    const canvas = canvasRef.current;
    canvas.width = image.width;
    canvas.height = image.height;
    const ctx = canvas.getContext("2d")!;
    ctx.drawImage(image.element, 0, 0);

    ctx.font = `900 ${fontSize}px Impact, 'Arial Black', sans-serif`;
    ctx.textAlign = "center";
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = "#111111";
    ctx.lineWidth = Math.max(2, Math.round(fontSize / 10));
    ctx.lineJoin = "round";

    if (topText.trim()) {
      ctx.strokeText(topText, canvas.width / 2, fontSize + 18, canvas.width - 32);
      ctx.fillText(topText, canvas.width / 2, fontSize + 18, canvas.width - 32);
    }
    if (bottomText.trim()) {
      ctx.strokeText(bottomText, canvas.width / 2, canvas.height - 22, canvas.width - 32);
      ctx.fillText(bottomText, canvas.width / 2, canvas.height - 22, canvas.width - 32);
    }
  }, [bottomText, fontSize, image, topText]);

  useSyncToolStatus(image ? `${image.width}×${image.height} captioned` : "Drop image to caption", null, false);

  const exportPng = () => {
    canvasRef.current?.toBlob((b) => {
      if (!b) return;
      const u = URL.createObjectURL(b);
      const a = document.createElement("a");
      a.href = u;
      a.download = "captioned.png";
      a.click();
      setTimeout(() => URL.revokeObjectURL(u), 1000);
    }, "image/png");
  };

  return (
    <ToolPage wide>
      <ToolActionBar>
        <div className="flex flex-wrap items-center gap-2">
          <Input aria-label="Top caption" value={topText} onChange={(e) => setTopText(e.target.value)} placeholder="Top caption" className="h-8 w-44 text-[12px]" />
          <Input aria-label="Bottom caption" value={bottomText} onChange={(e) => setBottomText(e.target.value)} placeholder="Bottom caption" className="h-8 w-44 text-[12px]" />
          <div className="w-36"><Slider label={`Size (${fontSize}px)`} value={fontSize} min={16} max={96} onChange={setFontSize} /></div>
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
        <Dropzone onFiles={loadFiles} accept="image/*" title="Drop image to add meme / headline captions" badges={["PNG", "JPG"]} />
      ) : (
        <WorkbenchPane title="Captioned Image">
          <div className="flex justify-center bg-[var(--surface-2)] p-4">
            <canvas ref={canvasRef} className="max-h-[440px] max-w-full rounded border border-[var(--edge)]" />
          </div>
        </WorkbenchPane>
      )}
    </ToolPage>
  );
}
