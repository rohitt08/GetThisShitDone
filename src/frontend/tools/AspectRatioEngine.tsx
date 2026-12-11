"use client";

import { useMemo, useState } from "react";
import { CalcLayout, NumField, ResultCard } from "@frontend/workspace";
import { Chip } from "@frontend/components/Toggle";

function gcdNum(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) { const t = y; y = x % y; x = t; }
  return x || 1;
}

export default function AspectRatioEngine() {
  const [w, setW] = useState("1920");
  const [h, setH] = useState("1080");
  const [targetW, setTargetW] = useState("1280");

  const calc = useMemo(() => {
    const wi = Math.max(1, Number(w) || 1920);
    const hi = Math.max(1, Number(h) || 1080);
    const g = gcdNum(wi, hi);
    const ratioW = Math.round(wi / g);
    const ratioH = Math.round(hi / g);
    const tw = Math.max(1, Number(targetW) || 1280);
    const scaledH = Math.round((tw * hi) / wi);
    return {
      simplified: `${ratioW}:${ratioH}`,
      decimal: (wi / hi).toFixed(4),
      scaledDims: `${tw} × ${scaledH} px`,
      cssRatio: `aspect-ratio: ${ratioW} / ${ratioH};`,
    };
  }, [h, targetW, w]);

  return (
    <CalcLayout
      controls={
        <div className="flex flex-wrap gap-1.5">
          {[["1920", "1080", "16:9"], ["1080", "1080", "1:1"], ["1080", "1920", "9:16"], ["1600", "1200", "4:3"], ["2560", "1080", "21:9"]].map(([pw, ph, lbl]) => (
            <Chip key={lbl} active={w === pw && h === ph} onClick={() => { setW(pw!); setH(ph!); }}>
              {lbl}
            </Chip>
          ))}
        </div>
      }
      inputs={
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <NumField label="Source Width" value={w} onChange={setW} min={1} suffix="px" />
            <NumField label="Source Height" value={h} onChange={setH} min={1} suffix="px" />
          </div>
          <NumField label="Scale to Target Width" value={targetW} onChange={setTargetW} min={1} suffix="px" />
        </div>
      }
      results={
        <div className="space-y-3">
          <ResultCard label="Aspect Ratio" value={calc.simplified} copyValue={calc.simplified} highlight />
          <ResultCard label="Scaled Dimensions" value={calc.scaledDims} copyValue={calc.scaledDims} />
          <ResultCard label="CSS Aspect Ratio" value={calc.cssRatio} copyValue={calc.cssRatio} />
        </div>
      }
      statusText={`Ratio ${calc.simplified} (${calc.decimal})`}
    />
  );
}
