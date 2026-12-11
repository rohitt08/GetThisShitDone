"use client";

import { Download } from "lucide-react";
import { useEffect, useState } from "react";
import { Dropzone, NumField, Slider, ToolActionBar, ToolErrorBanner, ToolPage, useSyncToolStatus } from "@frontend/workspace";
import { Button } from "@frontend/components/Button";
import type { ToolEngineProps, ToolErrorDetail } from "@backend/catalog/types";
import { encodeAudioBufferToWav } from "@backend/processors/audio-dsp";

export default function AudioTrimmerEngine({ initialFiles }: ToolEngineProps) {
  const [audioBuf, setAudioBuf] = useState<AudioBuffer | null>(null);
  const [fileName, setFileName] = useState("");
  const [startSec, setStartSec] = useState("0");
  const [endSec, setEndSec] = useState("10");
  const [gainPct, setGainPct] = useState(100);
  const [fadeSec, setFadeSec] = useState("0.5");
  const [outUrl, setOutUrl] = useState("");
  const [error, setError] = useState<ToolErrorDetail | null>(null);

  const loadMedia = async (files: File[]) => {
    const file = files[0];
    if (!file) return;
    setFileName(file.name);
    try {
      const ctx = new AudioContext();
      const buf = await ctx.decodeAudioData(await file.arrayBuffer());
      setAudioBuf(buf);
      setStartSec("0");
      setEndSec(buf.duration.toFixed(2));
      setError(null);
      await ctx.close();
    } catch (err) {
      setError({ title: "Decode failed", reason: err instanceof Error ? err.message : "Could not extract audio track.", action: "Drop valid MP3, WAV, OGG, or MP4." });
    }
  };

  useEffect(() => {
    if (initialFiles?.[0]) void loadMedia([initialFiles[0]]);
  }, [initialFiles]);

  const exportTrimmedWav = () => {
    if (!audioBuf) return;
    const sr = audioBuf.sampleRate;
    const s = Math.max(0, Math.min(audioBuf.duration, Number(startSec) || 0));
    const e = Math.max(s + 0.05, Math.min(audioBuf.duration, Number(endSec) || audioBuf.duration));
    const startIdx = Math.floor(s * sr);
    const endIdx = Math.floor(e * sr);
    const len = Math.max(1, endIdx - startIdx);
    const offline = new AudioContext();
    const out = offline.createBuffer(audioBuf.numberOfChannels, len, sr);
    const gain = gainPct / 100;
    const fadeSamples = Math.min(Math.floor(len / 2), Math.floor((Number(fadeSec) || 0) * sr));

    for (let ch = 0; ch < audioBuf.numberOfChannels; ch++) {
      const src = audioBuf.getChannelData(ch);
      const dst = out.getChannelData(ch);
      for (let i = 0; i < len; i++) {
        let env = 1;
        if (fadeSamples > 0) {
          if (i < fadeSamples) env = i / fadeSamples;
          else if (i > len - fadeSamples) env = (len - i) / fadeSamples;
        }
        dst[i] = (src[startIdx + i] ?? 0) * gain * env;
      }
    }
    void offline.close();
    const wavBlob = encodeAudioBufferToWav(out);
    if (outUrl) URL.revokeObjectURL(outUrl);
    setOutUrl(URL.createObjectURL(wavBlob));
  };

  useSyncToolStatus(audioBuf ? `${audioBuf.duration.toFixed(2)}s decoded · ${audioBuf.sampleRate} Hz` : "Drop audio or video", error, false);

  return (
    <ToolPage wide>
      <ToolActionBar>
        <div className="flex flex-wrap items-center gap-3">
          <div className="w-28"><NumField label="Start (s)" value={startSec} onChange={setStartSec} min={0} step={0.1} /></div>
          <div className="w-28"><NumField label="End (s)" value={endSec} onChange={setEndSec} min={0.1} step={0.1} /></div>
          <div className="w-28"><NumField label="Fade (s)" value={fadeSec} onChange={setFadeSec} min={0} step={0.1} /></div>
          <div className="w-40"><Slider label={`Volume (${gainPct}%)`} value={gainPct} min={10} max={250} onChange={setGainPct} /></div>
        </div>
        <div className="flex items-center gap-1.5">
          <Button size="sm" variant="primary" disabled={!audioBuf} onClick={exportTrimmedWav}>
            Trim &amp; Export WAV
          </Button>
          {outUrl ? (
            <a href={outUrl} download="trimmed-audio.wav" className="inline-flex h-8 items-center gap-1.5 rounded-[var(--r)] border border-[var(--accent)] bg-[var(--accent)] px-3 text-[12.5px] font-semibold text-[var(--accent-fg)] no-underline hover:bg-[var(--accent-hover)]">
              <Download className="h-3.5 w-3.5" /> Download .WAV
            </a>
          ) : null}
        </div>
      </ToolActionBar>

      <ToolErrorBanner error={error} />

      <Dropzone onFiles={loadMedia} accept="audio/*,video/*" title={fileName || "Drop audio or video file to trim, extract track, fade, or boost volume"} badges={["MP3", "WAV", "MP4", "WebM"]} />

      {outUrl ? (
        <div className="card p-4">
          <p className="label mb-2">Trimmed Output Preview</p>
          <audio controls src={outUrl} className="w-full"><track kind="captions" /></audio>
        </div>
      ) : null}
    </ToolPage>
  );
}
