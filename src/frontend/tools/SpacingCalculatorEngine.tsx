"use client";

import { useMemo, useState } from "react";
import { CalcLayout, NumField, ResultCard } from "@frontend/workspace";

export default function SpacingCalculatorEngine() {
  const [base, setBase] = useState("4");
  const steps = useMemo(() => {
    const unit = Math.max(1, Number(base) || 4);
    const multipliers = [1, 2, 3, 4, 6, 8, 12, 16];
    return multipliers.map((m) => ({
      token: `--space-${m}`,
      px: unit * m,
      rem: Number(((unit * m) / 16).toFixed(4)),
    }));
  }, [base]);

  const cssVars = steps.map((s) => `${s.token}: ${s.rem}rem; /* ${s.px}px */`).join("\n");

  return (
    <CalcLayout
      inputs={
        <div className="space-y-3">
          <NumField label="Base Spacing Unit (px)" value={base} onChange={setBase} min={1} max={16} suffix="px" />
          <div className="space-y-2 pt-2">
            {steps.map((s) => (
              <div key={s.token} className="flex items-center gap-3 text-[12px]">
                <code className="w-24 font-mono font-bold">{s.token}</code>
                <div className="h-3 rounded-[var(--r-xs)] bg-[var(--accent)]" style={{ width: `${Math.min(180, s.px)}px` }} />
                <span className="font-mono text-[var(--ink-3)]">{s.px}px / {s.rem}rem</span>
              </div>
            ))}
          </div>
        </div>
      }
      results={<ResultCard label="CSS Custom Properties" value={cssVars} copyValue={cssVars} highlight />}
      copyAllValue={cssVars}
      statusText={`Base ${base}px · ${steps.length} tokens`}
    />
  );
}
