"use client";

import { Camera, Download, Mic, Monitor, Square, Video } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { SegmentedControl, ToolActionBar, ToolErrorBanner, ToolPage, useSyncToolStatus } from "@frontend/workspace";
import { WorkbenchPane } from "@frontend/workspace/WorkbenchPane";
import { Button } from "@frontend/components/Button";
import { useObjectUrl } from "@frontend/hooks/useObjectUrl";
import type { ToolEngineProps, ToolErrorDetail } from "@backend/catalog/types";

type RecMode = "screen" | "webcam" | "voice" | "photo";

export default function RecorderEngine({ preset }: ToolEngineProps) {
  const initMode: RecMode =
    typeof preset?.mode === "string" && ["screen", "webcam", "voice", "photo"].includes(preset.mode)
      ? (preset.mode as RecMode)
      : "voice";

  const [mode, setMode] = useState<RecMode>(initMode);
  const [recording, setRecording] = useState(false);
  const { url: outUrl, setUrl: setOutUrl, clearUrl: clearOutUrl } = useObjectUrl();
  const [outExt, setOutExt] = useState("webm");
  const [error, setError] = useState<ToolErrorDetail | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const stopTracks = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setRecording(false);
  };

  useEffect(() => stopTracks, []);

  const startCapture = async () => {
    setError(null);
    clearOutUrl();
    try {
      const stream =
        mode === "screen"
          ? await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true })
          : mode === "voice"
            ? await navigator.mediaDevices.getUserMedia({ audio: true })
            : await navigator.mediaDevices.getUserMedia({ video: true, audio: mode === "webcam" });

      streamRef.current = stream;
      if (videoRef.current && mode !== "voice") {
        videoRef.current.srcObject = stream;
        void videoRef.current.play();
      }

      if (mode === "photo") {
        setRecording(true);
        return;
      }

      const chunks: BlobPart[] = [];
      const rec = new MediaRecorder(stream);
      rec.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunks.push(ev.data);
      };
      rec.onstop = () => {
        const defaultMime = mode === "voice" ? "audio/webm" : "video/webm";
        const mime = rec.mimeType || defaultMime;
        setOutExt(mime.includes("mp4") ? "mp4" : mime.includes("ogg") ? "ogg" : "webm");
        const blob = new Blob(chunks, { type: mime });
        setOutUrl(URL.createObjectURL(blob));
        stopTracks();
      };
      mediaRecorderRef.current = rec;
      rec.start();
      setRecording(true);
    } catch (err) {
      setError({
        title: "Device access unavailable",
        reason: err instanceof Error ? err.message : "Permission denied or media device missing.",
        action: "Grant browser camera/mic/screen permission to record locally.",
      });
    }
  };

  const stopCapture = () => {
    if (mode === "photo" && videoRef.current) {
      const v = videoRef.current;
      const canvas = document.createElement("canvas");
      canvas.width = v.videoWidth || 640;
      canvas.height = v.videoHeight || 480;
      canvas.getContext("2d")!.drawImage(v, 0, 0);
      canvas.toBlob((b) => {
        if (b) setOutUrl(URL.createObjectURL(b));
        stopTracks();
      }, "image/png");
      return;
    }
    mediaRecorderRef.current?.stop();
  };

  useSyncToolStatus(recording ? `Recording ${mode} locally…` : `Mode: ${mode}`, error, recording);

  return (
    <ToolPage wide>
      <ToolActionBar>
        <SegmentedControl
          ariaLabel="Capture source"
          options={[
            { value: "voice", label: "Voice Mic" },
            { value: "screen", label: "Screen Record" },
            { value: "webcam", label: "Webcam Video" },
            { value: "photo", label: "Webcam Photo" },
          ]}
          value={mode}
          onChange={(m) => { stopTracks(); setMode(m); }}
        />
        <div className="flex items-center gap-2">
          {!recording ? (
            <Button size="sm" variant="primary" onClick={() => void startCapture()}>
              {mode === "screen" ? <Monitor className="h-3.5 w-3.5" /> : mode === "voice" ? <Mic className="h-3.5 w-3.5" /> : mode === "photo" ? <Camera className="h-3.5 w-3.5" /> : <Video className="h-3.5 w-3.5" />}
              {mode === "photo" ? "Open Camera" : "Start Recording"}
            </Button>
          ) : (
            <Button size="sm" variant="danger" onClick={stopCapture}>
              <Square className="h-3.5 w-3.5" />
              {mode === "photo" ? "Snap Photo" : "Stop & Save"}
            </Button>
          )}
          {outUrl ? (
            <a href={outUrl} download={mode === "photo" ? "snapshot.png" : `${mode}-recording.${outExt}`} className="inline-flex h-8 items-center gap-1.5 rounded-[var(--r)] border border-[var(--accent)] bg-[var(--accent)] px-3 text-[12.5px] font-semibold text-[var(--accent-fg)] no-underline hover:bg-[var(--accent-hover)]">
              <Download className="h-3.5 w-3.5" /> Download
            </a>
          ) : null}
        </div>
      </ToolActionBar>

      <ToolErrorBanner error={error} />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <WorkbenchPane title="Live Capture Monitor">
          <video ref={videoRef} muted playsInline className="min-h-[240px] w-full bg-[var(--ink)]" />
        </WorkbenchPane>
        <WorkbenchPane title="Captured Output">
          <div className="flex min-h-[240px] items-center justify-center p-4">
            {!outUrl ? (
              <p className="text-[13px] text-[var(--ink-3)]">Captured media appears here — nothing ever leaves your device.</p>
            ) : mode === "voice" ? (
              <audio controls src={outUrl} className="w-full"><track kind="captions" /></audio>
            ) : mode === "photo" ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img src={outUrl} alt="Captured snapshot" className="max-h-64 rounded border border-[var(--edge)]" />
            ) : (
              <video controls src={outUrl} className="max-h-64 w-full"><track kind="captions" /></video>
            )}
          </div>
        </WorkbenchPane>
      </div>
    </ToolPage>
  );
}
