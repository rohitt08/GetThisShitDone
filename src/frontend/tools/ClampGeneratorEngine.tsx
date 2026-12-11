"use client";

import { useMemo, useState } from "react";
import { CalcLayout, Input, NumField, ResultCard } from "@frontend/workspace";
import { buildCssClamp } from "@backend/processors/clamp";

export default function ClampGeneratorEngine() {
  const [minVal, setMinVal] = useState("18");
  const [maxVal, setMaxVal] = useState("44");
  const [minVp, setMinVp] = useState("390");
  const [maxVp, setMaxVp] = useState("1440");
  const [rootPx, setRootPx] = useState("16");
  const [property, setProperty] = useState("font-size");

  const res = useMemo(
    () =>
      buildCssClamp({
        minValPx: Number(minVal) || 16,
        maxValPx: Number(maxVal) || 32,
        minViewportPx: Number(minVp) || 375,
        maxViewportPx: Number(maxVp) || 1440,
        rootPx: Number(rootPx) || 16,
        property,
      }),
    [maxVal, maxVp, minVal, minVp, property, rootPx]
  );

  return (
    <CalcLayout
      inputs={
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <NumField label="Min Size (px)" value={minVal} onChange={setMinVal} suffix="px" />
          <NumField label="Max Size (px)" value={maxVal} onChange={setMaxVal} suffix="px" />
          <NumField label="Min Viewport (px)" value={minVp} onChange={setMinVp} suffix="px" />
          <NumField label="Max Viewport (px)" value={maxVp} onChange={setMaxVp} suffix="px" />
          <NumField label="Root Font Size" value={rootPx} onChange={setRootPx} suffix="px" />
          <div className="flex flex-col gap-1.5">
            <label htmlFor="clamp-prop" className="text-[12.5px] font-semibold">CSS Property</label>
            <Input id="clamp-prop" monospace value={property} onChange={(e) => setProperty(e.target.value)} />
          </div>
        </div>
      }
      results={
        <div className="space-y-3">
          <ResultCard label="CSS Declaration" value={res.cssDecl} copyValue={res.cssDecl} highlight />
          <ResultCard label="clamp() Value" value={res.clampExpr} copyValue={res.clampExpr} />
        </div>
      }
      copyAllValue={res.cssDecl}
      statusText={`Slope ${res.slopeVw}vw · Intercept ${res.interceptRem}rem`}
    />
  );
}
