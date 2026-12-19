"use client";

import { useMemo, useState } from "react";
import { CalcLayout, InspectorSection, NumField, ResultCard, Select } from "@frontend/workspace";
import { calculateCompoundInterest } from "@backend/processors/finance";

export default function CompoundInterestEngine() {
  const [currency, setCurrency] = useState<"₹" | "$">("₹");
  const [principal, setPrincipal] = useState("10000");
  const [monthly, setMonthly] = useState("400");
  const [rate, setRate] = useState("8");
  const [years, setYears] = useState("15");
  const [freq, setFreq] = useState("12");

  const res = useMemo(
    () =>
      calculateCompoundInterest(
        Number(principal) || 0,
        Number(monthly) || 0,
        Number(rate) || 0,
        Number(years) || 1,
        Number(freq) || 12
      ),
    [freq, monthly, principal, rate, years]
  );

  const fmt = (n: number) => `${currency}${n.toLocaleString(currency === "₹" ? "en-IN" : "en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  return (
    <CalcLayout
      controls={
        <div className="flex flex-wrap items-center gap-2">
          <Select aria-label="Currency" value={currency} onChange={(e) => setCurrency(e.target.value as "₹" | "$")} className="h-8 w-24 text-[12px]">
            <option value="₹">INR ₹</option>
            <option value="$">USD $</option>
          </Select>
          <Select aria-label="Compounding frequency" value={freq} onChange={(e) => setFreq(e.target.value)} className="h-8 w-44 text-[12px]">
            <option value="1">Compounded Annually</option>
            <option value="4">Compounded Quarterly</option>
            <option value="12">Compounded Monthly</option>
            <option value="365">Compounded Daily</option>
          </Select>
        </div>
      }
      inputs={
        <div className="space-y-3">
          <NumField label="Initial Principal" value={principal} onChange={setPrincipal} prefix={currency} />
          <NumField label="Monthly Contribution" value={monthly} onChange={setMonthly} prefix={currency} />
          <NumField label="Annual Interest Rate (%)" value={rate} onChange={setRate} suffix="%" step={0.1} />
          <NumField label="Investment Duration (Years)" value={years} onChange={setYears} suffix="yrs" min={1} />
        </div>
      }
      results={
        <div className="space-y-3">
          <ResultCard label="Future Value" value={fmt(res.futureValue)} highlight copyValue={fmt(res.futureValue)} />
          <ResultCard label="Total Contributed" value={fmt(res.totalContributed)} copyValue={fmt(res.totalContributed)} />
          <ResultCard label="Total Interest Earned" value={fmt(res.totalInterest)} copyValue={fmt(res.totalInterest)} />
        </div>
      }
      belowFold={
        res.schedule.length > 0 ? (
          <InspectorSection title="Annual Growth Schedule">
            <div className="max-h-56 overflow-y-auto font-mono text-[12px]">
              {res.schedule.map((row) => (
                <div key={row.year} className="flex justify-between border-b border-[var(--line-soft)] py-1.5">
                  <span>Year {row.year}</span>
                  <span>Balance: <strong>{fmt(row.balance)}</strong></span>
                  <span className="text-[var(--success)]">Interest: +{fmt(row.interest)}</span>
                </div>
              ))}
            </div>
          </InspectorSection>
        ) : null
      }
      statusText={`Future Value ${fmt(res.futureValue)}`}
    />
  );
}
