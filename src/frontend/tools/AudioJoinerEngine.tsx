"use client";

import { Download } from "lucide-react";
import { useState } from "react";
import { Dropzone, ToolActionBar, ToolErrorBanner, ToolPage, useSyncToolStatus, type ToolError } from "@frontend/workspace";
import { Button } from "@frontend/components/Button";
import { useObjectUrl } from "@frontend/hooks/useObjectUrl";
import { encodeAudioBufferToWav } from "@backend/processors/audio-dsp";

async function resampleBuffer(buf: AudioBuffer, targetRate: number, targetChannels: number): Promise<AudioBuffer> {
  if (buf.sampleRate === targetRate && buf.numberOfChannels === targetChannels) {
    return buf;
  }
  const targetLen = Math.max(1, Math.round(buf.duration * targetRate));
  const offline = new OfflineAudioContext(targetChannels, targetLen, targetRate);
  const src = offline.createBufferSource();
  src.buffer = buf;
  src.connect(offline.destination);
  src.start(0);
  return offline.startRendering();
}

export default function AudioJoinerEngine() {
  const [clips, setClips] = useState<Array<{ name: string; buffer: AudioBuffer }>>([]);
  const { url: joinedUrl, setUrl: setJoinedUrl } = useObjectUrl();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<ToolError | null>(null);

  const addClips = async (files: File[]) => {
    setError(null);
    const ctx = new AudioContext();
    const added: Array<{ name: string; buffer: AudioBuffer }> = [];
    const failed: string[] = [];
    try {
      for (const f of files) {
        try {
          const buffer = await ctx.decodeAudioData(await f.arrayBuffer());
          added.push({ name: f.name, buffer });
        } catch {
          failed.push(f.name);
        }
      }
    } finally {
      await ctx.close().catch(() => undefined);
    }
    if (failed.length > 0) {
      setError({
        title: "Some clips could not be decoded",
        reason: `Skipped unsupported file(s): ${failed.join(", ")}`,
        action: "Use valid MP3, WAV, OGG, AAC, or FLAC audio files.",
      });
    }
    setClips((prev) => [...prev, ...added]);
  };

  const mergeClips = async () => {
    if (clips.length === 0) return;
    setBusy(true);
    setError(null);
    const ctx = new AudioContext();
    try {
      const targetRate = clips[0]!.buffer.sampleRate;
      const targetChannels = Math.max(...clips.map((c) => c.buffer.numberOfChannels));
      const resampled = await Promise.all(
        clips.map((c) => resampleBuffer(c.buffer, targetRate, targetChannels))
      );
      const totalLen = resampled.reduce((s, b) => s + b.length, 0);
      const out = ctx.createBuffer(targetChannels, totalLen, targetRate);
      let offset = 0;
      for (const buf of resampled) {
        for (let ch = 0; ch < targetChannels; ch++) {
          out.getChannelData(ch).set(buf.getChannelData(ch), offset);
        }
        offset += buf.length;
      }
      setJoinedUrl(URL.createObjectURL(encodeAudioBufferToWav(out)));
    } catch (err) {
      setError({
        title: "Audio merge failed",
        reason: err instanceof Error ? err.message : "Could not resample and join audio clips.",
        action: "Try fewer or shorter audio clips.",
      });
    } finally {
      await ctx.close().catch(() => undefined);
      setBusy(false);
    }
  };

  useSyncToolStatus(`${clips.length} clips loaded`, error, busy);

  return (
    <ToolPage wide>
      <ToolActionBar>
        <Button size="sm" variant="primary" disabled={clips.length === 0 || busy} onClick={() => void mergeClips()}>
          {busy ? "Merging…" : "Join Clips & Build WAV"}
        </Button>
        {joinedUrl ? (
          <a href={joinedUrl} download="joined-audio.wav" className="inline-flex h-8 items-center gap-1.5 rounded-[var(--r)] border border-[var(--accent)] bg-[var(--accent)] px-3 text-[12.5px] font-semibold text-[var(--accent-fg)] no-underline hover:bg-[var(--accent-hover)]">
            <Download className="h-3.5 w-3.5" /> Download Joined WAV
          </a>
        ) : null}
      </ToolActionBar>

      <ToolErrorBanner error={error} onDismiss={() => setError(null)} />

      <Dropzone onFiles={addClips} multiple accept="audio/*" title={clips.length > 0 ? `${clips.length} clips queued — drop more to append` : "Drop multiple audio files to join sequentially"} badges={["WAV", "MP3", "OGG", "Auto-Resample"]} />

      {joinedUrl ? (
        <div className="card p-4">
          <audio controls src={joinedUrl} className="w-full"><track kind="captions" /></audio>
        </div>
      ) : null}
    </ToolPage>
  );
}
