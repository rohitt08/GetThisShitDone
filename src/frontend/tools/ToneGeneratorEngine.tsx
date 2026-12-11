"use client";

import { Play, Square } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { NumField, Select, Slider, ToolActionBar, ToolPage, useSyncToolStatus } from "@frontend/workspace";
import { Button } from "@frontend/components/Button";
import type { ToolEngineProps } from "@backend/catalog/types";

type ToneMode = "tone" | "noise" | "sweep" | "binaural" | "dtmf" | "metronome";

const DTMF_FREQS: Record<string, [number, number]> = {
  "1": [697, 1209], "2": [697, 1336], "3": [697, 1477],
  "4": [770, 1209], "5": [770, 1336], "6": [770, 1477],
  "7": [852, 1209], "8": [852, 1336], "9": [852, 1477],
  "*": [941, 1209], "0": [941, 1336], "#": [941, 1477],
};

export default function ToneGeneratorEngine({ preset }: ToolEngineProps) {
  const initMode: ToneMode =
    typeof preset?.mode === "string" && ["tone", "noise", "sweep", "binaural", "dtmf", "metronome"].includes(preset.mode)
      ? (preset.mode as ToneMode)
      : "tone";

  const [mode, setMode] = useState<ToneMode>(initMode);
  const [freq, setFreq] = useState("440");
  const [beatHz, setBeatHz] = useState("10");
  const [bpm, setBpm] = useState("120");
  const [waveform, setWaveform] = useState<OscillatorType>("sine");
  const [volume, setVolume] = useState(25);
  const [playing, setPlaying] = useState(false);

  const ctxRef = useRef<AudioContext | null>(null);
  const timerRef = useRef<number | null>(null);

  const stopAudio = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (ctxRef.current) {
      void ctxRef.current.close();
      ctxRef.current = null;
    }
    setPlaying(false);
  };

  useEffect(() => stopAudio, []);

  const startSynth = () => {
    stopAudio();
    const ctx = new AudioContext();
    ctxRef.current = ctx;
    const gain = ctx.createGain();
    gain.gain.value = volume / 100;
    gain.connect(ctx.destination);

    if (mode === "metronome") {
      const intervalMs = Math.round(60000 / Math.max(30, Number(bpm) || 120));
      const click = () => {
        const osc = ctx.createOscillator();
        const cg = ctx.createGain();
        osc.frequency.value = 1000;
        cg.gain.setValueAtTime(volume / 100, ctx.currentTime);
        cg.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);
        osc.connect(cg);
        cg.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.06);
      };
      click();
      timerRef.current = window.setInterval(click, intervalMs);
      setPlaying(true);
      return;
    }

    if (mode === "noise") {
      const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      src.connect(gain);
      src.start();
      setPlaying(true);
      return;
    }

    if (mode === "binaural") {
      const base = Math.max(60, Number(freq) || 220);
      const beat = Math.max(1, Number(beatHz) || 10);
      const oscL = ctx.createOscillator();
      const oscR = ctx.createOscillator();
      const merger = ctx.createChannelMerger(2);
      oscL.frequency.value = base;
      oscR.frequency.value = base + beat;
      oscL.connect(merger, 0, 0);
      oscR.connect(merger, 0, 1);
      merger.connect(gain);
      oscL.start();
      oscR.start();
      setPlaying(true);
      return;
    }

    const osc = ctx.createOscillator();
    osc.type = waveform;
    const f = Math.max(20, Math.min(18000, Number(freq) || 440));
    osc.frequency.setValueAtTime(f, ctx.currentTime);
    if (mode === "sweep") {
      osc.frequency.exponentialRampToValueAtTime(Math.min(16000, f * 4), ctx.currentTime + 4);
    }
    osc.connect(gain);
    osc.start();
    setPlaying(true);
  };

  const playDtmfKey = (key: string) => {
    const pair = DTMF_FREQS[key];
    if (!pair) return;
    const ctx = new AudioContext();
    const gain = ctx.createGain();
    gain.gain.value = (volume / 100) * 0.5;
    gain.connect(ctx.destination);
    const o1 = ctx.createOscillator();
    const o2 = ctx.createOscillator();
    o1.frequency.value = pair[0];
    o2.frequency.value = pair[1];
    o1.connect(gain);
    o2.connect(gain);
    o1.start();
    o2.start();
    o1.stop(ctx.currentTime + 0.25);
    o2.stop(ctx.currentTime + 0.25);
    setTimeout(() => void ctx.close(), 300);
  };

  useSyncToolStatus(`${mode.toUpperCase()} synthesizer · ${playing ? "Playing" : "Idle"}`, null, playing);

  return (
    <ToolPage wide>
      <ToolActionBar>
        <Select aria-label="Synthesizer mode" value={mode} onChange={(e) => { stopAudio(); setMode(e.target.value as ToneMode); }} className="h-8 w-44 text-[12px]">
          <option value="tone">Pure Tone Oscillator</option>
          <option value="noise">White Noise</option>
          <option value="sweep">Frequency Sweep</option>
          <option value="binaural">Binaural Beats</option>
          <option value="dtmf">DTMF Phone Pad</option>
          <option value="metronome">BPM Metronome</option>
        </Select>
        <div className="w-40"><Slider label={`Volume (${volume}%)`} value={volume} min={1} max={100} onChange={setVolume} /></div>
      </ToolActionBar>

      <div className="card space-y-4 p-6">
        {mode === "dtmf" ? (
          <div className="mx-auto grid max-w-xs grid-cols-3 gap-2">
            {Object.keys(DTMF_FREQS).map((k) => (
              <Button key={k} size="lg" variant="secondary" onClick={() => playDtmfKey(k)}>
                <span className="font-mono text-[18px] font-black">{k}</span>
              </Button>
            ))}
          </div>
        ) : (
          <div className="flex flex-wrap items-end gap-4">
            {mode !== "noise" && mode !== "metronome" ? (
              <div className="w-36"><NumField label="Frequency (Hz)" value={freq} onChange={setFreq} min={20} max={18000} suffix="Hz" /></div>
            ) : null}
            {mode === "binaural" ? (
              <div className="w-36"><NumField label="Beat Offset (Hz)" value={beatHz} onChange={setBeatHz} min={1} max={40} suffix="Hz" /></div>
            ) : null}
            {mode === "metronome" ? (
              <div className="w-36"><NumField label="Tempo (BPM)" value={bpm} onChange={setBpm} min={30} max={240} suffix="BPM" /></div>
            ) : null}
            {mode === "tone" ? (
              <Select aria-label="Waveform" value={waveform} onChange={(e) => setWaveform(e.target.value as OscillatorType)} className="h-9 w-36">
                <option value="sine">Sine Wave</option>
                <option value="square">Square Wave</option>
                <option value="triangle">Triangle Wave</option>
                <option value="sawtooth">Sawtooth</option>
              </Select>
            ) : null}
            <Button size="lg" variant={playing ? "danger" : "primary"} onClick={playing ? stopAudio : startSynth}>
              {playing ? <Square className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              {playing ? "Stop Audio" : "Play Audio"}
            </Button>
          </div>
        )}
      </div>
    </ToolPage>
  );
}
