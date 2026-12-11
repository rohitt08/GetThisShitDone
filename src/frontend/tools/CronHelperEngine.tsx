"use client";

import { useMemo, useState } from "react";
import {
  Input,
  InspectorMetricGrid,
  InspectorSection,
  InspectorValidatorLayout,
} from "@frontend/workspace";
import { Chip } from "@frontend/components/Toggle";
import type { ToolEngineProps } from "@backend/catalog/types";
import { evaluateCron } from "@backend/processors/cron";

const PRESETS = [
  { label: "Every 15m", expr: "*/15 * * * *" },
  { label: "Hourly", expr: "0 * * * *" },
  { label: "Daily midnight", expr: "0 0 * * *" },
  { label: "Weekdays 9am", expr: "0 9 * * 1-5" },
  { label: "Weekly Sunday", expr: "0 2 * * 0" },
] as const;

export default function CronHelperEngine({ initialText }: ToolEngineProps) {
  const [expr, setExpr] = useState(() => initialText ?? "*/15 9-17 * * 1-5");

  const result = useMemo(() => evaluateCron(expr, 10), [expr]);

  return (
    <InspectorValidatorLayout
      controls={
        <div className="flex flex-wrap gap-1.5">
          {PRESETS.map((p) => (
            <Chip key={p.expr} active={expr === p.expr} onClick={() => setExpr(p.expr)}>
              {p.label}
            </Chip>
          ))}
        </div>
      }
      inputSection={
        <Input
          aria-label="5-field Cron expression"
          monospace
          value={expr}
          onChange={(e) => setExpr(e.target.value)}
          placeholder="minute hour day month weekday"
        />
      }
      onSample={() => setExpr("*/15 9-17 * * 1-5")}
      validation={
        result.ok
          ? { valid: true, label: "Valid 5-field Cron", detail: result.data.humanReadable }
          : undefined
      }
      error={result.ok ? null : result.error}
      statusText={result.ok ? result.meta?.statusNote ?? null : "Invalid Cron"}
    >
      {result.ok ? (
        <>
          <InspectorMetricGrid
            metrics={result.data.expression.split(" ").map((part, i) => ({
              label: ["Minute", "Hour", "Day", "Month", "Weekday"][i] ?? "Field",
              value: part,
              copyValue: part,
            }))}
          />
          <InspectorSection
            title="Next 10 Scheduled Runs (UTC)"
            copyValue={result.data.nextRunsIso.join("\n")}
          >
            <div className="space-y-1 font-mono text-[12.5px]">
              {result.data.nextRunsIso.map((iso, i) => (
                <div key={iso} className="flex items-center gap-3 rounded-[var(--r)] bg-[var(--surface-2)] px-3 py-1.5">
                  <span className="w-6 text-[var(--ink-3)]">#{i + 1}</span>
                  <span>{iso}</span>
                </div>
              ))}
            </div>
          </InspectorSection>
        </>
      ) : null}
    </InspectorValidatorLayout>
  );
}
