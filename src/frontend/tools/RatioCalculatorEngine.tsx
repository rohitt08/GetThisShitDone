"use client";

import { useMemo, useState } from "react";
import { CalcLayout, NumField, ResultCard } from "@frontend/workspace";

function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) { const t = y; y = x % y; x = t; }
  return x || 1;
}

export default function RatioCalculatorEngine() {
  const [a, setA] = useState("1920");
  const [b, setB] = useState("1080");
  const [c, setC] = useState("1280");

  const stats = useMemo(() => {
    const na = Math.max(0.0001, Number(a) || 1);
    const nb = Math.max(0.0001, Number(b) || 1);
    const nc = Number(c) || 0;
    const g = gcd(na, nb);
    const solvedD = (nb * nc) / na;
    return {
      simplified: `${Math.round(na / g)} : ${Math.round(nb / g)}`,
      solvedD: Number(solvedD.toFixed(4)),
      decimal: (na / nb).toFixed(4),
    };
  }, [a, b, c]);

  return (
    <CalcLayout
      inputs={
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <NumField label="A" value={a} onChange={setA} />
            <NumField label="B" value={b} onChange={setB} />
          </div>
          <NumField label="Solve Proportion (A : B = C : X) -> C" value={c} onChange={setC} />
        </div>
      }
      results={
        <div className="space-y-3">
          <ResultCard label="Simplified Ratio (A : B)" value={stats.simplified} highlight copyValue={stats.simplified} />
          <ResultCard label={`Solved X (${a}:${b} = ${c}:X)`} value={stats.solvedD} copyValue={String(stats.solvedD)} />
          <ResultCard label="Decimal Ratio (A / B)" value={stats.decimal} copyValue={stats.decimal} />
        </div>
      }
      statusText={`Ratio ${stats.simplified}`}
    />
  );
}
