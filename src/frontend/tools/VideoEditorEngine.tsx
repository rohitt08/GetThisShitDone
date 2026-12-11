"use client";

import { Download, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Checkbox, Dropzone, NumField, Select, ToolActionBar, ToolErrorBanner, ToolPage, useSyncToolStatus, type ToolError } from "@frontend/workspace";
import { Button } from "@frontend/components/Button";
import { useObjectUrl } from "@frontend/hooks/useObjectUrl";
import type { ToolEngineProps } from "@backend/catalog/types";

function pickSupportedVideoMime(): string | null {
  if (typeof MediaRecorder === "undefined" || typeof MediaRecorder.isTypeSupported !== "function") {
    return null;
  }
  const candidates = [
    "video/webm;codecs=vp9,opus",
    "video/webm;codecs=vp8,opus",
    "video/webm",
    "video/mp4",
  ];
  return candidates.find((m) => MediaRecorder.isTypeSupported(m)) ?? "";
}

export default function VideoEditorEngine({ preset, initialFiles }: ToolEngineProps) {
  const { url: videoUrl, setUrl: setVideoUrl } = useObjectUrl();
  const { url: outUrl, setUrl: setOutUrl, clearUrl: clearOutUrl } = useObjectUrl();
  const [duration, setDuration] = useState(0);
  const [startSec, setStartSec] = useState("0");
  const [endSec, setEndSec] = useState("5");
  const [rotateDeg, setRotateDeg] = useState(0);
  const [mute, setMute] = useState(() => preset?.focus === "trim");
  const [speed, setSpeed] = useState("1");
  const [rendering, setRendering] = useState(false);
  const [outExt, setOutExt] = useState<"webm" | "mp4">("webm");
  const [error, setError] = useState<ToolError | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const f = initialFiles?.[0];
    if (f) setVideoUrl(URL.createObjectURL(f));
  }, [initialFiles, setVideoUrl]);

  const handleExport = async () => {
    const v = videoRef.current;
    if (!v || !v.videoWidth) return;
    const supportedMime = pickSupportedVideoMime();
    if (supportedMime === null) {
      setError({
        title: "MediaRecorder unavailable",
        reason: "This browser does not support video MediaRecorder encoding.",
        action: "Try a modern Chromium, Firefox, or Safari 14.1+ browser.",
      });
      return;
    }

    setError(null);
    setRendering(true);
    clearOutUrl();

    let audioCtx: AudioContext | null = null;
    let drawTimer: ReturnType<typeof setInterval> | null = null;

    try {
      const s = Math.max(0, Number(startSec) || 0);
      const e = Math.max(s + 0.2, Math.min(duration || 10, Number(endSec) || duration || 5));
      const swapped = rotateDeg % 180 !== 0;
      const canvas = document.createElement("canvas");
      canvas.width = swapped ? v.videoHeight : v.videoWidth;
      canvas.height = swapped ? v.videoWidth : v.videoHeight;
      const ctx = canvas.getContext("2d")!;

      const stream = canvas.captureStream(24);
      if (!mute && typeof AudioContext !== "undefined") {
        try {
          audioCtx = new AudioContext();
          const source = audioCtx.createMediaElementSource(v);
          const dest = audioCtx.createMediaStreamDestination();
          source.connect(dest);
          dest.stream.getAudioTracks().forEach((track) => stream.addTrack(track));
        } catch {
          // Element may already be attached or audio unavailable; continue with video stream.
        }
      }

      const chunks: BlobPart[] = [];
      const rec = supportedMime
        ? new MediaRecorder(stream, { mimeType: supportedMime })
        : new MediaRecorder(stream);
      const resolvedMime = rec.mimeType || supportedMime || "video/webm";
      setOutExt(resolvedMime.includes("mp4") ? "mp4" : "webm");

      rec.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunks.push(ev.data);
      };
      const stoppedPromise = new Promise<void>((resolve) => {
        rec.onstop = () => {
          setOutUrl(URL.createObjectURL(new Blob(chunks, { type: resolvedMime })));
          resolve();
        };
      });

      v.muted = mute;
      v.playbackRate = Math.max(0.5, Math.min(2, Number(speed) || 1));
      v.currentTime = s;
      await new Promise<void>((resolve) => {
        const onSeeked = () => {
          v.removeEventListener("seeked", onSeeked);
          resolve();
        };
        v.addEventListener("seeked", onSeeked);
      });

      rec.start();
      await v.play();

      const drawFrame = () => {
        if (v.currentTime >= e || v.ended) {
          if (drawTimer) clearInterval(drawTimer);
          v.pause();
          if (rec.state !== "inactive") rec.stop();
          return;
        }
        ctx.save();
        ctx.translate(canvas.width / 2, canvas.height / 2);
        ctx.rotate((rotateDeg * Math.PI) / 180);
        ctx.drawImage(v, -v.videoWidth / 2, -v.videoHeight / 2);
        ctx.restore();
      };

      drawTimer = setInterval(drawFrame, 42);
      await stoppedPromise;
    } catch (err) {
      setError({
        title: "Video export failed",
        reason: err instanceof Error ? err.message : "Could not record edited clip.",
        action: "Try muting audio or converting a shorter clip.",
      });
    } finally {
      if (drawTimer) clearInterval(drawTimer);
      await audioCtx?.close().catch(() => undefined);
      setRendering(false);
    }
  };

  useSyncToolStatus(rendering ? "Recording edited video…" : duration ? `Duration ${duration.toFixed(1)}s` : "Drop video", error, rendering);

  return (
    <ToolPage wide>
      <ToolActionBar>
        <div className="flex flex-wrap items-center gap-3">
          <div className="w-24"><NumField label="Start (s)" value={startSec} onChange={setStartSec} min={0} step={0.1} /></div>
          <div className="w-24"><NumField label="End (s)" value={endSec} onChange={setEndSec} min={0.2} step={0.1} /></div>
          <Select aria-label="Rotate" value={String(rotateDeg)} onChange={(e) => setRotateDeg(Number(e.target.value))} className="h-8 w-28 text-[12px]">
            <option value="0">0°</option>
            <option value="90">90° CW</option>
            <option value="180">180°</option>
            <option value="270">270°</option>
          </Select>
          <Select aria-label="Speed" value={speed} onChange={(e) => setSpeed(e.target.value)} className="h-8 w-24 text-[12px]">
            <option value="0.5">0.5x</option>
            <option value="1">1.0x</option>
            <option value="1.5">1.5x</option>
            <option value="2">2.0x</option>
          </Select>
          <Checkbox checked={mute} onCheckedChange={setMute} label="Mute audio" />
        </div>
        <div className="flex items-center gap-2">
          <Button size="sm" variant="primary" disabled={!videoUrl || rendering} onClick={() => void handleExport()}>
            <Play className="h-3.5 w-3.5" /> {rendering ? "Exporting…" : "Render Video"}
          </Button>
          {outUrl ? (
            <a href={outUrl} download={`edited-video.${outExt}`} className="inline-flex h-8 items-center gap-1.5 rounded-[var(--r)] border border-[var(--accent)] bg-[var(--accent)] px-3 text-[12.5px] font-semibold text-[var(--accent-fg)] no-underline hover:bg-[var(--accent-hover)]">
              <Download className="h-3.5 w-3.5" /> Download .{outExt.toUpperCase()}
            </a>
          ) : null}
        </div>
      </ToolActionBar>

      <ToolErrorBanner error={error} onDismiss={() => setError(null)} />

      {!videoUrl ? (
        <Dropzone onFiles={(list) => { if (list[0]) setVideoUrl(URL.createObjectURL(list[0])); }} accept="video/*" title="Drop an MP4/WebM video to trim, rotate, mute, or change speed locally" badges={["WebM / MP4", "Canvas Stream"]} />
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <video
            ref={videoRef}
            controls
            src={videoUrl}
            onLoadedMetadata={(e) => {
              const d = e.currentTarget.duration;
              setDuration(d);
              setEndSec(Math.min(5, d).toFixed(1));
            }}
            className="max-h-80 w-full rounded border border-[var(--edge)] bg-black"
          >
            <track kind="captions" />
          </video>
          {outUrl ? <video controls src={outUrl} className="max-h-80 w-full rounded border border-[var(--edge)] bg-black"><track kind="captions" /></video> : null}
        </div>
      )}
    </ToolPage>
  );
}
