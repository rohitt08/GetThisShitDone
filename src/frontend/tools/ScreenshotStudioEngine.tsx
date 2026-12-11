"use client";

import { Download, Sparkles } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Dropzone, Input, Select, Slider, ToolActionBar, ToolPage, useSyncToolStatus } from "@frontend/workspace";
import { WorkbenchPane } from "@frontend/workspace/WorkbenchPane";
import { Button } from "@frontend/components/Button";
import { createSamplePngFile, useLoadedImage } from "@frontend/hooks/useLoadedImage";
import type { ToolEngineProps } from "@backend/catalog/types";

type MockupFrame = "macos" | "browser" | "windows" | "phone" | "laptop" | "none";

export default function ScreenshotStudioEngine({ preset, initialFiles }: ToolEngineProps) {
  const { image, loadFiles } = useLoadedImage(initialFiles);
  const initFrame = typeof preset?.frame === "string" ? (preset.frame as MockupFrame) : "macos";
  const [frame, setFrame] = useState<MockupFrame>(initFrame);
  const [urlText, setUrlText] = useState("getthisshitdone.com/developer");
  const [padding, setPadding] = useState(56);
  const [radius, setRadius] = useState(14);
  const [gradStart, setGradStart] = useState("#4D6FFF");
  const [gradEnd, setGradEnd] = useState("#FFD84D");
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!image || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const barH = frame === "none" || frame === "phone" ? 0 : 40;
    const winW = image.width;
    const winH = image.height + barH;
    const totalW = winW + padding * 2;
    const totalH = winH + padding * 2;

    canvas.width = totalW;
    canvas.height = totalH;
    const ctx = canvas.getContext("2d")!;

    const grad = ctx.createLinearGradient(0, 0, totalW, totalH);
    grad.addColorStop(0, gradStart);
    grad.addColorStop(1, gradEnd);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, totalW, totalH);

    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.32)";
    ctx.shadowBlur = 32;
    ctx.shadowOffsetY = 14;
    ctx.fillStyle = frame === "windows" ? "#f3f4f6" : "#1e1e1e";
    ctx.beginPath();
    ctx.roundRect(padding, padding, winW, winH, radius);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(padding, padding, winW, winH, radius);
    ctx.clip();

    if (barH > 0) {
      ctx.fillStyle = frame === "windows" ? "#e5e7eb" : "#2b2a27";
      ctx.fillRect(padding, padding, winW, barH);
      if (frame === "macos" || frame === "browser" || frame === "laptop") {
        ["#ff5f56", "#ffbd2e", "#27c93f"].forEach((c, idx) => {
          ctx.fillStyle = c;
          ctx.beginPath();
          ctx.arc(padding + 20 + idx * 18, padding + barH / 2, 6, 0, Math.PI * 2);
          ctx.fill();
        });
      }
      if (frame === "browser" && urlText) {
        ctx.fillStyle = "rgba(255,255,255,0.12)";
        ctx.beginPath();
        ctx.roundRect(padding + 85, padding + 8, Math.min(360, winW - 120), 24, 6);
        ctx.fill();
        ctx.fillStyle = "#e5e7eb";
        ctx.font = "500 12px monospace";
        ctx.fillText(urlText, padding + 98, padding + 24);
      }
    }

    ctx.drawImage(image.element, padding, padding + barH, image.width, image.height);
    ctx.restore();
  }, [frame, gradEnd, gradStart, image, padding, radius, urlText]);

  useSyncToolStatus(image ? `${image.width}×${image.height} framed` : "Drop screenshot", null, false);

  const exportPng = () => {
    canvasRef.current?.toBlob((b) => {
      if (!b) return;
      const u = URL.createObjectURL(b);
      const a = document.createElement("a");
      a.href = u;
      a.download = `screenshot-${frame}.png`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(u), 1000);
    }, "image/png");
  };

  return (
    <ToolPage wide>
      <ToolActionBar>
        <div className="flex flex-wrap items-center gap-2">
          <Select aria-label="Mockup frame" value={frame} onChange={(e) => setFrame(e.target.value as MockupFrame)} className="h-8 w-40 text-[12px]">
            <option value="macos">macOS Window</option>
            <option value="browser">Browser + URL Bar</option>
            <option value="windows">Windows Bar</option>
            <option value="phone">Phone Bezel</option>
            <option value="laptop">Laptop Frame</option>
            <option value="none">Shadow Only</option>
          </Select>
          {frame === "browser" ? (
            <Input aria-label="Browser URL" value={urlText} onChange={(e) => setUrlText(e.target.value)} className="h-8 w-44 text-[12px]" />
          ) : null}
          <input aria-label="Gradient start" type="color" value={gradStart} onChange={(e) => setGradStart(e.target.value)} className="h-8 w-9 rounded border border-[var(--edge)]" />
          <input aria-label="Gradient end" type="color" value={gradEnd} onChange={(e) => setGradEnd(e.target.value)} className="h-8 w-9 rounded border border-[var(--edge)]" />
        </div>
        <div className="flex items-center gap-1.5">
          <Button size="sm" variant="secondary" onClick={() => void createSamplePngFile("screenshot.png", 800, 480).then((f) => loadFiles([f]))}>
            <Sparkles className="h-3.5 w-3.5" /> Sample
          </Button>
          <Button size="sm" variant="primary" disabled={!image} onClick={exportPng}>
            <Download className="h-3.5 w-3.5" /> Export PNG
          </Button>
        </div>
      </ToolActionBar>

      {!image ? (
        <Dropzone onFiles={loadFiles} accept="image/*" title="Drop screenshot to frame inside mockup" subtitle="Adds macOS/Browser/Windows chrome, gradient background, and shadows locally." badges={["PNG", "JPG", "WebP"]} />
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="card space-y-4 p-4 lg:col-span-4">
            <Slider label={`Backdrop Padding (${padding}px)`} value={padding} min={12} max={120} onChange={setPadding} />
            <Slider label={`Window Radius (${radius}px)`} value={radius} min={0} max={32} onChange={setRadius} />
          </div>
          <WorkbenchPane title="Screenshot Frame Preview" className="lg:col-span-8">
            <div className="flex min-h-[320px] items-center justify-center bg-[var(--surface-2)] p-4">
              <canvas ref={canvasRef} className="max-h-[460px] max-w-full rounded border border-[var(--edge)]" />
            </div>
          </WorkbenchPane>
        </div>
      )}
    </ToolPage>
  );
}
