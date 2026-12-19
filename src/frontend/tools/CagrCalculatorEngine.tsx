"use client";

import { useMemo, useState } from "react";
import { CalcLayout, NumField, ResultCard, Select } from "@frontend/workspace";

export default function CagrCalculatorEngine() {
  const [currency, setCurrency] = useState<"₹" | "$">("₹");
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
      absoluteGain: `${currency}${(e - s).toLocaleString(currency === "₹" ? "en-IN" : "en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
    };
  }, [currency, endVal, startVal, years]);

  return (
    <CalcLayout
      inputs={
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[12px] font-semibold text-[var(--ink-2)]">Currency</span>
            <Select aria-label="Currency" value={currency} onChange={(e) => setCurrency(e.target.value as "₹" | "$")} className="h-8 w-24 text-[12px]">
              <option value="₹">INR ₹</option>
              <option value="$">USD $</option>
            </Select>
          </div>
          <NumField label={`Beginning Value (${currency})`} value={startVal} onChange={setStartVal} min={0.01} prefix={currency} />
          <NumField label={`Ending Value (${currency})`} value={endVal} onChange={setEndVal} min={0} prefix={currency} />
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
