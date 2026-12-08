"use client";

import { Download } from "lucide-react";
import { useState } from "react";
import { Dropzone, ToolActionBar, ToolPage, useSyncToolStatus } from "@/components/tool";
import { Button } from "@/components/ui/Button";
import { encodeAudioBufferToWav } from "@/lib/tools/audio-dsp";

export default function AudioJoinerEngine() {
  const [clips, setClips] = useState<Array<{ name: string; buffer: AudioBuffer }>>([]);
  const [joinedUrl, setJoinedUrl] = useState("");

  const addClips = async (files: File[]) => {
    const ctx = new AudioContext();
    const added: Array<{ name: string; buffer: AudioBuffer }> = [];
    for (const f of files) {
      try {
        const buffer = await ctx.decodeAudioData(await f.arrayBuffer());
        added.push({ name: f.name, buffer });
      } catch {
        // skip unsupported clip
      }
    }
    await ctx.close();
    setClips((prev) => [...prev, ...added]);
  };

  const mergeClips = () => {
    if (clips.length === 0) return;
    const sr = clips[0]!.buffer.sampleRate;
    const totalLen = clips.reduce((s, c) => s + c.buffer.length, 0);
    const ctx = new AudioContext();
    const out = ctx.createBuffer(clips[0]!.buffer.numberOfChannels, totalLen, sr);
    let offset = 0;
    for (const c of clips) {
      for (let ch = 0; ch < out.numberOfChannels; ch++) {
        const src = c.buffer.getChannelData(Math.min(ch, c.buffer.numberOfChannels - 1));
        out.getChannelData(ch).set(src, offset);
      }
      offset += c.buffer.length;
    }
    void ctx.close();
    if (joinedUrl) URL.revokeObjectURL(joinedUrl);
    setJoinedUrl(URL.createObjectURL(encodeAudioBufferToWav(out)));
  };

  useSyncToolStatus(`${clips.length} clips loaded`, null, false);

  return (
    <ToolPage wide>
      <ToolActionBar>
        <Button size="sm" variant="primary" disabled={clips.length === 0} onClick={mergeClips}>
          Join Clips &amp; Build WAV
        </Button>
        {joinedUrl ? (
          <a href={joinedUrl} download="joined-audio.wav" className="press inline-flex h-8 items-center gap-1.5 rounded-[var(--r-sm)] border border-[var(--edge)] bg-[var(--mint)] px-3 text-[12.5px] font-bold text-[var(--on-cat)] no-underline">
            <Download className="h-3.5 w-3.5" /> Download Joined WAV
          </a>
        ) : null}
      </ToolActionBar>

      <Dropzone onFiles={addClips} multiple accept="audio/*" title={clips.length > 0 ? `${clips.length} clips queued — drop more to append` : "Drop multiple audio files to join sequentially"} badges={["WAV", "MP3", "OGG"]} />

      {joinedUrl ? (
        <div className="card p-4">
          <audio controls src={joinedUrl} className="w-full"><track kind="captions" /></audio>
        </div>
      ) : null}
    </ToolPage>
  );
}
