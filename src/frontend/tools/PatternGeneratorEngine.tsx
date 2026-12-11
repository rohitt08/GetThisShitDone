"use client";

import { useMemo, useState } from "react";
import { CopyButton, Select, Slider, Textarea, ToolActionBar, ToolPage, useSyncToolStatus } from "@frontend/workspace";
import { WorkbenchPane } from "@frontend/workspace/WorkbenchPane";
import type { ToolEngineProps } from "@backend/catalog/types";

type PatternKind = "mesh" | "dots" | "stripes" | "grid" | "noise";

export default function PatternGeneratorEngine({ preset }: ToolEngineProps) {
  const initKind: PatternKind =
    preset?.kind === "dots" || preset?.kind === "stripes" || preset?.kind === "noise"
      ? (preset.kind as PatternKind)
      : "mesh";

  const [kind, setKind] = useState<PatternKind>(initKind);
  const [c1, setC1] = useState("#4D6FFF");
  const [c2, setC2] = useState("#FFD84D");
  const [bg, setBg] = useState("#F4F0E8");
  const [scale, setScale] = useState(24);

  const { style, css } = useMemo(() => {
    if (kind === "mesh") {
      const bgImg = `radial-gradient(at 18% 25%, ${c1}88 0px, transparent 52%), radial-gradient(at 82% 75%, ${c2}99 0px, transparent 54%)`;
      return {
        style: { backgroundColor: bg, backgroundImage: bgImg },
        css: `background-color: ${bg};\nbackground-image: ${bgImg};`,
      };
    }
    if (kind === "dots") {
      const bgImg = `radial-gradient(${c1} 1.5px, transparent 1.5px)`;
      return {
        style: { backgroundColor: bg, backgroundImage: bgImg, backgroundSize: `${scale}px ${scale}px` },
        css: `background-color: ${bg};\nbackground-image: ${bgImg};\nbackground-size: ${scale}px ${scale}px;`,
      };
    }
    if (kind === "stripes") {
      const bgImg = `repeating-linear-gradient(45deg, ${c1}33, ${c1}33 ${Math.max(2, Math.round(scale / 2))}px, transparent ${Math.max(2, Math.round(scale / 2))}px, transparent ${scale}px)`;
      return {
        style: { backgroundColor: bg, backgroundImage: bgImg },
        css: `background-color: ${bg};\nbackground-image: ${bgImg};`,
      };
    }
    if (kind === "grid") {
      const bgImg = `linear-gradient(to right, ${c1}26 1px, transparent 1px), linear-gradient(to bottom, ${c1}26 1px, transparent 1px)`;
      return {
        style: { backgroundColor: bg, backgroundImage: bgImg, backgroundSize: `${scale}px ${scale}px` },
        css: `background-color: ${bg};\nbackground-image: ${bgImg};\nbackground-size: ${scale}px ${scale}px;`,
      };
    }
    const bgImg = `url("data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='f'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23f)' opacity='0.18'/%3E%3C/svg%3E")`;
    return {
      style: { backgroundColor: bg, backgroundImage: bgImg },
      css: `background-color: ${bg};\nbackground-image: ${bgImg};`,
    };
  }, [bg, c1, c2, kind, scale]);

  useSyncToolStatus(`Pattern: ${kind}`, null, false);

  return (
    <ToolPage wide>
      <ToolActionBar>
        <div className="flex flex-wrap items-center gap-2">
          <Select aria-label="Pattern kind" value={kind} onChange={(e) => setKind(e.target.value as PatternKind)} className="h-8 w-40 text-[12px]">
            <option value="mesh">Mesh Gradient</option>
            <option value="dots">Polka Dots</option>
            <option value="stripes">Diagonal Stripes</option>
            <option value="grid">Blueprint Grid</option>
            <option value="noise">SVG Grain</option>
          </Select>
          <input aria-label="Background color" type="color" value={bg} onChange={(e) => setBg(e.target.value)} className="h-8 w-9 rounded border border-[var(--edge)]" />
          <input aria-label="Color 1" type="color" value={c1} onChange={(e) => setC1(e.target.value)} className="h-8 w-9 rounded border border-[var(--edge)]" />
          <input aria-label="Color 2" type="color" value={c2} onChange={(e) => setC2(e.target.value)} className="h-8 w-9 rounded border border-[var(--edge)]" />
        </div>
        <CopyButton value={css} label="Copy CSS" />
      </ToolActionBar>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="card space-y-4 p-4 lg:col-span-5">
          <Slider label="Pattern Scale (px)" value={scale} min={8} max={64} onChange={setScale} />
          <Textarea aria-label="CSS pattern code" readOnly monospace value={css} className="min-h-[160px]" />
        </div>
        <WorkbenchPane title="Pattern Preview" className="lg:col-span-7">
          <div className="min-h-[300px] w-full" style={style} />
        </WorkbenchPane>
      </div>
    </ToolPage>
  );
}
