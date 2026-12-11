"use client";

import { useMemo, useState } from "react";
import { CalcLayout, NumField, ResultCard, Select } from "@frontend/workspace";
import type { ToolEngineProps } from "@backend/catalog/types";
import { convertUnitValue, UNIT_GROUPS, type UnitCategory } from "@backend/processors/units";

export default function UnitConverterEngine({ preset }: ToolEngineProps) {
  const initCat: UnitCategory =
    typeof preset?.category === "string" && UNIT_GROUPS[preset.category as UnitCategory]
      ? (preset.category as UnitCategory)
      : "length";

  const [category, setCategory] = useState<UnitCategory>(initCat);
  const [fromUnit, setFromUnit] = useState<string>(() => UNIT_GROUPS[initCat].units[0]!.id);
  const [valueStr, setValueStr] = useState("100");

  const units = UNIT_GROUPS[category].units;
  const activeUnit = units.some((u) => u.id === fromUnit) ? fromUnit : units[0]!.id;
  const numVal = Number(valueStr) || 0;

  const outputs = useMemo(
    () => convertUnitValue(category, activeUnit, numVal),
    [activeUnit, category, numVal]
  );

  return (
    <CalcLayout
      controls={
        <Select
          aria-label="Measurement category"
          value={category}
          onChange={(e) => {
            const c = e.target.value as UnitCategory;
            setCategory(c);
            setFromUnit(UNIT_GROUPS[c].units[0]!.id);
          }}
          className="h-8 w-48 text-[12px]"
        >
          {Object.entries(UNIT_GROUPS).map(([k, v]) => (
            <option key={k} value={k}>{v.label}</option>
          ))}
        </Select>
      }
      inputs={
        <div className="space-y-3">
          <NumField label="Input Value" value={valueStr} onChange={setValueStr} />
          <div>
            <label htmlFor="unit-from" className="text-[12px] font-semibold">From Unit</label>
            <Select id="unit-from" value={activeUnit} onChange={(e) => setFromUnit(e.target.value)}>
              {units.map((u) => (
                <option key={u.id} value={u.id}>{u.label}</option>
              ))}
            </Select>
          </div>
        </div>
      }
      results={
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {outputs.map((o) => {
            const formatted =
              Math.abs(o.value) > 0 && Math.abs(o.value) < 0.0001
                ? o.value.toExponential(4)
                : Number(o.value.toFixed(6)).toString();
            return (
              <ResultCard
                key={o.id}
                label={o.label}
                value={formatted}
                copyValue={formatted}
                highlight={o.id !== activeUnit}
              />
            );
          })}
        </div>
      }
      statusText={`${UNIT_GROUPS[category].label} converter`}
    />
  );
}
