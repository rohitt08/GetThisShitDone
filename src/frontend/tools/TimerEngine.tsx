"use client";

import { Flag, Pause, Play, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { NumField, SegmentedControl, ToolActionBar, ToolPage, useSyncToolStatus } from "@frontend/workspace";
import { WorkbenchPane } from "@frontend/workspace/WorkbenchPane";
import { Button } from "@frontend/components/Button";
import type { ToolEngineProps } from "@backend/catalog/types";

type TimerMode = "stopwatch" | "timer" | "pomodoro";

function playChime() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(660, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.18);
    gain.gain.setValueAtTime(0.25, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.5);
  } catch {
    // ignore audio unavailability in headless test
  }
}

function formatMs(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  const dec = Math.floor((ms % 1000) / 100);
  return `${h > 0 ? `${String(h).padStart(2, "0")}:` : ""}${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}.${dec}`;
}

export default function TimerEngine({ preset }: ToolEngineProps) {
  const initMode: TimerMode =
    preset?.mode === "stopwatch" || preset?.mode === "pomodoro" ? (preset.mode as TimerMode) : "timer";
  const [mode, setMode] = useState<TimerMode>(initMode);
  const [minutesInput, setMinutesInput] = useState(initMode === "pomodoro" ? "25" : "5");
  const [running, setRunning] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [remainingMs, setRemainingMs] = useState(() => (initMode === "pomodoro" ? 25 : 5) * 60000);
  const [laps, setLaps] = useState<string[]>([]);
  const lastTickRef = useRef<number>(0);

  useEffect(() => {
    if (!running) return;
    lastTickRef.current = Date.now();
    const id = window.setInterval(() => {
      const now = Date.now();
      const dt = now - lastTickRef.current;
      lastTickRef.current = now;
      if (mode === "stopwatch") {
        setElapsedMs((e) => e + dt);
      } else {
        setRemainingMs((rem) => {
          const next = rem - dt;
          if (next <= 0) {
            setRunning(false);
            playChime();
            return 0;
          }
          return next;
        });
      }
    }, 100);
    return () => window.clearInterval(id);
  }, [mode, running]);

  const resetTimer = (nextMode = mode, minsStr = minutesInput) => {
    setRunning(false);
    setElapsedMs(0);
    setLaps([]);
    const mins = nextMode === "pomodoro" ? 25 : Math.max(0.1, Number(minsStr) || 5);
    setRemainingMs(Math.round(mins * 60000));
  };

  const displayStr = mode === "stopwatch" ? formatMs(elapsedMs) : formatMs(remainingMs);
  useSyncToolStatus(`${mode.toUpperCase()} · ${displayStr}`, null, running);

  return (
    <ToolPage wide>
      <ToolActionBar>
        <SegmentedControl
          ariaLabel="Timer mode"
          options={[
            { value: "stopwatch", label: "Stopwatch" },
            { value: "timer", label: "Countdown" },
            { value: "pomodoro", label: "Pomodoro (25m)" },
          ]}
          value={mode}
          onChange={(m) => {
            setMode(m);
            resetTimer(m, m === "pomodoro" ? "25" : minutesInput);
          }}
        />
        {mode !== "stopwatch" ? (
          <div className="w-32">
            <NumField
              label="Minutes"
              value={minutesInput}
              min={1}
              max={180}
              onChange={(v) => {
                setMinutesInput(v);
                setRemainingMs(Math.max(1, Number(v) || 1) * 60000);
              }}
            />
          </div>
        ) : null}
      </ToolActionBar>

      <div className="card flex flex-col items-center justify-center gap-6 p-10 text-center">
        <p className="font-mono text-[56px] font-black tabular-nums tracking-tight text-[var(--ink)] md:text-[72px]">
          {displayStr}
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <Button size="lg" variant="primary" onClick={() => setRunning((r) => !r)}>
            {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            {running ? "Pause" : "Start"}
          </Button>
          {mode === "stopwatch" ? (
            <Button size="lg" variant="secondary" disabled={!running} onClick={() => setLaps((l) => [displayStr, ...l])}>
              <Flag className="h-4 w-4" />
              Lap
            </Button>
          ) : null}
          <Button size="lg" variant="ghost" onClick={() => resetTimer()}>
            <RotateCcw className="h-4 w-4" />
            Reset
          </Button>
        </div>
      </div>

      {laps.length > 0 ? (
        <WorkbenchPane title="Laps" badge={`${laps.length}`}>
          <div className="divide-y divide-[var(--line-soft)] font-mono text-[13px]">
            {laps.map((l, i) => (
              <div key={i} className="flex justify-between px-4 py-2">
                <span>Lap {laps.length - i}</span>
                <span className="font-bold">{l}</span>
              </div>
            ))}
          </div>
        </WorkbenchPane>
      ) : null}
    </ToolPage>
  );
}
