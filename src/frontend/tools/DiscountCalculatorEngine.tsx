"use client";

import { useMemo, useState } from "react";
import { CalcLayout, NumField, ResultCard, Select } from "@frontend/workspace";

export default function DiscountCalculatorEngine() {
  const [currency, setCurrency] = useState<"₹" | "$">("₹");
  const [price, setPrice] = useState("120");
  const [discount1, setDiscount1] = useState("25");
  const [extraDiscount, setExtraDiscount] = useState("10");
  const [taxPct, setTaxPct] = useState("8");

  const calc = useMemo(() => {
    const p = Math.max(0, Number(price) || 0);
    const d1 = Math.max(0, Math.min(100, Number(discount1) || 0));
    const d2 = Math.max(0, Math.min(100, Number(extraDiscount) || 0));
    const tx = Math.max(0, Number(taxPct) || 0);
    const afterFirst = p * (1 - d1 / 100);
    const afterSecond = afterFirst * (1 - d2 / 100);
    const taxAmt = afterSecond * (tx / 100);
    const finalTotal = afterSecond + taxAmt;
    const totalSavings = p - afterSecond;
    return {
      finalTotal: `${currency}${finalTotal.toFixed(2)}`,
      beforeTax: `${currency}${afterSecond.toFixed(2)}`,
      saved: `${currency}${totalSavings.toFixed(2)}`,
      effectivePct: p > 0 ? `${((totalSavings / p) * 100).toFixed(1)}%` : "0%",
    };
  }, [currency, discount1, extraDiscount, price, taxPct]);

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
          <NumField label={`Original Price (${currency})`} value={price} onChange={setPrice} prefix={currency} />
          <NumField label="Primary Discount (%)" value={discount1} onChange={setDiscount1} suffix="%" />
          <NumField label="Extra Coupon Discount (%)" value={extraDiscount} onChange={setExtraDiscount} suffix="%" />
          <NumField label="Sales Tax (%)" value={taxPct} onChange={setTaxPct} suffix="%" />
        </div>
      }
      results={
        <div className="space-y-3">
          <ResultCard label="Final Checkout Price (with Tax)" value={calc.finalTotal} highlight copyValue={calc.finalTotal} />
          <ResultCard label="Subtotal After Discounts" value={calc.beforeTax} copyValue={calc.beforeTax} />
          <ResultCard label="Total Saved" value={`${calc.saved} (${calc.effectivePct} off)`} copyValue={calc.saved} />
        </div>
      }
      statusText={`Final ${calc.finalTotal} · Saved ${calc.saved}`}
    />
  );
}
