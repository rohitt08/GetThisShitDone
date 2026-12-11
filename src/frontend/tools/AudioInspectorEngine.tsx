"use client";

import { useEffect, useRef, useState } from "react";
import { Dropzone, InspectorMetricGrid, InspectorValidatorLayout } from "@frontend/workspace";
import { WorkbenchPane } from "@frontend/workspace/WorkbenchPane";
import { useObjectUrl } from "@frontend/hooks/useObjectUrl";
import type { ToolEngineProps, ToolErrorDetail } from "@backend/catalog/types";
import { computeAudioStats } from "@backend/processors/audio-dsp";

export default function AudioInspectorEngine({ initialFiles }: ToolEngineProps) {
  const { url: audioUrl, setUrl: setAudioUrl } = useObjectUrl();
  const [fileName, setFileName] = useState("");
  const [stats, setStats] = useState<ReturnType<typeof computeAudioStats> | null>(null);
  const [error, setError] = useState<ToolErrorDetail | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const loadAudio = async (files: File[]) => {
    const file = files[0];
    if (!file) return;
    setFileName(file.name);
    setAudioUrl(URL.createObjectURL(file));

    const ctx = new AudioContext();
    try {
      const buf = await ctx.decodeAudioData(await file.arrayBuffer());
      setStats(computeAudioStats(buf));
      setError(null);

      const canvas = canvasRef.current;
      if (canvas) {
        const w = 840;
        const h = 160;
        canvas.width = w;
        canvas.height = h;
        const g = canvas.getContext("2d")!;
        g.fillStyle = "#fdfcf9";
        g.fillRect(0, 0, w, h);
        const samples = buf.getChannelData(0);
        const step = Math.max(1, Math.floor(samples.length / w));
        g.fillStyle = "#3554f5";
        for (let x = 0; x < w; x++) {
          let min = 1, max = -1;
          for (let j = 0; j < step; j++) {
            const v = samples[x * step + j] ?? 0;
            if (v < min) min = v;
            if (v > max) max = v;
          }
          const yTop = ((1 - max) * h) / 2;
          const barH = Math.max(1, ((max - min) * h) / 2);
          g.fillRect(x, yTop, 1, barH);
        }
      }
    } catch (err) {
      setError({ title: "Unsupported audio format", reason: err instanceof Error ? err.message : "Could not decode audio.", action: "Try MP3, WAV, OGG, AAC, or FLAC." });
    } finally {
      await ctx.close().catch(() => undefined);
    }
  };

  useEffect(() => {
    if (initialFiles?.[0]) void loadAudio([initialFiles[0]]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialFiles]);

  return (
    <InspectorValidatorLayout
      inputSection={
        <Dropzone onFiles={loadAudio} accept="audio/*" title={fileName || "Drop an audio file to plot waveform and inspect PCM metrics"} badges={["MP3", "WAV", "OGG", "FLAC", "M4A"]} />
      }
      error={error}
      statusText={stats ? `${stats.durationSec}s · ${stats.sampleRate} Hz · ${stats.channels}ch` : "Drop audio"}
    >
      {audioUrl ? <audio controls src={audioUrl} className="w-full"><track kind="captions" /></audio> : null}
      {stats ? (
        <InspectorMetricGrid
          metrics={[
            { label: "Duration", value: `${stats.durationSec} sec` },
            { label: "Sample Rate", value: `${stats.sampleRate.toLocaleString()} Hz` },
            { label: "Channels", value: stats.channels },
            { label: "Peak Level", value: stats.peakDb },
            { label: "RMS Energy", value: stats.rmsDb },
          ]}
        />
      ) : null}
      <WorkbenchPane title="PCM Waveform">
        <canvas ref={canvasRef} className="h-40 w-full bg-[var(--surface)]" />
      </WorkbenchPane>
    </InspectorValidatorLayout>
  );
}
