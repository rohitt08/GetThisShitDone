"use client";

import { Download } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Dropzone, NumField, Slider, ToolActionBar, ToolPage, useSyncToolStatus } from "@frontend/workspace";
import { WorkbenchPane } from "@frontend/workspace/WorkbenchPane";
import { Button } from "@frontend/components/Button";
import { useObjectUrl } from "@frontend/hooks/useObjectUrl";
import { encodeAnimatedGif, type GifFrameInput } from "@backend/processors/gif-codec";

export default function VideoToGifEngine({ initialFiles }: { initialFiles?: File[] }) {
  const { url: videoUrl, setUrl: setVideoUrl } = useObjectUrl();
  const [fps, setFps] = useState(6);
  const [maxDurationSec, setMaxDurationSec] = useState("4");
  const [busy, setBusy] = useState(false);
  const { url: gifUrl, setUrl: setGifUrl } = useObjectUrl();
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (initialFiles?.[0]) setVideoUrl(URL.createObjectURL(initialFiles[0]));
  }, [initialFiles, setVideoUrl]);

  const convertToGif = async () => {
    const v = videoRef.current;
    if (!v || !v.videoWidth) return;
    setBusy(true);

    const w = Math.min(360, v.videoWidth);
    const h = Math.max(40, Math.round((v.videoHeight / v.videoWidth) * w));
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d")!;

    try {
      const totalSec = Math.min(v.duration || 3, Math.max(0.5, Number(maxDurationSec) || 4));
      const totalFrames = Math.min(36, Math.max(2, Math.round(totalSec * fps)));
      const delayMs = Math.round(1000 / fps);
      const gifFrames: GifFrameInput[] = [];

      for (let i = 0; i < totalFrames; i++) {
        v.currentTime = (i / totalFrames) * totalSec;
        await new Promise<void>((res) => {
          const onSeeked = () => {
            v.removeEventListener("seeked", onSeeked);
            res();
          };
          v.addEventListener("seeked", onSeeked);
        });
        ctx.drawImage(v, 0, 0, w, h);
        gifFrames.push({ width: w, height: h, rgba: ctx.getImageData(0, 0, w, h).data, delayMs });
      }

      const bytes = encodeAnimatedGif(gifFrames, 0);
      const copy = new Uint8Array(bytes.length);
      copy.set(bytes);
      setGifUrl(URL.createObjectURL(new Blob([copy], { type: "image/gif" })));
    } finally {
      setBusy(false);
    }
  };

  useSyncToolStatus(busy ? "Encoding GIF frames…" : "Ready for GIF export", null, busy);

  return (
    <ToolPage wide>
      <ToolActionBar>
        <div className="flex flex-wrap items-center gap-3">
          <div className="w-36"><Slider label={`GIF FPS (${fps})`} value={fps} min={2} max={12} onChange={setFps} /></div>
          <div className="w-32"><NumField label="Clip Length (s)" value={maxDurationSec} onChange={setMaxDurationSec} min={0.5} max={8} step={0.5} /></div>
        </div>
        <div className="flex items-center gap-1.5">
          <Button size="sm" variant="primary" disabled={!videoUrl || busy} onClick={() => void convertToGif()}>
            {busy ? "Converting…" : "Convert Video -> GIF"}
          </Button>
          {gifUrl ? (
            <a href={gifUrl} download="video.gif" className="inline-flex h-8 items-center gap-1.5 rounded-[var(--r)] border border-[var(--accent)] bg-[var(--accent)] px-3 text-[12.5px] font-semibold text-[var(--accent-fg)] no-underline hover:bg-[var(--accent-hover)]">
              <Download className="h-3.5 w-3.5" /> Download GIF
            </a>
          ) : null}
        </div>
      </ToolActionBar>

      {!videoUrl ? (
        <Dropzone onFiles={(list) => { if (list[0]) setVideoUrl(URL.createObjectURL(list[0])); }} accept="video/*" title="Drop an MP4 or WebM clip to convert into an animated GIF89a" badges={["GIF89a", "Offline"]} />
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <video ref={videoRef} controls src={videoUrl} className="max-h-72 w-full rounded border border-[var(--edge)] bg-black"><track kind="captions" /></video>
          <WorkbenchPane title="Animated GIF Output">
            <div className="flex min-h-[220px] items-center justify-center p-4">
              {gifUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img src={gifUrl} alt="Video to GIF" className="max-h-64 rounded border border-[var(--edge)]" />
              ) : (
                <p className="text-[12.5px] text-[var(--ink-3)]">Click Convert Video -&gt; GIF to generate animation.</p>
              )}
            </div>
          </WorkbenchPane>
        </div>
      )}
    </ToolPage>
  );
}
