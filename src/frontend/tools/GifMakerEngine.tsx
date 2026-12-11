"use client";

import { Download, Sparkles } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Dropzone, NumField, Slider, ToolActionBar, ToolPage, useSyncToolStatus } from "@frontend/workspace";
import { WorkbenchPane } from "@frontend/workspace/WorkbenchPane";
import { Button } from "@frontend/components/Button";
import { createSamplePngFile, loadImageFile, type LoadedImageInfo } from "@frontend/hooks/useLoadedImage";
import { useObjectUrl } from "@frontend/hooks/useObjectUrl";
import { encodeAnimatedGif } from "@backend/processors/gif-codec";

export default function GifMakerEngine({ initialFiles }: { initialFiles?: File[] }) {
  const [frames, setFrames] = useState<LoadedImageInfo[]>([]);
  const frameUrlsRef = useRef<string[]>([]);
  const [fps, setFps] = useState(4);
  const [maxWidth, setMaxWidth] = useState("420");
  const { url: gifUrl, setUrl: setGifUrl } = useObjectUrl();
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    frameUrlsRef.current = frames.map((f) => f.url);
  }, [frames]);

  useEffect(() => {
    return () => {
      for (const u of frameUrlsRef.current) URL.revokeObjectURL(u);
    };
  }, []);

  const addFiles = async (files: File[]) => {
    const next: LoadedImageInfo[] = [];
    for (const f of files) {
      if (f.type.startsWith("image/")) next.push(await loadImageFile(f));
    }
    setFrames((p) => [...p, ...next]);
  };

  useEffect(() => {
    if (initialFiles && initialFiles.length > 0) void addFiles(initialFiles);
  }, [initialFiles]);

  const buildGif = async () => {
    if (frames.length === 0) return;
    setBusy(true);
    const w = Math.max(64, Math.min(800, Number(maxWidth) || 420));
    const h = Math.max(64, Math.round((frames[0]!.height / frames[0]!.width) * w));
    const delayMs = Math.round(1000 / Math.max(1, fps));
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d")!;

    const gifFrames = frames.map((f) => {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, w, h);
      ctx.drawImage(f.element, 0, 0, w, h);
      return {
        width: w,
        height: h,
        rgba: ctx.getImageData(0, 0, w, h).data,
        delayMs,
      };
    });

    try {
      const bytes = encodeAnimatedGif(gifFrames, 0);
      const copy = new Uint8Array(bytes.length);
      copy.set(bytes);
      const blob = new Blob([copy], { type: "image/gif" });
      setGifUrl(URL.createObjectURL(blob));
    } finally {
      setBusy(false);
    }
  };

  useSyncToolStatus(`${frames.length} frames · ${fps} FPS`, null, busy);

  return (
    <ToolPage wide>
      <ToolActionBar>
        <div className="flex flex-wrap items-center gap-3">
          <div className="w-36"><Slider label={`Speed (${fps} FPS)`} value={fps} min={1} max={15} onChange={setFps} /></div>
          <div className="w-28"><NumField label="Width (px)" value={maxWidth} onChange={setMaxWidth} min={64} max={800} /></div>
        </div>
        <div className="flex items-center gap-1.5">
          <Button size="sm" variant="secondary" onClick={async () => addFiles([await createSamplePngFile("f1.png", 320, 200), await createSamplePngFile("f2.png", 320, 200)])}>
            <Sparkles className="h-3.5 w-3.5" /> Sample Frames
          </Button>
          <Button size="sm" variant="primary" disabled={frames.length === 0 || busy} onClick={() => void buildGif()}>
            {busy ? "Encoding GIF…" : "Generate Animated GIF"}
          </Button>
          {gifUrl ? (
            <a href={gifUrl} download="animation.gif" className="inline-flex h-8 items-center gap-1.5 rounded-[var(--r)] border border-[var(--accent)] bg-[var(--accent)] px-3 text-[12.5px] font-semibold text-[var(--accent-fg)] no-underline hover:bg-[var(--accent-hover)]">
              <Download className="h-3.5 w-3.5" /> Download GIF
            </a>
          ) : null}
        </div>
      </ToolActionBar>

      <Dropzone onFiles={addFiles} multiple accept="image/*" title={frames.length > 0 ? `${frames.length} frames queued (drop more to append)` : "Drop multiple images to compile an animated GIF89a"} badges={["GIF89a LZW", "Zero Upload"]} />

      {gifUrl ? (
        <WorkbenchPane title="Animated GIF Output">
          <div className="flex justify-center bg-[var(--surface-2)] p-6">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={gifUrl} alt="Animated GIF output" className="max-h-72 rounded border border-[var(--edge)]" />
          </div>
        </WorkbenchPane>
      ) : null}
    </ToolPage>
  );
}
