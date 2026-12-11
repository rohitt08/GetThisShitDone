"use client";

import { useMemo, useState } from "react";
import { Input, ResultCard, SegmentedControl, ToolActionBar, ToolErrorBanner, ToolPage, useSyncToolStatus } from "@frontend/workspace";
import { Button } from "@frontend/components/Button";
import { evaluateMathExpression } from "@backend/processors/math-eval";

const PAD = [
  ["(", ")", "^", "sqrt("],
  ["sin(", "cos(", "tan(", "ln("],
  ["7", "8", "9", "/"],
  ["4", "5", "6", "*"],
  ["1", "2", "3", "-"],
  ["0", ".", "pi", "+"],
] as const;

export default function ScientificCalculatorEngine() {
  const [expr, setExpr] = useState("sin(45) * sqrt(2) + 2^3");
  const [angleMode, setAngleMode] = useState<"deg" | "rad">("deg");

  const res = useMemo(() => evaluateMathExpression(expr, angleMode), [angleMode, expr]);
  useSyncToolStatus(res.ok ? `= ${res.data}` : "Syntax error", res.ok ? null : res.error, false);

  return (
    <ToolPage wide>
      <ToolActionBar>
        <SegmentedControl
          ariaLabel="Angle mode"
          options={[{ value: "deg", label: "DEG" }, { value: "rad", label: "RAD" }]}
          value={angleMode}
          onChange={setAngleMode}
        />
        <Button size="sm" variant="ghost" onClick={() => setExpr("")}>Clear</Button>
      </ToolActionBar>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="card space-y-3 p-4 lg:col-span-7">
          <Input
            aria-label="Math expression"
            monospace
            value={expr}
            onChange={(e) => setExpr(e.target.value)}
            placeholder="Type math expression..."
            className="h-12 text-[17px] font-bold"
          />
          <ToolErrorBanner error={res.ok ? null : res.error} />
          <div className="grid grid-cols-4 gap-2">
            {PAD.flat().map((btn) => (
              <Button key={btn} variant="secondary" onClick={() => setExpr((e) => `${e}${btn}`)}>
                <span className="font-mono font-bold">{btn}</span>
              </Button>
            ))}
          </div>
        </div>

        <div className="space-y-3 lg:col-span-5">
          <ResultCard
            label="Result"
            value={res.ok ? Number(res.data.toPrecision(12)) : "—"}
            highlight
            copyValue={res.ok ? String(res.data) : ""}
          />
          <ResultCard label="Scientific Notation" value={res.ok ? res.data.toExponential(6) : "—"} />
        </div>
      </div>
    </ToolPage>
  );
}
