"use client";

import { useState } from "react";
import { CalcLayout, NumField, ResultCard } from "@frontend/workspace";

export default function PercentageCalculatorEngine() {
  const [x1, setX1] = useState("15");
  const [y1, setY1] = useState("240");
  const [fromV, setFromV] = useState("80");
  const [toV, setToV] = useState("100");

  const nX = Number(x1) || 0;
  const nY = Number(y1) || 0;
  const partVal = (nX / 100) * nY;
  const sharePct = nY !== 0 ? (nX / nY) * 100 : 0;
  const f = Number(fromV) || 0;
  const t = Number(toV) || 0;
  const changePct = f !== 0 ? ((t - f) / Math.abs(f)) * 100 : 0;

  return (
    <CalcLayout
      inputs={
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-2">
            <NumField label="X value" value={x1} onChange={setX1} />
            <NumField label="Y value" value={y1} onChange={setY1} />
          </div>
          <div className="grid grid-cols-2 gap-2 border-t border-[var(--line-soft)] pt-3">
            <NumField label="Change From" value={fromV} onChange={setFromV} />
            <NumField label="Change To" value={toV} onChange={setToV} />
          </div>
        </div>
      }
      results={
        <div className="space-y-3">
          <ResultCard label={`What is ${nX}% of ${nY}?`} value={Number(partVal.toFixed(4))} copyValue={String(partVal)} highlight />
          <ResultCard label={`${nX} is what % of ${nY}?`} value={`${sharePct.toFixed(2)}%`} copyValue={`${sharePct.toFixed(2)}%`} />
          <ResultCard label={`% Change (${f} -> ${t})`} value={`${changePct >= 0 ? "+" : ""}${changePct.toFixed(2)}%`} copyValue={`${changePct.toFixed(2)}%`} />
        </div>
      }
      statusText={`${partVal} · ${changePct >= 0 ? "+" : ""}${changePct.toFixed(1)}%`}
    />
  );
}
