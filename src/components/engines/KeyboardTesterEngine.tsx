"use client";

import { useEffect, useState } from "react";
import { InspectorMetricGrid, InspectorSection, ToolActionBar, ToolPage, useSyncToolStatus } from "@/components/tool";
import { Button } from "@/components/ui/Button";

interface KeyRecord {
  id: number;
  key: string;
  code: string;
  which: number;
  location: string;
  modifiers: string[];
  repeat: boolean;
}

const LOC_NAMES: Record<number, string> = {
  0: "Standard",
  1: "Left",
  2: "Right",
  3: "Numpad",
};

export default function KeyboardTesterEngine() {
  const [lastKey, setLastKey] = useState<KeyRecord | null>(null);
  const [history, setHistory] = useState<KeyRecord[]>([]);

  useEffect(() => {
    const onKeyDown = (ev: KeyboardEvent) => {
      const modifiers: string[] = [];
      if (ev.shiftKey) modifiers.push("Shift");
      if (ev.ctrlKey) modifiers.push("Ctrl");
      if (ev.altKey) modifiers.push("Alt");
      if (ev.metaKey) modifiers.push("Meta");

      const rec: KeyRecord = {
        id: Date.now() + Math.random(),
        key: ev.key === " " ? "Space ( )" : ev.key,
        code: ev.code,
        which: ev.which || ev.keyCode,
        location: LOC_NAMES[ev.location] ?? String(ev.location),
        modifiers,
        repeat: ev.repeat,
      };
      setLastKey(rec);
      setHistory((prev) => [rec, ...prev].slice(0, 30));
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useSyncToolStatus(
    lastKey ? `${lastKey.code} (keyCode ${lastKey.which})` : "Press any key to inspect",
    null,
    false
  );

  return (
    <ToolPage wide>
      <ToolActionBar>
        <p className="text-[13px] font-semibold text-[var(--ink-2)]">
          Press any key on your keyboard to inspect DOM KeyboardEvent fields in real time.
        </p>
        <Button size="sm" variant="ghost" onClick={() => { setLastKey(null); setHistory([]); }} disabled={history.length === 0}>
          Clear history
        </Button>
      </ToolActionBar>

      <div className="card flex min-h-[140px] flex-col items-center justify-center p-6 text-center">
        {lastKey ? (
          <>
            <span className="rounded-[var(--r)] border-2 border-[var(--edge-strong)] bg-[var(--cat)] px-6 py-3 font-mono text-[32px] font-extrabold text-[var(--on-cat)] shadow-[var(--sh)]">
              {lastKey.key}
            </span>
            <p className="mt-3 font-mono text-[13px] text-[var(--ink-2)]">
              event.code: <strong>{lastKey.code}</strong> · event.which: <strong>{lastKey.which}</strong>
            </p>
          </>
        ) : (
          <p className="text-[16px] font-bold text-[var(--ink-3)]">Waiting for keypress…</p>
        )}
      </div>

      {lastKey ? (
        <InspectorMetricGrid
          metrics={[
            { label: "event.key", value: lastKey.key, copyValue: lastKey.key },
            { label: "event.code", value: lastKey.code, copyValue: lastKey.code },
            { label: "keyCode / which", value: lastKey.which },
            { label: "Location", value: lastKey.location, monospace: false },
            { label: "Modifiers", value: lastKey.modifiers.length > 0 ? lastKey.modifiers.join(" + ") : "None", monospace: false },
            { label: "Auto Repeat", value: lastKey.repeat ? "Yes" : "No", monospace: false },
          ]}
        />
      ) : null}

      {history.length > 0 ? (
        <InspectorSection title="Recent Keypresses" badge={`${history.length}`}>
          <div className="flex flex-wrap gap-1.5 font-mono text-[12px]">
            {history.map((h) => (
              <span key={h.id} className="rounded border border-[var(--edge)] bg-[var(--surface-2)] px-2 py-1">
                {h.key} <span className="opacity-60">({h.code})</span>
              </span>
            ))}
          </div>
        </InspectorSection>
      ) : null}
    </ToolPage>
  );
}
