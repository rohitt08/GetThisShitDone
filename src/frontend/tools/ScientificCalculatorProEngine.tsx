"use client";

import { useState } from "react";
import { Input, ResultCard, SegmentedControl, ToolActionBar, ToolErrorBanner, ToolPage, useSyncToolStatus } from "@frontend/workspace";
import { WorkbenchPane } from "@frontend/workspace/WorkbenchPane";
import { Button } from "@frontend/components/Button";
import { evaluateMathExpression } from "@backend/processors/math-eval";

interface TapeEntry {
  expr: string;
  result: string;
}

export default function ScientificCalculatorProEngine() {
  const [expr, setExpr] = useState("log10(1000) + cos(0) * 5!");
  const [angleMode, setAngleMode] = useState<"deg" | "rad">("deg");
  const [lastAns, setLastAns] = useState(0);
  const [tape, setTape] = useState<TapeEntry[]>([]);
  const [err, setErr] = useState<{ title: string; reason: string; action: string } | null>(null);

  const evalCurrent = () => {
    const res = evaluateMathExpression(expr, angleMode, lastAns);
    if (!res.ok) {
      setErr(res.error);
      return;
    }
    setErr(null);
    setLastAns(res.data);
    setTape((prev) => [{ expr, result: String(Number(res.data.toPrecision(12))) }, ...prev].slice(0, 25));
  };

  useSyncToolStatus(`ANS = ${lastAns}`, err, false);

  return (
    <ToolPage wide>
      <ToolActionBar>
        <SegmentedControl
          ariaLabel="Angle mode"
          options={[{ value: "deg", label: "DEG" }, { value: "rad", label: "RAD" }]}
          value={angleMode}
          onChange={setAngleMode}
        />
        <div className="flex items-center gap-1.5">
          <Button size="sm" variant="secondary" onClick={() => setExpr((e) => `${e}ans`)}>Insert ANS</Button>
          <Button size="sm" variant="ghost" onClick={() => setTape([])} disabled={tape.length === 0}>Clear Tape</Button>
        </div>
      </ToolActionBar>

      <div className="card space-y-3 p-4">
        <div className="flex gap-2">
          <Input
            aria-label="Expression"
            monospace
            value={expr}
            onChange={(e) => setExpr(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") evalCurrent(); }}
            className="h-11 text-[16px] font-bold"
          />
          <Button variant="primary" onClick={evalCurrent}>Calculate</Button>
        </div>
        <ToolErrorBanner error={err} />
        <ResultCard label="Latest Answer (ANS)" value={lastAns} copyValue={String(lastAns)} highlight />
      </div>

      <WorkbenchPane title="Calculation Tape" badge={`${tape.length} entries`}>
        <div className="divide-y divide-[var(--line-soft)] font-mono text-[13px]">
          {tape.length === 0 ? (
            <p className="p-4 text-[var(--ink-3)]">Press Calculate or Enter to append calculations to tape.</p>
          ) : (
            tape.map((item, i) => (
              <div key={i} className="flex justify-between px-4 py-2">
                <span className="text-[var(--ink-2)]">{item.expr}</span>
                <span className="font-bold text-[var(--ink)]">= {item.result}</span>
              </div>
            ))
          )}
        </div>
      </WorkbenchPane>
    </ToolPage>
  );
}
