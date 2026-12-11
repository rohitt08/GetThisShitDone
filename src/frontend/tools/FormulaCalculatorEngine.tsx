"use client";

import { useMemo, useState } from "react";
import { CalcLayout, NumField, ResultCard, Select } from "@frontend/workspace";
import type { ToolEngineProps } from "@backend/catalog/types";
import { FORMULAS } from "@backend/processors/formulas";

function resolveFormulaId(preset?: Record<string, string | number | boolean>): string {
  const f = typeof preset?.formula === "string" ? preset.formula : "";
  return FORMULAS[f] ? f : "simple-interest";
}

export default function FormulaCalculatorEngine({ preset }: ToolEngineProps) {
  const [formulaId, setFormulaId] = useState<string>(() => resolveFormulaId(preset));
  const spec = FORMULAS[formulaId] ?? FORMULAS["simple-interest"]!;

  const [values, setValues] = useState<Record<string, number>>(() => {
    const init: Record<string, number> = {};
    for (const f of spec.fields) init[f.key] = f.defaultValue;
    return init;
  });

  const handleFormulaChange = (nextId: string) => {
    setFormulaId(nextId);
    const nextSpec = FORMULAS[nextId];
    if (nextSpec) {
      const init: Record<string, number> = {};
      for (const f of nextSpec.fields) init[f.key] = f.defaultValue;
      setValues(init);
    }
  };

  const results = useMemo(() => spec.compute(values), [spec, values]);

  return (
    <CalcLayout
      inputsTitle={spec.title}
      controls={
        <Select
          aria-label="Calculator formula"
          value={formulaId}
          onChange={(e) => handleFormulaChange(e.target.value)}
          className="h-8 w-56 text-[12px]"
        >
          {Object.values(FORMULAS).map((item) => (
            <option key={item.id} value={item.id}>{item.title}</option>
          ))}
        </Select>
      }
      inputs={
        <div className="space-y-3">
          {spec.fields.map((field) => (
            <NumField
              key={`${spec.id}-${field.key}`}
              label={field.label}
              value={values[field.key] ?? field.defaultValue}
              min={field.min}
              max={field.max}
              step={field.step ?? "any"}
              suffix={field.suffix}
              onChange={(raw) =>
                setValues((prev) => ({
                  ...prev,
                  [field.key]: raw === "" ? 0 : Number(raw),
                }))
              }
            />
          ))}
        </div>
      }
      onReset={() => handleFormulaChange(spec.id)}
      results={
        <div className="space-y-3">
          {results.map((r) => (
            <ResultCard
              key={r.label}
              label={r.label}
              value={r.value}
              detail={r.detail}
              highlight={r.highlight}
              copyValue={r.value}
            />
          ))}
        </div>
      }
      copyAllValue={results.map((r) => `${r.label}: ${r.value}`).join("\n")}
      statusText={`${spec.title} · Local calculation`}
    />
  );
}
