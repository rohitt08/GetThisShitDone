"use client";

import { Download, Sparkles } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { Input, Select, Textarea, ToolActionBar, ToolPage, useSyncToolStatus } from "@frontend/workspace";
import { WorkbenchPane } from "@frontend/workspace/WorkbenchPane";
import { Button } from "@frontend/components/Button";
import { Checkbox } from "@frontend/components/Toggle";
import type { ToolEngineProps } from "@backend/catalog/types";
import { CODE_IMAGE_THEMES, CODE_KEYWORDS } from "@backend/processors/code-to-image";

const SAMPLE_CODE = `// 100% browser-local snippet
export async function digestSha256(text: string): Promise<string> {
  const bytes = new TextEncoder().encode(text);
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, "0")).join("");
}`;

export default function CodeToImageEngine({ initialText }: ToolEngineProps) {
  const [code, setCode] = useState<string>(() => initialText ?? SAMPLE_CODE);
  const [title, setTitle] = useState("hash.ts");
  const [themeId, setThemeId] = useState("obsidian");
  const [showLineNumbers, setShowLineNumbers] = useState(true);
  const [padding, setPadding] = useState(40);
  const [exporting, setExporting] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const theme = useMemo(
    () => CODE_IMAGE_THEMES.find((t) => t.id === themeId) ?? CODE_IMAGE_THEMES[0]!,
    [themeId]
  );

  const lines = useMemo(() => code.split("\n"), [code]);
  useSyncToolStatus(`${lines.length} lines · ${theme.label}`, null, exporting);

  const handleExportPng = () => {
    const canvas = canvasRef.current ?? document.createElement("canvas");
    const fontSize = 14;
    const lineHeight = 22;
    const charWidth = 8.4;
    const gutterWidth = showLineNumbers ? 44 : 0;
    const maxLineChars = Math.max(36, ...lines.map((l) => l.length));
    const cardW = Math.ceil(gutterWidth + maxLineChars * charWidth + 48);
    const cardH = Math.ceil(52 + lines.length * lineHeight + 24);
    const width = cardW + padding * 2;
    const height = cardH + padding * 2;

    const dpr = 2;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    setExporting(true);
    ctx.scale(dpr, dpr);

    const grad = ctx.createLinearGradient(0, 0, width, height);
    if (theme.id === "paper") {
      grad.addColorStop(0, "#ffd84d");
      grad.addColorStop(1, "#ff8fc7");
    } else if (theme.id === "mint") {
      grad.addColorStop(0, "#46d4e6");
      grad.addColorStop(1, "#5ce1a3");
    } else {
      grad.addColorStop(0, "#4d6fff");
      grad.addColorStop(1, "#8b5cf6");
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = "rgba(0,0,0,0.28)";
    ctx.beginPath();
    ctx.roundRect(padding + 6, padding + 8, cardW, cardH, 12);
    ctx.fill();

    ctx.fillStyle = theme.cardBg;
    ctx.beginPath();
    ctx.roundRect(padding, padding, cardW, cardH, 12);
    ctx.fill();

    const dots = ["#ff5f56", "#ffbd2e", "#27c93f"];
    dots.forEach((col, i) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(padding + 20 + i * 18, padding + 22, 5.5, 0, Math.PI * 2);
      ctx.fill();
    });

    if (title.trim()) {
      ctx.fillStyle = theme.comment;
      ctx.font = "600 12px monospace";
      ctx.textAlign = "center";
      ctx.fillText(title, padding + cardW / 2, padding + 26);
      ctx.textAlign = "left";
    }

    ctx.font = `500 ${fontSize}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;
    lines.forEach((line, rowIdx) => {
      const y = padding + 58 + rowIdx * lineHeight;
      if (showLineNumbers) {
        ctx.fillStyle = theme.comment;
        ctx.fillText(String(rowIdx + 1).padStart(2, " "), padding + 18, y);
      }

      const xStart = padding + 22 + gutterWidth;
      const trimmed = line.trim();
      if (trimmed.startsWith("//") || trimmed.startsWith("#")) {
        ctx.fillStyle = theme.comment;
        ctx.fillText(line, xStart, y);
        return;
      }

      let x = xStart;
      const tokens = line.split(/(\s+|"[^"]*"|'[^']*'|\b)/g).filter(Boolean);
      for (const tok of tokens) {
        if ((tok.startsWith('"') && tok.endsWith('"')) || (tok.startsWith("'") && tok.endsWith("'"))) {
          ctx.fillStyle = theme.string;
        } else if (CODE_KEYWORDS.has(tok)) {
          ctx.fillStyle = theme.keyword;
        } else {
          ctx.fillStyle = theme.text;
        }
        ctx.fillText(tok, x, y);
        x += ctx.measureText(tok).width;
      }
    });

    canvas.toBlob((blob) => {
      setExporting(false);
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${(title || "snippet").replace(/[^a-z0-9._-]/gi, "_")}.png`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }, "image/png");
  };

  return (
    <ToolPage wide>
      <canvas ref={canvasRef} className="hidden" aria-hidden="true" />
      <ToolActionBar>
        <div className="flex flex-wrap items-center gap-2">
          <Select aria-label="Theme" value={themeId} onChange={(e) => setThemeId(e.target.value)} className="h-8 w-36 text-[12px]">
            {CODE_IMAGE_THEMES.map((t) => (
              <option key={t.id} value={t.id}>{t.label}</option>
            ))}
          </Select>
          <Input aria-label="Window filename" value={title} onChange={(e) => setTitle(e.target.value)} className="h-8 w-32 text-[12px]" />
          <Select aria-label="Padding" value={String(padding)} onChange={(e) => setPadding(Number(e.target.value) || 40)} className="h-8 w-28 text-[12px]">
            <option value="24">24px pad</option>
            <option value="40">40px pad</option>
            <option value="64">64px pad</option>
          </Select>
          <Checkbox checked={showLineNumbers} onCheckedChange={setShowLineNumbers} label="Line numbers" />
        </div>
        <div className="flex items-center gap-1.5">
          <Button size="sm" variant="secondary" onClick={() => setCode(SAMPLE_CODE)}>
            <Sparkles className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            Sample
          </Button>
          <Button size="sm" variant="primary" onClick={handleExportPng} disabled={!code.trim() || exporting}>
            <Download className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            Export 2x PNG
          </Button>
        </div>
      </ToolActionBar>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <WorkbenchPane title="Source Code" copyValue={code}>
          <Textarea
            aria-label="Code source"
            monospace
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="min-h-[300px] rounded-none border-0 shadow-none"
          />
        </WorkbenchPane>

        <div className="flex items-center justify-center rounded-[var(--r)] border border-[var(--edge)] p-6 overflow-x-auto" style={{ background: theme.background, padding: `${Math.min(48, padding)}px` }}>
          <div className="w-full rounded-[12px] p-4 shadow-xl" style={{ background: theme.cardBg, color: theme.text }}>
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f56]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#ffbd2e]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#27c93f]" />
              </div>
              <span className="font-mono text-[11px] opacity-70">{title}</span>
              <span className="w-8" />
            </div>
            <pre className="overflow-x-auto font-mono text-[12.5px] leading-relaxed">
              {lines.map((line, i) => (
                <div key={i} className="flex gap-3">
                  {showLineNumbers ? (
                    <span className="w-5 select-none text-right opacity-45">{i + 1}</span>
                  ) : null}
                  <span>{line || " "}</span>
                </div>
              ))}
            </pre>
          </div>
        </div>
      </div>
    </ToolPage>
  );
}
