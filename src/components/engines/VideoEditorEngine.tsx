"use client";

import { Download, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Checkbox, Dropzone, NumField, Select, ToolActionBar, ToolPage, useSyncToolStatus } from "@/components/tool";
import { Button } from "@/components/ui/Button";
import type { ToolEngineProps } from "@/lib/registry/types";

export default function VideoEditorEngine({ preset, initialFiles }: ToolEngineProps) {
  const [videoUrl, setVideoUrl] = useState("");
  const [duration, setDuration] = useState(0);
  const [startSec, setStartSec] = useState("0");
  const [endSec, setEndSec] = useState("5");
  const [rotateDeg, setRotateDeg] = useState(0);
  const [mute, setMute] = useState(() => preset?.focus === "trim");
  const [speed, setSpeed] = useState("1");
  const [rendering, setRendering] = useState(false);
  const [outUrl, setOutUrl] = useState("");
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const f = initialFiles?.[0];
    if (f) setVideoUrl(URL.createObjectURL(f));
  }, [initialFiles]);

  const handleExport = async () => {
    const v = videoRef.current;
    if (!v || !v.videoWidth) return;
    setRendering(true);
    setOutUrl("");

    const s = Math.max(0, Number(startSec) || 0);
    const e = Math.max(s + 0.2, Math.min(duration || 10, Number(endSec) || duration || 5));
    const swapped = rotateDeg % 180 !== 0;
    const canvas = document.createElement("canvas");
    canvas.width = swapped ? v.videoHeight : v.videoWidth;
    canvas.height = swapped ? v.videoWidth : v.videoHeight;
    const ctx = canvas.getContext("2d")!;

    const stream = canvas.captureStream(24);
    const chunks: BlobPart[] = [];
    const rec = new MediaRecorder(stream, { mimeType: "video/webm" });
    rec.ondataavailable = (ev) => {
      if (ev.data.size > 0) chunks.push(ev.data);
    };
    rec.onstop = () => {
      setOutUrl(URL.createObjectURL(new Blob(chunks, { type: "video/webm" })));
      setRendering(false);
    };

    v.muted = mute;
    v.playbackRate = Math.max(0.5, Math.min(2, Number(speed) || 1));
    v.currentTime = s;
    await new Promise((r) => { v.onseeked = () => r(null); });
    rec.start();
    void v.play();

    const drawLoop = () => {
      if (v.currentTime >= e || v.ended || v.paused) {
        v.pause();
        rec.stop();
        return;
      }
      ctx.save();
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.rotate((rotateDeg * Math.PI) / 180);
      ctx.drawImage(v, -v.videoWidth / 2, -v.videoHeight / 2);
      ctx.restore();
      requestAnimationFrame(drawLoop);
    };
    requestAnimationFrame(drawLoop);
  };

  useSyncToolStatus(rendering ? "Recording edited WebM…" : duration ? `Duration ${duration.toFixed(1)}s` : "Drop video", null, rendering);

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
            <Play className="h-3.5 w-3.5" /> {rendering ? "Exporting…" : "Render WebM"}
          </Button>
          {outUrl ? (
            <a href={outUrl} download="edited-video.webm" className="press inline-flex h-8 items-center gap-1.5 rounded-[var(--r-sm)] border border-[var(--edge)] bg-[var(--mint)] px-3 text-[12.5px] font-bold text-[var(--on-cat)] no-underline">
              <Download className="h-3.5 w-3.5" /> Download .WebM
            </a>
          ) : null}
        </div>
      </ToolActionBar>

      {!videoUrl ? (
        <Dropzone onFiles={(list) => { if (list[0]) setVideoUrl(URL.createObjectURL(list[0])); }} accept="video/*" title="Drop an MP4/WebM video to trim, rotate, mute, or change speed locally" badges={["WebM Export", "Canvas Stream"]} />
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
