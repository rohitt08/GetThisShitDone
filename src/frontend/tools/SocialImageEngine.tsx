"use client";

import { Download } from "lucide-react";
import { useEffect, useState } from "react";
import { Dropzone, Input, Select, Textarea, ToolActionBar, ToolPage, useSyncToolStatus } from "@frontend/workspace";
import { WorkbenchPane } from "@frontend/workspace/WorkbenchPane";
import { Button } from "@frontend/components/Button";
import type { ToolEngineProps } from "@backend/catalog/types";

const SOCIAL_PRESETS: Record<string, { label: string; w: number; h: number }> = {
  "instagram-post": { label: "Instagram Post (1080×1080)", w: 1080, h: 1080 },
  "instagram-story": { label: "Instagram Story (1080×1920)", w: 1080, h: 1920 },
  "x-post": { label: "X / Twitter Post (1200×675)", w: 1200, h: 675 },
  "x-header": { label: "X Header (1500×500)", w: 1500, h: 500 },
  "linkedin-post": { label: "LinkedIn Post (1200×627)", w: 1200, h: 627 },
  "linkedin-banner": { label: "LinkedIn Banner (1584×396)", w: 1584, h: 396 },
  "youtube-thumbnail": { label: "YouTube Thumbnail (1280×720)", w: 1280, h: 720 },
  "youtube-banner": { label: "YouTube Banner (2560×1440)", w: 2560, h: 1440 },
  "og-image": { label: "OpenGraph OG Card (1200×630)", w: 1200, h: 630 },
  profile: { label: "Profile Avatar (800×800)", w: 800, h: 800 },
};

