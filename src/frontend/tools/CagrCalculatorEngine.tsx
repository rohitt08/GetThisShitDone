"use client";

import { useMemo, useState } from "react";
import { CalcLayout, NumField, ResultCard } from "@frontend/workspace";

export default function CagrCalculatorEngine() {
  const [startVal, setStartVal] = useState("10000");
  const [endVal, setEndVal] = useState("24500");
  const [years, setYears] = useState("5");

  const stats = useMemo(() => {
    const s = Math.max(0.01, Number(startVal) || 1);
    const e = Math.max(0, Number(endVal) || 0);
    const y = Math.max(0.1, Number(years) || 1);
    const cagr = ((e / s) ** (1 / y) - 1) * 100;
    const totalReturn = ((e - s) / s) * 100;
    return {
      cagrPct: `${cagr.toFixed(2)}%`,
      totalReturnPct: `${totalReturn.toFixed(2)}%`,
      absoluteGain: `$${(e - s).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
    };
  }, [endVal, startVal, years]);

  return (
    <CalcLayout
      inputs={
        <div className="space-y-3">
          <NumField label="Beginning Value ($)" value={startVal} onChange={setStartVal} min={0.01} prefix="$" />
          <NumField label="Ending Value ($)" value={endVal} onChange={setEndVal} min={0} prefix="$" />
          <NumField label="Period (Years)" value={years} onChange={setYears} min={0.1} step={0.5} suffix="yrs" />
        </div>
      }
      results={
        <div className="space-y-3">
          <ResultCard label="Compound Annual Growth Rate (CAGR)" value={stats.cagrPct} highlight copyValue={stats.cagrPct} />
          <ResultCard label="Cumulative Growth" value={stats.totalReturnPct} copyValue={stats.totalReturnPct} />
          <ResultCard label="Total Net Gain" value={stats.absoluteGain} copyValue={stats.absoluteGain} />
        </div>
      }
      statusText={`CAGR ${stats.cagrPct}`}
    />
  );
}
