"use client";

import { useMemo, useState } from "react";
import {
  CopyButton,
  Input,
  Select,
  Slider,
  Textarea,
  ToolActionBar,
  ToolPage,
  useSyncToolStatus,
} from "@frontend/workspace";
import { WorkbenchPane } from "@frontend/workspace/WorkbenchPane";
import type { ToolEngineProps } from "@backend/catalog/types";
import { buildBlobSvgPath } from "@backend/processors/design-tools";

type CssGenKind = "text-shadow" | "glassmorphism" | "neumorphism" | "neo-brutalism" | "button" | "blob" | "noise";

export default function CssGeneratorEngine({ preset }: ToolEngineProps) {
  const initKind = typeof preset?.generator === "string" ? (preset.generator as CssGenKind) : "glassmorphism";
  const [kind, setKind] = useState<CssGenKind>(initKind);
  const [blur, setBlur] = useState(14);
  const [opacity, setOpacity] = useState(25);
  const [radius, setRadius] = useState(14);
  const [accent, setAccent] = useState("#4D6FFF");
  const [seed, setSeed] = useState(4);

  const blobPath = useMemo(() => buildBlobSvgPath(Math.max(5, Math.min(12, Math.round(blur / 2))), seed), [blur, seed]);

  const { css, style } = useMemo(() => {
    switch (kind) {
      case "text-shadow": {
        const ts = `${Math.round(seed)}px ${Math.round(seed + 1)}px ${blur}px ${accent}`;
        return {
          css: `.hero-title {\n  text-shadow: ${ts};\n}`,
          style: { textShadow: ts, color: "#161513" } as React.CSSProperties,
        };
      }
      case "glassmorphism": {
        const bg = `rgba(255, 255, 255, ${(opacity / 100).toFixed(2)})`;
        const cssCode = `.glass-card {\n  background: ${bg};\n  backdrop-filter: blur(${blur}px);\n  -webkit-backdrop-filter: blur(${blur}px);\n  border-radius: ${radius}px;\n  border: 1px solid rgba(255, 255, 255, 0.35);\n  box-shadow: 0 8px 32px rgba(17, 17, 17, 0.14);\n}`;
        return {
          css: cssCode,
          style: {
            background: bg,
            backdropFilter: `blur(${blur}px)`,
            borderRadius: `${radius}px`,
            border: "1px solid rgba(255,255,255,0.45)",
            boxShadow: "0 8px 32px rgba(17,17,17,0.16)",
          } as React.CSSProperties,
        };
      }
      case "neumorphism": {
        const d = Math.max(4, Math.round(blur / 2));
        const b = d * 2;
        const cssCode = `.soft-surface {\n  background: #e8e4dc;\n  border-radius: ${radius}px;\n  box-shadow: ${d}px ${d}px ${b}px #c5c0b7, -${d}px -${d}px ${b}px #ffffff;\n}`;
        return {
          css: cssCode,
          style: {
            background: "#e8e4dc",
            borderRadius: `${radius}px`,
            boxShadow: `${d}px ${d}px ${b}px #c5c0b7, -${d}px -${d}px ${b}px #ffffff`,
          } as React.CSSProperties,
        };
      }
      case "neo-brutalism": {
        const off = Math.max(2, Math.round(seed));
        const cssCode = `.brutal-card {\n  background: #ffd84d;\n  color: #111111;\n  border: 2px solid #111111;\n  border-radius: ${radius}px;\n  box-shadow: ${off}px ${off}px 0 #111111;\n}`;
        return {
          css: cssCode,
          style: {
            background: "#ffd84d",
            color: "#111111",
            border: "2px solid #111111",
            borderRadius: `${radius}px`,
            boxShadow: `${off}px ${off}px 0 #111111`,
          } as React.CSSProperties,
        };
      }
      case "button": {
        const cssCode = `.btn-tactile {\n  background: ${accent};\n  color: #ffffff;\n  font-weight: 700;\n  padding: 10px 20px;\n  border: 1.5px solid #111111;\n  border-radius: ${radius}px;\n  box-shadow: 3px 3px 0 #111111;\n  cursor: pointer;\n}`;
        return {
          css: cssCode,
          style: {
            background: accent,
            color: "#ffffff",
            fontWeight: 700,
            padding: "10px 22px",
            border: "1.5px solid #111111",
            borderRadius: `${radius}px`,
            boxShadow: "3px 3px 0 #111111",
          } as React.CSSProperties,
        };
      }
      case "blob":
        return {
          css: `<svg viewBox="0 0 240 240" xmlns="http://www.w3.org/2000/svg">\n  <path fill="${accent}" d="${blobPath}" />\n</svg>`,
          style: {},
        };
      case "noise": {
        const svgUrl = `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='${(opacity / 100).toFixed(2)}'/%3E%3C/svg%3E")`;
        return {
          css: `.noise-layer {\n  background-color: ${accent};\n  background-image: ${svgUrl};\n}`,
          style: { backgroundColor: accent, backgroundImage: svgUrl } as React.CSSProperties,
        };
      }
    }
  }, [accent, blobPath, blur, kind, opacity, radius, seed]);

  useSyncToolStatus(`CSS ${kind} ready`, null, false);

  return (
    <ToolPage wide>
      <ToolActionBar>
        <div className="flex flex-wrap items-center gap-2">
          <Select aria-label="CSS generator preset" value={kind} onChange={(e) => setKind(e.target.value as CssGenKind)} className="h-8 w-44 text-[12px]">
            <option value="glassmorphism">Glassmorphism</option>
            <option value="neumorphism">Neumorphism</option>
            <option value="neo-brutalism">Neo-Brutalism</option>
            <option value="button">Tactile Button</option>
            <option value="text-shadow">Text Shadow</option>
            <option value="blob">Organic SVG Blob</option>
            <option value="noise">SVG Grain / Noise</option>
          </Select>
          <input aria-label="Accent color" type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="h-8 w-10 rounded border border-[var(--edge)]" />
        </div>
        <CopyButton value={css} label="Copy CSS" />
      </ToolActionBar>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="card space-y-4 p-4 lg:col-span-5">
          <Slider label="Blur / Complexity" value={blur} min={2} max={32} onChange={setBlur} />
          <Slider label="Alpha / Density (%)" value={opacity} min={5} max={90} onChange={setOpacity} />
          <Slider label="Border Radius (px)" value={radius} min={0} max={48} onChange={setRadius} />
          <div>
            <label htmlFor="css-seed" className="text-[12px] font-semibold">Offset / Seed</label>
            <Input id="css-seed" type="number" min={1} max={30} value={String(seed)} onChange={(e) => setSeed(Number(e.target.value) || 4)} />
          </div>
          <Textarea aria-label="Generated CSS" readOnly monospace value={css} className="min-h-[160px]" />
        </div>

        <WorkbenchPane title="Live Interactive Preview" className="lg:col-span-7">
          <div
            className="flex min-h-[340px] items-center justify-center p-8"
            style={{ background: "linear-gradient(135deg, #4d6fff33 0%, #ffd84d55 100%)" }}
          >
            {kind === "blob" ? (
              <svg viewBox="0 0 240 240" className="h-56 w-56">
                <path fill={accent} d={blobPath} />
              </svg>
            ) : kind === "button" ? (
              <button type="button" style={style}>
                Click Tactile Button
              </button>
            ) : kind === "text-shadow" ? (
              <p className="text-[36px] font-black tracking-tight" style={style}>
                GetThisShitDone Typography
              </p>
            ) : (
              <div className="flex h-44 w-72 flex-col items-center justify-center p-6 text-center" style={style}>
                <p className="text-[16px] font-extrabold">Preview Surface</p>
                <p className="mt-1 text-[12px] opacity-80">100% local CSS generation</p>
              </div>
            )}
          </div>
        </WorkbenchPane>
      </div>
    </ToolPage>
  );
}
