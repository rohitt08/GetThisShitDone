"use client";

import { Download } from "lucide-react";
import { useEffect, useState } from "react";
import { Dropzone, Select, Slider, ToolActionBar, ToolErrorBanner, ToolPage, useSyncToolStatus } from "@frontend/workspace";
import { Button } from "@frontend/components/Button";
import type { ToolEngineProps, ToolErrorDetail } from "@backend/catalog/types";
import { encodeAudioBufferToWav } from "@backend/processors/audio-dsp";

type AudioOp = "normalize" | "reverse" | "speed" | "silence" | "mono" | "convert";

export default function AudioToolsEngine({ preset, initialFiles }: ToolEngineProps) {
  const initOp: AudioOp =
    typeof preset?.op === "string" && ["normalize", "reverse", "speed", "silence", "mono", "convert"].includes(preset.op)
      ? (preset.op as AudioOp)
      : "normalize";

  const [op, setOp] = useState<AudioOp>(initOp);
  const [speedPct, setSpeedPct] = useState(125);
  const [audioBuf, setAudioBuf] = useState<AudioBuffer | null>(null);
  const [fileName, setFileName] = useState("");
  const [outUrl, setOutUrl] = useState("");
  const [error, setError] = useState<ToolErrorDetail | null>(null);

  const loadAudio = async (files: File[]) => {
    const file = files[0];
    if (!file) return;
    setFileName(file.name);
    try {
      const ctx = new AudioContext();
      const buf = await ctx.decodeAudioData(await file.arrayBuffer());
      setAudioBuf(buf);
      setError(null);
      await ctx.close();
    } catch (err) {
      setError({ title: "Decode error", reason: err instanceof Error ? err.message : "Could not decode audio.", action: "Try MP3 or WAV." });
    }
  };

  useEffect(() => {
    if (initialFiles?.[0]) void loadAudio([initialFiles[0]]);
  }, [initialFiles]);

  const processAudio = () => {
    if (!audioBuf) return;
    const ctx = new AudioContext();
    const sr = audioBuf.sampleRate;
    const chCount = op === "mono" ? 1 : audioBuf.numberOfChannels;
    let outLen = audioBuf.length;

    if (op === "speed") outLen = Math.max(1, Math.floor(audioBuf.length / (speedPct / 100)));

    let startKeep = 0;
    let endKeep = audioBuf.length;
    if (op === "silence") {
      const ch0 = audioBuf.getChannelData(0);
      while (startKeep < ch0.length && Math.abs(ch0[startKeep]!) < 0.01) startKeep++;
      while (endKeep > startKeep && Math.abs(ch0[endKeep - 1]!) < 0.01) endKeep--;
      outLen = Math.max(1, endKeep - startKeep);
    }

    const out = ctx.createBuffer(chCount, outLen, sr);
    if (op === "mono" && audioBuf.numberOfChannels > 1) {
      const l = audioBuf.getChannelData(0);
      const r = audioBuf.getChannelData(1);
      const dst = out.getChannelData(0);
      for (let i = 0; i < outLen; i++) dst[i] = ((l[i] ?? 0) + (r[i] ?? 0)) * 0.5;
    } else {
      let peak = 0;
      for (let ch = 0; ch < chCount; ch++) {
        const src = audioBuf.getChannelData(ch);
        for (let i = 0; i < src.length; i++) peak = Math.max(peak, Math.abs(src[i]!));
      }
      const normScale = op === "normalize" && peak > 0 ? 0.94 / peak : 1;

      for (let ch = 0; ch < chCount; ch++) {
        const src = audioBuf.getChannelData(ch);
        const dst = out.getChannelData(ch);
        for (let i = 0; i < outLen; i++) {
          if (op === "reverse") dst[i] = src[outLen - 1 - i] ?? 0;
          else if (op === "speed") dst[i] = src[Math.min(src.length - 1, Math.floor(i * (speedPct / 100)))] ?? 0;
          else if (op === "silence") dst[i] = src[startKeep + i] ?? 0;
          else dst[i] = (src[i] ?? 0) * normScale;
        }
      }
    }

    void ctx.close();
    if (outUrl) URL.revokeObjectURL(outUrl);
    setOutUrl(URL.createObjectURL(encodeAudioBufferToWav(out)));
  };

  useSyncToolStatus(audioBuf ? `Ready · ${audioBuf.duration.toFixed(2)}s (${op})` : "Drop audio file", error, false);

  return (
    <ToolPage wide>
      <ToolActionBar>
        <div className="flex flex-wrap items-center gap-3">
          <Select aria-label="DSP operation" value={op} onChange={(e) => setOp(e.target.value as AudioOp)} className="h-8 w-48 text-[12px]">
            <option value="normalize">Normalize Volume (-0.5dB)</option>
            <option value="reverse">Reverse Audio</option>
            <option value="speed">Change Speed / Tempo</option>
            <option value="silence">Trim Edge Silence</option>
            <option value="mono">Stereo → Mono Mixdown</option>
            <option value="convert">Convert to PCM WAV</option>
          </Select>
          {op === "speed" ? (
            <div className="w-40"><Slider label={`Speed (${speedPct}%)`} value={speedPct} min={50} max={200} onChange={setSpeedPct} /></div>
          ) : null}
        </div>
        <div className="flex items-center gap-1.5">
          <Button size="sm" variant="primary" disabled={!audioBuf} onClick={processAudio}>Process Audio</Button>
          {outUrl ? (
            <a href={outUrl} download={`audio-${op}.wav`} className="inline-flex h-8 items-center gap-1.5 rounded-[var(--r)] border border-[var(--accent)] bg-[var(--accent)] px-3 text-[12.5px] font-semibold text-[var(--accent-fg)] no-underline hover:bg-[var(--accent-hover)]">
              <Download className="h-3.5 w-3.5" /> Download .WAV
            </a>
          ) : null}
        </div>
      </ToolActionBar>

      <ToolErrorBanner error={error} />
      <Dropzone onFiles={loadAudio} accept="audio/*" title={fileName || "Drop any audio file to reverse, normalize, strip silence, or change speed"} badges={["Web Audio DSP", "WAV Export"]} />

      {outUrl ? (
        <div className="card p-4">
          <audio controls src={outUrl} className="w-full"><track kind="captions" /></audio>
        </div>
      ) : null}
    </ToolPage>
  );
}
