"use client";

import { useMemo, useState } from "react";
import { CalcLayout, NumField, ResultCard, Select } from "@frontend/workspace";
import { Chip } from "@frontend/components/Toggle";

export default function TipCalculatorEngine() {
  const [currency, setCurrency] = useState<"₹" | "$">("₹");
  const [bill, setBill] = useState("86.40");
  const [tipPct, setTipPct] = useState("18");
  const [people, setPeople] = useState("3");

  const res = useMemo(() => {
    const b = Math.max(0, Number(bill) || 0);
    const t = Math.max(0, Number(tipPct) || 0);
    const p = Math.max(1, Math.round(Number(people) || 1));
    const tipAmt = (b * t) / 100;
    const total = b + tipAmt;
    return {
      tipAmt: `${currency}${tipAmt.toFixed(2)}`,
      total: `${currency}${total.toFixed(2)}`,
      perPerson: `${currency}${(total / p).toFixed(2)}`,
      tipPerPerson: `${currency}${(tipAmt / p).toFixed(2)}`,
    };
  }, [bill, currency, people, tipPct]);

  return (
    <CalcLayout
      controls={
        <div className="flex flex-wrap items-center gap-1.5">
          <Select aria-label="Currency" value={currency} onChange={(e) => setCurrency(e.target.value as "₹" | "$")} className="h-8 w-24 text-[12px]">
            <option value="₹">INR ₹</option>
            <option value="$">USD $</option>
          </Select>
          {["10", "15", "18", "20", "25"].map((p) => (
            <Chip key={p} active={tipPct === p} onClick={() => setTipPct(p)}>{p}% Tip</Chip>
          ))}
        </div>
      }
      inputs={
        <div className="space-y-3">
          <NumField label={`Subtotal Bill (${currency})`} value={bill} onChange={setBill} prefix={currency} />
          <NumField label="Tip Percentage (%)" value={tipPct} onChange={setTipPct} suffix="%" />
          <NumField label="Split Between (People)" value={people} onChange={setPeople} min={1} />
        </div>
      }
      results={
        <div className="space-y-3">
          <ResultCard label="Total Per Person" value={res.perPerson} highlight copyValue={res.perPerson} />
          <ResultCard label="Total Bill (with Tip)" value={res.total} copyValue={res.total} />
          <ResultCard label="Tip Total / Per Person" value={`${res.tipAmt} (${res.tipPerPerson} ea)`} />
        </div>
      }
      statusText={`Split: ${res.perPerson} per person`}
    />
  );
}
