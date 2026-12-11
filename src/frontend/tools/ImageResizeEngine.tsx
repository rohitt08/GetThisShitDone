"use client";

import { Download, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { Checkbox, Dropzone, NumField, Select, ToolActionBar, ToolPage, useSyncToolStatus } from "@frontend/workspace";
import { Button } from "@frontend/components/Button";
import { createSamplePngFile, useLoadedImage } from "@frontend/hooks/useLoadedImage";

export default function ImageResizeEngine({ initialFiles }: { initialFiles?: File[] }) {
  const { image, loadFiles } = useLoadedImage(initialFiles);
  const [targetW, setTargetW] = useState("1200");
  const [targetH, setTargetH] = useState("750");
  const [lockAspect, setLockAspect] = useState(true);
  const [format, setFormat] = useState<"image/png" | "image/jpeg" | "image/webp">("image/png");
  const [previewUrl, setPreviewUrl] = useState("");

  useEffect(() => {
    if (!image) return;
    setTargetW(String(image.width));
    setTargetH(String(image.height));
  }, [image]);

  useEffect(() => {
    if (!image) { setPreviewUrl(""); return; }
    let active = true;
    const w = Math.max(1, Math.min(8000, Number(targetW) || image.width));
    const h = Math.max(1, Math.min(8000, Number(targetH) || image.height));
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d")!;
    ctx.drawImage(image.element, 0, 0, w, h);
    let url = "";
    canvas.toBlob((b) => {
      if (!active || !b) return;
      url = URL.createObjectURL(b);
      setPreviewUrl(url);
    }, format, 0.92);
    return () => {
      active = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [format, image, targetH, targetW]);

  useSyncToolStatus(image ? `${targetW}×${targetH} px` : "Drop image to resize", null, false);

  const handleW = (val: string) => {
    setTargetW(val);
    if (lockAspect && image && Number(val) > 0) {
      setTargetH(String(Math.max(1, Math.round((Number(val) * image.height) / image.width))));
    }
  };

  const handleH = (val: string) => {
    setTargetH(val);
    if (lockAspect && image && Number(val) > 0) {
      setTargetW(String(Math.max(1, Math.round((Number(val) * image.width) / image.height))));
    }
  };

  return (
    <ToolPage wide>
      <ToolActionBar>
        <div className="flex flex-wrap items-center gap-3">
          <div className="w-28"><NumField label="Width (px)" value={targetW} onChange={handleW} min={1} max={8000} /></div>
          <div className="w-28"><NumField label="Height (px)" value={targetH} onChange={handleH} min={1} max={8000} /></div>
          <Checkbox checked={lockAspect} onCheckedChange={setLockAspect} label="Lock ratio" />
          <Select aria-label="Format" value={format} onChange={(e) => setFormat(e.target.value as "image/png" | "image/jpeg" | "image/webp")} className="h-8 w-28 text-[12px]">
            <option value="image/png">PNG</option>
            <option value="image/jpeg">JPEG</option>
            <option value="image/webp">WebP</option>
          </Select>
        </div>
        <div className="flex items-center gap-1.5">
          <Button size="sm" variant="secondary" onClick={() => void createSamplePngFile().then((f) => loadFiles([f]))}>
            <Sparkles className="h-3.5 w-3.5" /> Sample
          </Button>
          {previewUrl ? (
            <a href={previewUrl} download={`resized-${targetW}x${targetH}.png`} className="inline-flex h-8 items-center gap-1.5 rounded-[var(--r)] border border-[var(--accent)] bg-[var(--accent)] px-3 text-[12.5px] font-semibold text-[var(--accent-fg)] no-underline hover:bg-[var(--accent-hover)]">
              <Download className="h-3.5 w-3.5" /> Download
            </a>
          ) : null}
        </div>
      </ToolActionBar>

      {!image ? (
        <Dropzone onFiles={loadFiles} accept="image/*" title="Drop an image to resize to exact pixels" badges={["PNG", "JPG", "WebP"]} />
      ) : (
        <div className="card flex justify-center p-6">
          {previewUrl ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img src={previewUrl} alt="Resized preview" className="max-h-[420px] rounded border border-[var(--edge)] object-contain" />
          ) : null}
        </div>
      )}
    </ToolPage>
  );
}
