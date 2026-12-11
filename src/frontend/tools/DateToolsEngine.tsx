"use client";

import { useMemo, useState } from "react";
import { Input, InspectorMetricGrid, InspectorValidatorLayout, Select } from "@frontend/workspace";
import type { ToolEngineProps } from "@backend/catalog/types";
import { diffDatesDetailed, isoWeekNumber } from "@backend/processors/date-calc";
import { formatRelativeDelta } from "@backend/processors/timestamp";

type DateToolMode = "week" | "iso" | "relative" | "countdown" | "duration" | "workdays";

export default function DateToolsEngine({ preset }: ToolEngineProps) {
  const initMode: DateToolMode =
    typeof preset?.mode === "string" ? (preset.mode as DateToolMode) : "week";
  const [mode, setMode] = useState<DateToolMode>(initMode);
  const [dateStr, setDateStr] = useState("2026-12-08T14:30:00");
  const [endDateStr, setEndDateStr] = useState("2027-01-01T00:00:00");

  const parsedStart = useMemo(() => new Date(dateStr), [dateStr]);
  const validStart = !Number.isNaN(parsedStart.getTime());

  const diff = useMemo(() => diffDatesDetailed(dateStr, endDateStr), [dateStr, endDateStr]);

  return (
    <InspectorValidatorLayout
      controls={
        <Select aria-label="Date utility" value={mode} onChange={(e) => setMode(e.target.value as DateToolMode)} className="h-8 w-52 text-[12px]">
          <option value="week">ISO Week Number</option>
          <option value="iso">ISO 8601 Formatter</option>
          <option value="relative">Relative Time Delta</option>
          <option value="countdown">Countdown Target</option>
          <option value="duration">Duration Between Dates</option>
          <option value="workdays">Business Workdays Counter</option>
        </Select>
      }
      inputSection={
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="dt-a" className="text-[12px] font-semibold">Primary Date / Time</label>
            <Input id="dt-a" type="datetime-local" value={dateStr} onChange={(e) => setDateStr(e.target.value)} />
          </div>
          <div>
            <label htmlFor="dt-b" className="text-[12px] font-semibold">End / Comparison Date</label>
            <Input id="dt-b" type="datetime-local" value={endDateStr} onChange={(e) => setEndDateStr(e.target.value)} />
          </div>
        </div>
      }
      statusText={validStart ? parsedStart.toISOString() : "Invalid date"}
    >
      {validStart ? (
        <InspectorMetricGrid
          metrics={[
            { label: "ISO Week Number", value: `W${String(isoWeekNumber(parsedStart)).padStart(2, "0")} (${parsedStart.getFullYear()})` },
            { label: "ISO 8601 UTC", value: parsedStart.toISOString(), copyValue: parsedStart.toISOString() },
            { label: "Relative to Now", value: formatRelativeDelta(parsedStart.getTime() - Date.now()), monospace: false },
            ...(diff
              ? [
                  { label: "Span (Y/M/D)", value: diff.breakdown, monospace: false },
                  { label: "Workdays Between", value: diff.workdays },
                  { label: "Total Hours Between", value: diff.totalHours.toLocaleString() },
                ]
              : []),
          ]}
        />
      ) : null}
    </InspectorValidatorLayout>
  );
}
