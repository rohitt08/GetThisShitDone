"use client";

import { useMemo, useState } from "react";
import {
  Input,
  InspectorMetricGrid,
  InspectorValidatorLayout,
  Select,
} from "@frontend/workspace";
import { SegmentedControl, type SegmentOption } from "@frontend/components/Toggle";
import type { ToolEngineProps } from "@backend/catalog/types";
import {
  amountToChequeWords,
  convertNumberBase,
  fromRomanNumeral,
  integerToWords,
  toRomanNumeral,
} from "@backend/processors/number-tools";

type NumMode = "base" | "roman" | "words";

const MODE_OPTIONS: readonly SegmentOption<NumMode>[] = [
  { value: "base", label: "Number Bases" },
  { value: "roman", label: "Roman Numerals" },
  { value: "words", label: "Number to Words" },
];

export default function NumberToolsEngine({ preset, initialText }: ToolEngineProps) {
  const [mode, setMode] = useState<NumMode>(() =>
    preset?.mode === "roman" || preset?.mode === "words" ? (preset.mode as NumMode) : "base"
  );
  const [fromBase, setFromBase] = useState(10);
  const [input, setInput] = useState<string>(() =>
    initialText ?? (preset?.mode === "roman" ? "2026" : preset?.mode === "words" ? "1245.75" : "255")
  );
  const [chequeMode, setChequeMode] = useState(() => preset?.style === "cheque");

  const baseRes = useMemo(() => (mode === "base" ? convertNumberBase(input, fromBase) : null), [fromBase, input, mode]);

  const romanRes = useMemo(() => {
    if (mode !== "roman") return null;
    const clean = input.trim();
    if (!clean) return null;
    if (/^\d+$/.test(clean)) {
      const r = toRomanNumeral(Number(clean));
      return r.ok ? { ok: true as const, data: { roman: r.data, decimal: Number(clean) } } : r;
    }
    const d = fromRomanNumeral(clean);
    return d.ok ? { ok: true as const, data: { roman: clean.toUpperCase(), decimal: d.data } } : d;
  }, [input, mode]);

  const wordsRes = useMemo(() => {
    if (mode !== "words") return null;
    const clean = input.trim();
    if (!clean) return null;
    if (chequeMode || clean.includes(".")) return amountToChequeWords(clean);
    const num = Number(clean.replace(/,/g, ""));
    if (!Number.isFinite(num)) {
      return { ok: false as const, error: { title: "Invalid number", reason: `"${clean}" is not numeric.`, action: "Enter a number like 4250." } };
    }
    return { ok: true as const, data: integerToWords(num) };
  }, [chequeMode, input, mode]);

  const activeError =
    (baseRes && !baseRes.ok && baseRes.error) ||
    (romanRes && !romanRes.ok && romanRes.error) ||
    (wordsRes && !wordsRes.ok && wordsRes.error) ||
    null;

  return (
    <InspectorValidatorLayout
      controls={
        <div className="flex flex-wrap items-center gap-2">
          <SegmentedControl ariaLabel="Number tool mode" options={MODE_OPTIONS} value={mode} onChange={setMode} />
          {mode === "base" ? (
            <Select aria-label="Input base" value={String(fromBase)} onChange={(e) => setFromBase(Number(e.target.value))} className="h-8 w-36 text-[12px]">
              <option value="10">Decimal (Base 10)</option>
              <option value="16">Hex (Base 16)</option>
              <option value="2">Binary (Base 2)</option>
              <option value="8">Octal (Base 8)</option>
            </Select>
          ) : null}
          {mode === "words" ? (
            <Select aria-label="Word style" value={chequeMode ? "cheque" : "standard"} onChange={(e) => setChequeMode(e.target.value === "cheque")} className="h-8 w-36 text-[12px]">
              <option value="standard">Standard Integer</option>
              <option value="cheque">Cheque Currency</option>
            </Select>
          ) : null}
        </div>
      }
      inputSection={
        <Input
          aria-label="Number input"
          monospace
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={mode === "roman" ? "2026 or MMXXVI" : mode === "words" ? "12540.50" : "255"}
        />
      }
      onSample={() => setInput(mode === "roman" ? "1999" : mode === "words" ? "4825.50" : "65535")}
      error={activeError}
      statusText={activeError ? null : "Converted locally"}
    >
      {mode === "base" && baseRes?.ok ? (
        <InspectorMetricGrid
          metrics={[
            { label: "Decimal (10)", value: baseRes.data.dec, copyValue: baseRes.data.dec },
            { label: "Hexadecimal (16)", value: baseRes.data.hex, copyValue: baseRes.data.hex },
            { label: "Binary (2)", value: baseRes.data.bin, copyValue: baseRes.data.bin },
            { label: "Octal (8)", value: baseRes.data.oct, copyValue: baseRes.data.oct },
          ]}
        />
      ) : null}

      {mode === "roman" && romanRes?.ok ? (
        <InspectorMetricGrid
          metrics={[
            { label: "Roman Numeral", value: romanRes.data.roman, copyValue: romanRes.data.roman },
            { label: "Arabic Integer", value: String(romanRes.data.decimal), copyValue: String(romanRes.data.decimal) },
          ]}
        />
      ) : null}

      {mode === "words" && wordsRes?.ok ? (
        <InspectorMetricGrid
          metrics={[{ label: chequeMode ? "Amount in Words" : "Number in Words", value: wordsRes.data, copyValue: wordsRes.data, monospace: false }]}
        />
      ) : null}
    </InspectorValidatorLayout>
  );
}
