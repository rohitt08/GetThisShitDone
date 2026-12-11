"use client";

import { useEffect, useRef, useState } from "react";
import { Dropzone, ToolErrorBanner, ToolPage, useSyncToolStatus } from "@frontend/workspace";
import { WorkbenchPane } from "@frontend/workspace/WorkbenchPane";
import type { ToolEngineProps, ToolErrorDetail } from "@backend/catalog/types";

export default function AudioSpectrogramEngine({ initialFiles }: ToolEngineProps) {
  const [fileName, setFileName] = useState("");
  const [error, setError] = useState<ToolErrorDetail | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const loadAudio = async (files: File[]) => {
    const file = files[0];
    if (!file) return;
    setFileName(file.name);
    try {
      const ctx = new AudioContext();
      const buf = await ctx.decodeAudioData(await file.arrayBuffer());
      const samples = buf.getChannelData(0);
      const canvas = canvasRef.current;
      if (canvas) {
        const w = 640;
        const h = 180;
        canvas.width = w;
        canvas.height = h;
        const g = canvas.getContext("2d")!;
        g.fillStyle = "#111111";
        g.fillRect(0, 0, w, h);

        const winSize = 256;
        const step = Math.max(1, Math.floor((samples.length - winSize) / w));
        const bins = 48;
        for (let x = 0; x < w; x++) {
          const offset = x * step;
          for (let b = 0; b < bins; b++) {
            const freq = ((b + 1) / bins) * 0.5;
            let re = 0, im = 0;
            for (let n = 0; n < winSize; n += 4) {
              const s = samples[offset + n] ?? 0;
              const angle = 2 * Math.PI * freq * n;
              re += s * Math.cos(angle);
              im -= s * Math.sin(angle);
            }
            const mag = Math.min(1, Math.sqrt(re * re + im * im) / 14);
            const hue = Math.round(240 - mag * 210);
            const light = Math.round(12 + mag * 65);
            g.fillStyle = `hsl(${hue}, 95%, ${light}%)`;
            const barH = Math.ceil(h / bins);
            g.fillRect(x, h - (b + 1) * barH, 1, barH);
          }
        }
      }
      setError(null);
      await ctx.close();
    } catch (err) {
      setError({ title: "Spectrogram error", reason: err instanceof Error ? err.message : "Could not decode audio.", action: "Drop a valid audio file." });
    }
  };

  useEffect(() => {
    if (initialFiles?.[0]) void loadAudio([initialFiles[0]]);
  }, [initialFiles]);

  useSyncToolStatus(fileName ? `Spectrogram: ${fileName}` : "Drop audio file", error, false);

  return (
    <ToolPage wide>
      <Dropzone onFiles={loadAudio} accept="audio/*" title={fileName || "Drop audio to compute frequency spectrogram locally"} badges={["MP3", "WAV", "OGG"]} />
      <ToolErrorBanner error={error} />
      <WorkbenchPane title="Frequency × Time Spectrogram">
        <canvas ref={canvasRef} className="h-56 w-full bg-[#111111]" />
      </WorkbenchPane>
    </ToolPage>
  );
}
