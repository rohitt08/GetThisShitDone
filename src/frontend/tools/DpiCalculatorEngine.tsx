"use client";

import { useMemo, useState } from "react";
import { CalcLayout, NumField, ResultCard } from "@frontend/workspace";

export default function DpiCalculatorEngine() {
  const [widthPx, setWidthPx] = useState("2560");
  const [heightPx, setHeightPx] = useState("1440");
  const [diagonalIn, setDiagonalIn] = useState("27");

  const stats = useMemo(() => {
    const w = Math.max(1, Number(widthPx) || 1920);
    const h = Math.max(1, Number(heightPx) || 1080);
    const diagPx = Math.sqrt(w * w + h * h);
    const diagIn = Math.max(0.5, Number(diagonalIn) || 27);
    const ppi = diagPx / diagIn;
    const mp = (w * h) / 1e6;
    const printW300 = w / 300;
    const printH300 = h / 300;
    return {
      ppi: `${ppi.toFixed(1)} PPI`,
      dotPitch: `${(25.4 / ppi).toFixed(4)} mm`,
      megapixels: `${mp.toFixed(2)} MP (${(w * h).toLocaleString()} px)`,
      print300: `${printW300.toFixed(2)} × ${printH300.toFixed(2)} inches @ 300 DPI`,
    };
  }, [diagonalIn, heightPx, widthPx]);

  return (
    <CalcLayout
      inputs={
        <div className="space-y-3">
          <NumField label="Horizontal Resolution (px)" value={widthPx} onChange={setWidthPx} min={1} suffix="px" />
          <NumField label="Vertical Resolution (px)" value={heightPx} onChange={setHeightPx} min={1} suffix="px" />
          <NumField label="Display Diagonal (inches)" value={diagonalIn} onChange={setDiagonalIn} min={1} step={0.1} suffix="in" />
        </div>
      }
      results={
        <div className="space-y-3">
          <ResultCard label="Pixel Density" value={stats.ppi} highlight copyValue={stats.ppi} />
          <ResultCard label="Dot Pitch" value={stats.dotPitch} />
          <ResultCard label="Total Pixels" value={stats.megapixels} />
          <ResultCard label="300 DPI Print Dimensions" value={stats.print300} copyValue={stats.print300} />
        </div>
      }
      statusText={stats.ppi}
    />
  );
}
