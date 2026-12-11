"use client";

import { useMemo, useState } from "react";
import { Input, InspectorMetricGrid, InspectorValidatorLayout, NumField, Select, SegmentedControl } from "@frontend/workspace";
import type { ToolEngineProps } from "@backend/catalog/types";
import { diffDatesDetailed } from "@backend/processors/date-calc";

export default function DateDifferenceEngine({ preset }: ToolEngineProps) {
  const [mode, setMode] = useState<"diff" | "add">(() => (preset?.mode === "add" ? "add" : "diff"));
  const [dateA, setDateA] = useState("2026-01-01");
  const [dateB, setDateB] = useState("2026-12-31");
  const [offsetVal, setOffsetVal] = useState("30");
  const [offsetUnit, setOffsetUnit] = useState<"days" | "weeks" | "months">("days");

  const diff = useMemo(() => (mode === "diff" ? diffDatesDetailed(dateA, dateB) : null), [dateA, dateB, mode]);

  const addedIso = useMemo(() => {
    if (mode !== "add") return null;
    const base = new Date(`${dateA}T00:00:00`);
    if (Number.isNaN(base.getTime())) return null;
    const n = Number(offsetVal) || 0;
    if (offsetUnit === "weeks") base.setDate(base.getDate() + n * 7);
    else if (offsetUnit === "months") base.setMonth(base.getMonth() + n);
    else base.setDate(base.getDate() + n);
    return base.toDateString() + " (" + base.toISOString().slice(0, 10) + ")";
  }, [dateA, mode, offsetUnit, offsetVal]);

  return (
    <InspectorValidatorLayout
      controls={
        <SegmentedControl
          ariaLabel="Date calculator mode"
          options={[{ value: "diff", label: "Date Difference" }, { value: "add", label: "Add / Subtract Days" }]}
          value={mode}
          onChange={setMode}
        />
      }
      inputSection={
        mode === "diff" ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="da" className="text-[12px] font-semibold">Start Date</label>
              <Input id="da" type="date" value={dateA} onChange={(e) => setDateA(e.target.value)} />
            </div>
            <div>
              <label htmlFor="db" className="text-[12px] font-semibold">End Date</label>
              <Input id="db" type="date" value={dateB} onChange={(e) => setDateB(e.target.value)} />
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label htmlFor="dbase" className="text-[12px] font-semibold">Start Date</label>
              <Input id="dbase" type="date" value={dateA} onChange={(e) => setDateA(e.target.value)} />
            </div>
            <NumField label="Offset (+/-)" value={offsetVal} onChange={setOffsetVal} />
            <div>
              <label htmlFor="dunit" className="text-[12px] font-semibold">Unit</label>
              <Select id="dunit" value={offsetUnit} onChange={(e) => setOffsetUnit(e.target.value as "days" | "weeks" | "months")}>
                <option value="days">Days</option>
                <option value="weeks">Weeks</option>
                <option value="months">Months</option>
              </Select>
            </div>
          </div>
        )
      }
      statusText={mode === "diff" && diff ? `${diff.totalDays} days (${diff.breakdown})` : addedIso ?? "Ready"}
    >
      {mode === "diff" && diff ? (
        <InspectorMetricGrid
          metrics={[
            { label: "Total Calendar Days", value: diff.totalDays },
            { label: "Calendar Span", value: diff.breakdown, monospace: false },
            { label: "Working Weekdays", value: diff.workdays },
            { label: "Total Weeks", value: diff.weeks },
            { label: "Total Hours", value: diff.totalHours.toLocaleString() },
          ]}
        />
      ) : null}
      {mode === "add" && addedIso ? (
        <InspectorMetricGrid metrics={[{ label: "Resulting Date", value: addedIso, copyValue: addedIso, monospace: false }]} />
      ) : null}
    </InspectorValidatorLayout>
  );
}