export default function SocialImageEngine({ preset, initialFiles }: ToolEngineProps) {
  const initSize = typeof preset?.size === "string" && SOCIAL_PRESETS[preset.size]
    ? preset.size
    : "og-image";

  const [sizeKey, setSizeKey] = useState(initSize);
  const [headline, setHeadline] = useState("Everything you need. Zero uploads.");
  const [subtitle, setSubtitle] = useState("GETTHISSHITDONE · GETTHISSHITDONE.COM");
  const [bgStart, setBgStart] = useState("#F4F0E8");
  const [bgEnd, setBgEnd] = useState("#FFD84D");
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>("");

  const dims = SOCIAL_PRESETS[sizeKey] ?? SOCIAL_PRESETS["og-image"]!;

  useEffect(() => {
    const f = initialFiles?.[0];
    if (!f) return;
    const u = URL.createObjectURL(f);
    setPhotoUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [initialFiles]);

  const drawToCanvas = async (): Promise<HTMLCanvasElement> => {
    const canvas = document.createElement("canvas");
    canvas.width = dims.w;
    canvas.height = dims.h;
    const ctx = canvas.getContext("2d")!;

    if (sizeKey === "profile") {
      ctx.beginPath();
      ctx.arc(dims.w / 2, dims.h / 2, dims.w / 2, 0, Math.PI * 2);
      ctx.clip();
    }

    const grad = ctx.createLinearGradient(0, 0, dims.w, dims.h);
    grad.addColorStop(0, bgStart);
    grad.addColorStop(1, bgEnd);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, dims.w, dims.h);

    if (photoUrl) {
      const img = await new Promise<HTMLImageElement>((resolve) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.src = photoUrl;
      });
      const scale = Math.max(dims.w / img.naturalWidth, dims.h / img.naturalHeight);
      const dw = img.naturalWidth * scale;
      const dh = img.naturalHeight * scale;
      ctx.drawImage(img, (dims.w - dw) / 2, (dims.h - dh) / 2, dw, dh);
      ctx.fillStyle = "rgba(17,17,17,0.38)";
      ctx.fillRect(0, 0, dims.w, dims.h);
    }

    if (headline.trim()) {
      ctx.fillStyle = photoUrl ? "#FFFFFF" : "#161513";
      const titleSize = Math.round(Math.min(dims.w, dims.h) * 0.085);
      ctx.font = `900 ${titleSize}px system-ui, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(headline.slice(0, 48), dims.w / 2, dims.h * 0.46, dims.w * 0.84);
    }

    if (subtitle.trim()) {
      ctx.fillStyle = photoUrl ? "#FFD84D" : "#4D4943";
      const subSize = Math.round(Math.min(dims.w, dims.h) * 0.036);
      ctx.font = `700 ${subSize}px monospace`;
      ctx.textAlign = "center";
      ctx.fillText(subtitle, dims.w / 2, dims.h * 0.62, dims.w * 0.84);
    }

    return canvas;
  };

  useEffect(() => {
    let active = true;
    void drawToCanvas().then((canvas) => {
      if (!active) return;
      setPreviewUrl(canvas.toDataURL("image/png"));
    });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bgEnd, bgStart, headline, photoUrl, sizeKey, subtitle]);

  useSyncToolStatus(`${dims.w} × ${dims.h} px`, null, false);

  const handleDownload = async () => {
    const canvas = await drawToCanvas();
    canvas.toBlob((blob) => {
      if (!blob) return;
      const u = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = u;
      a.download = `${sizeKey}-${dims.w}x${dims.h}.png`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(u), 1000);
    }, "image/png");
  };

  return (
    <ToolPage wide>
      <ToolActionBar>
        <Select aria-label="Platform preset" value={sizeKey} onChange={(e) => setSizeKey(e.target.value)} className="h-8 w-64 text-[12px]">
          {Object.entries(SOCIAL_PRESETS).map(([k, v]) => (
            <option key={k} value={k}>{v.label}</option>
          ))}
        </Select>
        <div className="flex items-center gap-2">
          <input aria-label="Start gradient" type="color" value={bgStart} onChange={(e) => setBgStart(e.target.value)} className="h-8 w-10 rounded border border-[var(--edge)]" />
          <input aria-label="End gradient" type="color" value={bgEnd} onChange={(e) => setBgEnd(e.target.value)} className="h-8 w-10 rounded border border-[var(--edge)]" />
          <Button size="sm" variant="primary" onClick={() => void handleDownload()}>
            <Download className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            Export {dims.w}×{dims.h} PNG
          </Button>
        </div>
      </ToolActionBar>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-5">
          <div className="card space-y-3 p-4">
            <div>
              <label htmlFor="soc-head" className="text-[12px] font-semibold">Headline Text</label>
              <Textarea id="soc-head" value={headline} onChange={(e) => setHeadline(e.target.value)} className="min-h-[70px]" />
            </div>
            <div>
              <label htmlFor="soc-sub" className="text-[12px] font-semibold">Subtitle / Handle</label>
              <Input id="soc-sub" value={subtitle} onChange={(e) => setSubtitle(e.target.value)} />
            </div>
            <Dropzone
              onFiles={(files) => {
                const f = files[0];
                if (f) setPhotoUrl(URL.createObjectURL(f));
              }}
              accept="image/*"
              title={photoUrl ? "Photo active (drop to replace)" : "Optional photo background"}
              subtitle="Center-crops and scales locally."
              badges={["PNG", "JPG", "WebP"]}
            />
            {photoUrl ? (
              <Button size="sm" variant="ghost" onClick={() => setPhotoUrl(null)}>
                Remove background photo
              </Button>
            ) : null}
          </div>
        </div>

        <div className="lg:col-span-7">
          <WorkbenchPane title="Live Canvas Preview" badge={`${dims.w}×${dims.h}`}>
            <div className="flex min-h-[260px] items-center justify-center bg-[var(--surface-2)] p-4">
              {previewUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img src={previewUrl} alt="Social graphic preview" className="max-h-[420px] max-w-full rounded border border-[var(--edge)] object-contain" />
              ) : null}
            </div>
          </WorkbenchPane>
        </div>
      </div>
    </ToolPage>
  );
}
