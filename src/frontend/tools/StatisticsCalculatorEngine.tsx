"use client";

import { useMemo, useState } from "react";
import { Input, InspectorMetricGrid, InspectorValidatorLayout, Textarea } from "@frontend/workspace";
import type { ToolEngineProps } from "@backend/catalog/types";
import { computeStatistics } from "@backend/processors/statistics";

export default function StatisticsCalculatorEngine({ initialText }: ToolEngineProps) {
  const [input, setInput] = useState<string>(() => initialText ?? "12, 15, 18, 22, 22, 27, 31, 35, 42, 68");
  const [percentileK, setPercentileK] = useState(90);

  const res = useMemo(() => computeStatistics(input, percentileK), [input, percentileK]);

  return (
    <InspectorValidatorLayout
      controls={
        <div className="flex items-center gap-2">
          <label htmlFor="stat-pk" className="text-[12px] font-semibold">Percentile K (0–100):</label>
          <Input
            id="stat-pk"
            type="number"
            min={0}
            max={100}
            value={String(percentileK)}
            onChange={(e) => setPercentileK(Number(e.target.value) || 0)}
            className="h-8 w-20 text-[12px]"
          />
        </div>
      }
      inputSection={
        <Textarea
          aria-label="Dataset numbers"
          monospace
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Enter numbers separated by commas, spaces, or newlines..."
          className="min-h-[100px]"
        />
      }
      onSample={() => setInput("14, 19, 21, 21, 24, 29, 34, 41, 48, 55")}
      onClear={() => setInput("")}
      copyValue={res.ok ? JSON.stringify(res.data, null, 2) : ""}
      error={res.ok ? null : res.error}
      statusText={res.ok ? res.meta?.statusNote ?? null : "Ready"}
    >
      {res.ok ? (
        <InspectorMetricGrid
          metrics={[
            { label: "Count", value: res.data.count },
            { label: "Mean", value: Number(res.data.mean.toFixed(4)), copyValue: String(res.data.mean) },
            { label: "Median", value: Number(res.data.median.toFixed(4)), copyValue: String(res.data.median) },
            { label: "Std Dev (Sample)", value: Number(res.data.stdDevSample.toFixed(4)), copyValue: String(res.data.stdDevSample) },
            { label: "Std Dev (Pop)", value: Number(res.data.stdDevPop.toFixed(4)), copyValue: String(res.data.stdDevPop) },
            { label: "Variance (Sample)", value: Number(res.data.varianceSample.toFixed(4)) },
            { label: `P${res.data.percentileK} Percentile`, value: Number(res.data.percentileValue.toFixed(4)), copyValue: String(res.data.percentileValue) },
            { label: "IQR (Q3 - Q1)", value: Number(res.data.iqr.toFixed(4)) },
            { label: "Sum", value: Number(res.data.sum.toFixed(4)) },
            { label: "Min / Max", value: `${res.data.min} .. ${res.data.max}` },
            { label: "Mode", value: res.data.mode, monospace: false },
          ]}
        />
      ) : null}
    </InspectorValidatorLayout>
  );
}
