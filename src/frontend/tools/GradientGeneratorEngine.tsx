"use client";

import { Plus, Shuffle, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { CopyButton, Input, Select, Slider, Textarea, ToolActionBar, ToolPage, useSyncToolStatus } from "@frontend/workspace";
import { WorkbenchPane } from "@frontend/workspace/WorkbenchPane";
import { Button } from "@frontend/components/Button";

interface ColorStop {
  color: string;
  pos: number;
}

export default function GradientGeneratorEngine() {
  const [kind, setKind] = useState<"linear" | "radial" | "conic">("linear");
  const [angle, setAngle] = useState(135);
  const [stops, setStops] = useState<ColorStop[]>([
    { color: "#4D6FFF", pos: 0 },
    { color: "#B8A7FF", pos: 50 },
    { color: "#FFD84D", pos: 100 },
  ]);

  const cssVal = useMemo(() => {
    const s = stops.map((st) => `${st.color} ${st.pos}%`).join(", ");
    if (kind === "radial") return `radial-gradient(circle, ${s})`;
    if (kind === "conic") return `conic-gradient(from ${angle}deg, ${s})`;
    return `linear-gradient(${angle}deg, ${s})`;
  }, [angle, kind, stops]);

  const cssRule = `background: ${cssVal};`;
  useSyncToolStatus(`${stops.length} stops · ${kind}`, null, false);

  const randomize = () => {
    const randHex = () =>
      `#${Math.floor(Math.random() * 0xffffff)
        .toString(16)
        .padStart(6, "0")
        .toUpperCase()}`;
    setAngle(Math.floor(Math.random() * 360));
    setStops([
      { color: randHex(), pos: 0 },
      { color: randHex(), pos: 100 },
    ]);
  };

  return (
    <ToolPage wide>
      <ToolActionBar>
        <div className="flex items-center gap-2">
          <Select aria-label="Gradient type" value={kind} onChange={(e) => setKind(e.target.value as "linear" | "radial" | "conic")} className="h-8 w-36 text-[12px]">
            <option value="linear">Linear Gradient</option>
            <option value="radial">Radial Gradient</option>
            <option value="conic">Conic Gradient</option>
          </Select>
          <Button size="sm" variant="secondary" onClick={randomize}>
            <Shuffle className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            Random
          </Button>
        </div>
        <CopyButton value={cssRule} label="Copy CSS" />
      </ToolActionBar>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="card space-y-4 p-4 lg:col-span-5">
          {kind !== "radial" ? <Slider label="Angle (deg)" value={angle} min={0} max={360} onChange={setAngle} /> : null}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[12.5px] font-bold">Color Stops</span>
              <Button size="sm" variant="secondary" onClick={() => setStops([...stops, { color: "#5CE1A3", pos: 100 }])}>
                <Plus className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                Add Stop
              </Button>
            </div>
            {stops.map((st, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  aria-label={`Stop ${idx + 1} color`}
                  type="color"
                  value={st.color}
                  onChange={(e) => {
                    const next = [...stops];
                    next[idx] = { ...st, color: e.target.value };
                    setStops(next);
                  }}
                  className="h-9 w-10 rounded border border-[var(--edge)]"
                />
                <Input
                  aria-label={`Stop ${idx + 1} position %`}
                  type="number"
                  min={0}
                  max={100}
                  value={String(st.pos)}
                  onChange={(e) => {
                    const next = [...stops];
                    next[idx] = { ...st, pos: Math.max(0, Math.min(100, Number(e.target.value) || 0)) };
                    setStops(next);
                  }}
                  className="w-24 font-mono"
                />
                {stops.length > 2 ? (
                  <Button size="icon" variant="ghost" aria-label="Remove stop" onClick={() => setStops(stops.filter((_, i) => i !== idx))}>
                    <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                  </Button>
                ) : null}
              </div>
            ))}
          </div>
          <Textarea aria-label="CSS gradient" readOnly monospace value={cssRule} className="min-h-[80px]" />
        </div>

        <WorkbenchPane title="Gradient Canvas" className="lg:col-span-7">
          <div className="min-h-[320px] w-full" style={{ background: cssVal }} />
        </WorkbenchPane>
      </div>
    </ToolPage>
  );
}
