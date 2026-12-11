"use client";

import { Camera, Download } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Dropzone, InspectorMetricGrid, ToolActionBar, ToolPage, useSyncToolStatus } from "@frontend/workspace";
import { WorkbenchPane } from "@frontend/workspace/WorkbenchPane";
import { Button } from "@frontend/components/Button";
import type { ToolEngineProps } from "@backend/catalog/types";

export default function VideoFramesEngine({ initialFiles }: ToolEngineProps) {
  const [videoUrl, setVideoUrl] = useState("");
  const [meta, setMeta] = useState<{ w: number; h: number; duration: number; name: string } | null>(null);
  const [captures, setCaptures] = useState<Array<{ time: string; url: string }>>([]);
  const videoRef = useRef<HTMLVideoElement>(null);

  const loadVideo = (files: File[]) => {
    const f = files[0];
    if (!f) return;
    if (videoUrl) URL.revokeObjectURL(videoUrl);
    setVideoUrl(URL.createObjectURL(f));
    setMeta({ w: 0, h: 0, duration: 0, name: f.name });
    setCaptures([]);
  };

  useEffect(() => {
    if (initialFiles?.[0]) loadVideo([initialFiles[0]]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialFiles]);

  const captureFrame = () => {
    const v = videoRef.current;
    if (!v || !v.videoWidth) return;
    const canvas = document.createElement("canvas");
    canvas.width = v.videoWidth;
    canvas.height = v.videoHeight;
    canvas.getContext("2d")!.drawImage(v, 0, 0);
    canvas.toBlob((blob) => {
      if (!blob) return;
      setCaptures((prev) => [{ time: `${v.currentTime.toFixed(2)}s`, url: URL.createObjectURL(blob) }, ...prev]);
    }, "image/png");
  };

  useSyncToolStatus(meta?.w ? `${meta.w}×${meta.h} · ${meta.duration.toFixed(1)}s` : "Drop video file", null, false);

  return (
    <ToolPage wide>
      <ToolActionBar>
        <Button size="sm" variant="primary" disabled={!videoUrl} onClick={captureFrame}>
          <Camera className="h-3.5 w-3.5" /> Capture Current Frame
        </Button>
      </ToolActionBar>

      {!videoUrl ? (
        <Dropzone onFiles={loadVideo} accept="video/*" title="Drop an MP4, WebM, or MOV video to inspect resolution & capture PNG frames" badges={["MP4", "WebM", "MOV"]} />
      ) : (
        <div className="space-y-4">
          {meta && meta.w > 0 ? (
            <InspectorMetricGrid
              metrics={[
                { label: "File", value: meta.name, monospace: false },
                { label: "Resolution", value: `${meta.w} × ${meta.h}` },
                { label: "Duration", value: `${meta.duration.toFixed(2)}s` },
              ]}
            />
          ) : null}
          <WorkbenchPane title="Video Scrubber">
            <video
              ref={videoRef}
              controls
              src={videoUrl}
              onLoadedMetadata={(e) => {
                const v = e.currentTarget;
                setMeta((m) => ({ name: m?.name ?? "video", w: v.videoWidth, h: v.videoHeight, duration: v.duration }));
              }}
              className="max-h-[420px] w-full bg-[#111]"
            >
              <track kind="captions" />
            </video>
          </WorkbenchPane>
          {captures.length > 0 ? (
            <WorkbenchPane title={`Captured Frames (${captures.length})`}>
              <div className="grid grid-cols-2 gap-3 p-4 sm:grid-cols-4">
                {captures.map((cap, idx) => (
                  <a key={idx} href={cap.url} download={`frame-${cap.time}.png`} className="card-flat p-2 text-center no-underline">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={cap.url} alt={`Frame at ${cap.time}`} className="w-full rounded" />
                    <span className="mt-1 inline-flex items-center gap-1 font-mono text-[11px]">
                      <Download className="h-3 w-3" /> {cap.time}
                    </span>
                  </a>
                ))}
              </div>
            </WorkbenchPane>
          ) : null}
        </div>
      )}
    </ToolPage>
  );
}
