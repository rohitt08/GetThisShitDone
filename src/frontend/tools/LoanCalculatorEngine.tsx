"use client";

import { useMemo, useState } from "react";
import { CalcLayout, InspectorSection, NumField, ResultCard, Select } from "@frontend/workspace";
import { calculateLoanAmortization } from "@backend/processors/finance";

export default function LoanCalculatorEngine() {
  const [currency, setCurrency] = useState<"₹" | "$">("₹");
  const [principal, setPrincipal] = useState("250000");
  const [apr, setApr] = useState("6.5");
  const [years, setYears] = useState("15");

  const res = useMemo(
    () =>
      calculateLoanAmortization(
        Math.max(1, Number(principal) || 10000),
        Math.max(0, Number(apr) || 0),
        Math.max(1, (Number(years) || 1) * 12)
      ),
    [apr, principal, years]
  );

  const fmt = (n: number) => `${currency}${n.toLocaleString(currency === "₹" ? "en-IN" : "en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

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
          <NumField label={`Loan Amount (${currency})`} value={principal} onChange={setPrincipal} prefix={currency} />
          <NumField label="Annual Interest Rate (APR %)" value={apr} onChange={setApr} suffix="%" step={0.05} />
          <NumField label="Term (Years)" value={years} onChange={setYears} suffix="yrs" min={1} />
        </div>
      }
      results={
        <div className="space-y-3">
          <ResultCard label="Monthly Payment (EMI)" value={fmt(res.monthlyPayment)} highlight copyValue={fmt(res.monthlyPayment)} />
          <ResultCard label="Total Interest Paid" value={fmt(res.totalInterest)} copyValue={fmt(res.totalInterest)} />
          <ResultCard label="Total Repayment" value={fmt(res.totalPayment)} copyValue={fmt(res.totalPayment)} />
        </div>
      }
      belowFold={
        <InspectorSection title="First 12 Months Amortization">
          <div className="max-h-60 overflow-y-auto font-mono text-[12px]">
            {res.firstRows.slice(0, 12).map((row) => (
              <div key={row.month} className="grid grid-cols-4 gap-2 border-b border-[var(--line-soft)] py-1.5">
                <span>Mo {row.month}</span>
                <span>Prin: {fmt(row.principalPaid)}</span>
                <span>Int: {fmt(row.interestPaid)}</span>
                <span>Bal: {fmt(row.balance)}</span>
              </div>
            ))}
          </div>
        </InspectorSection>
      }
      statusText={`Monthly EMI ${fmt(res.monthlyPayment)}`}
    />
  );
}
