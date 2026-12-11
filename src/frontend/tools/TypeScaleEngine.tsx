"use client";

import { useMemo, useState } from "react";
import { CalcLayout, NumField, ResultCard, Select } from "@frontend/workspace";

const RATIOS = [
  { label: "Minor Second (1.067)", value: "1.067" },
  { label: "Major Second (1.125)", value: "1.125" },
  { label: "Minor Third (1.200)", value: "1.2" },
  { label: "Major Third (1.250)", value: "1.25" },
  { label: "Perfect Fourth (1.333)", value: "1.333" },
  { label: "Augmented Fourth (1.414)", value: "1.414" },
  { label: "Golden Ratio (1.618)", value: "1.618" },
] as const;

export default function TypeScaleEngine() {
  const [basePx, setBasePx] = useState("16");
  const [ratio, setRatio] = useState("1.25");

  const steps = useMemo(() => {
    const base = Math.max(8, Number(basePx) || 16);
    const r = Math.max(1.01, Number(ratio) || 1.25);
    const labels = [
      { tag: "h1", pow: 5 },
      { tag: "h2", pow: 4 },
      { tag: "h3", pow: 3 },
      { tag: "h4", pow: 2 },
      { tag: "h5", pow: 1 },
      { tag: "body", pow: 0 },
      { tag: "small", pow: -1 },
    ];
    return labels.map((l) => {
      const px = base * r ** l.pow;
      return {
        tag: l.tag,
        px: Number(px.toFixed(2)),
        rem: Number((px / 16).toFixed(3)),
      };
    });
  }, [basePx, ratio]);

  const cssVars = steps.map((s) => `--text-${s.tag}: ${s.rem}rem; /* ${s.px}px */`).join("\n");

  return (
    <CalcLayout
      controls={
        <Select aria-label="Scale ratio" value={ratio} onChange={(e) => setRatio(e.target.value)} className="h-8 w-52 text-[12px]">
          {RATIOS.map((r) => (
            <option key={r.value} value={r.value}>{r.label}</option>
          ))}
        </Select>
      }
      inputs={
        <div className="space-y-4">
          <NumField label="Base Font Size (px)" value={basePx} onChange={setBasePx} min={8} max={32} suffix="px" />
          <div className="space-y-2 border-t border-[var(--line-soft)] pt-3">
            {steps.map((s) => (
              <div key={s.tag} className="flex items-baseline justify-between gap-2 border-b border-[var(--line-soft)] pb-1">
                <span style={{ fontSize: `${Math.min(42, s.px)}px` }} className="truncate font-bold leading-tight text-[var(--ink)]">
                  {s.tag.toUpperCase()} — Specimen
                </span>
                <span className="shrink-0 font-mono text-[11.5px] text-[var(--ink-3)]">{s.px}px ({s.rem}rem)</span>
              </div>
            ))}
          </div>
        </div>
      }
      results={<ResultCard label="CSS Type Scale Tokens" value={cssVars} copyValue={cssVars} highlight />}
      copyAllValue={cssVars}
      statusText={`Base ${basePx}px · Ratio ${ratio}`}
    />
  );
}
