"use client";

import { useMemo, useState } from "react";
import { CalcLayout, Input, ResultCard, SegmentedControl } from "@frontend/workspace";

function parseHmsToSec(hms: string): number {
  const parts = hms.trim().split(":").map(Number);
  if (parts.some(Number.isNaN)) return 0;
  if (parts.length === 3) return parts[0]! * 3600 + parts[1]! * 60 + parts[2]!;
  if (parts.length === 2) return parts[0]! * 60 + parts[1]!;
  return parts[0] ?? 0;
}

function formatHms(sec: number): string {
  const neg = sec < 0;
  const sAbs = Math.abs(Math.round(sec));
  const h = Math.floor(sAbs / 3600);
  const m = Math.floor((sAbs % 3600) / 60);
  const s = sAbs % 60;
  return `${neg ? "-" : ""}${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export default function TimeCalculatorEngine() {
  const [timeA, setTimeA] = useState("02:45:30");
  const [timeB, setTimeB] = useState("01:30:45");
  const [op, setOp] = useState<"add" | "sub">("add");

  const res = useMemo(() => {
    const a = parseHmsToSec(timeA);
    const b = parseHmsToSec(timeB);
    const totalSec = op === "add" ? a + b : a - b;
    return {
      hms: formatHms(totalSec),
      totalHours: (totalSec / 3600).toFixed(4),
      totalMinutes: (totalSec / 60).toFixed(2),
      totalSeconds: totalSec,
    };
  }, [op, timeA, timeB]);

  return (
    <CalcLayout
      controls={
        <SegmentedControl
          ariaLabel="Time operation"
          options={[{ value: "add", label: "Add (+)" }, { value: "sub", label: "Subtract (-)" }]}
          value={op}
          onChange={setOp}
        />
      }
      inputs={
        <div className="space-y-3">
          <div><label htmlFor="ta" className="text-[12px] font-semibold">Duration A (HH:MM:SS)</label><Input id="ta" monospace value={timeA} onChange={(e) => setTimeA(e.target.value)} /></div>
          <div><label htmlFor="tb" className="text-[12px] font-semibold">Duration B (HH:MM:SS)</label><Input id="tb" monospace value={timeB} onChange={(e) => setTimeB(e.target.value)} /></div>
        </div>
      }
      results={
        <div className="space-y-3">
          <ResultCard label="Result (HH:MM:SS)" value={res.hms} copyValue={res.hms} highlight />
          <ResultCard label="Total Hours" value={res.totalHours} />
          <ResultCard label="Total Minutes" value={res.totalMinutes} />
          <ResultCard label="Total Seconds" value={res.totalSeconds} />
        </div>
      }
      statusText={`Result: ${res.hms}`}
    />
  );
}
