"use client";

import DOMPurify from "dompurify";
import { Download } from "lucide-react";
import { useMemo, useState } from "react";
import { CopyButton, Textarea, ToolActionBar, ToolPage, useSyncToolStatus } from "@frontend/workspace";
import { WorkbenchPane } from "@frontend/workspace/WorkbenchPane";
import { Button } from "@frontend/components/Button";
import { Chip } from "@frontend/components/Toggle";
import { downloadText } from "@backend/files/clipboard";
import type { ToolEngineProps } from "@backend/catalog/types";

const PRESETS = [
  { label: "Quadratic", tex: "x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}" },
  { label: "Euler", tex: "e^{i\\pi} + 1 = 0" },
  { label: "Gaussian", tex: "f(x) = \\frac{1}{\\sigma\\sqrt{2\\pi}} e^{-\\frac{1}{2}(\\frac{x-\\mu}{\\sigma})^2}" },
  { label: "Integral", tex: "\\int_{0}^{\\infty} e^{-x^2}\\,dx = \\frac{\\sqrt{\\pi}}{2}" },
];

const SYMBOLS: Record<string, string> = {
  "\\alpha": "α", "\\beta": "β", "\\gamma": "γ", "\\delta": "δ", "\\theta": "θ",
  "\\lambda": "λ", "\\mu": "μ", "\\pi": "π", "\\sigma": "σ", "\\phi": "φ", "\\omega": "ω",
  "\\Sigma": "Σ", "\\Omega": "Ω", "\\Delta": "Δ", "\\pm": "±", "\\mp": "∓",
  "\\times": "×", "\\div": "÷", "\\cdot": "·", "\\infty": "∞", "\\le": "≤", "\\ge": "≥",
  "\\ne": "≠", "\\approx": "≈", "\\int": "∫", "\\sum": "∑", "\\prod": "∏", "\\partial": "∂",
  "\\nabla": "∇", "\\rightarrow": "→", "\\to": "→", "\\,": " ", "\\quad": "  ",
};

function renderLatexToHtml(tex: string): string {
  let html = tex.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  html = html.replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, '<span class="inline-flex flex-col items-center align-middle mx-1"><span class="border-b border-current px-1 leading-tight">$1</span><span class="px-1 leading-tight">$2</span></span>');
  html = html.replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, '<span class="inline-flex flex-col items-center align-middle mx-1"><span class="border-b border-current px-1 leading-tight">$1</span><span class="px-1 leading-tight">$2</span></span>');
  html = html.replace(/\\sqrt\{([^{}]+)\}/g, '<span class="inline-flex items-baseline">√<span class="border-t border-current px-0.5">$1</span></span>');
  html = html.replace(/\^\{([^{}]+)\}|\^([a-zA-Z0-9])/g, "<sup>$1$2</sup>");
  html = html.replace(/_\{([^{}]+)\}|_([a-zA-Z0-9])/g, "<sub>$1$2</sub>");
  for (const [k, v] of Object.entries(SYMBOLS)) {
    html = html.split(k).join(v);
  }
  if (typeof window === "undefined") return html;
  return DOMPurify.sanitize(html, { USE_PROFILES: { html: true } });
}

function texToUnicodeMath(tex: string): string {
  let out = tex;
  for (let pass = 0; pass < 3; pass += 1) {
    out = out.replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, "($1)/($2)");
    out = out.replace(/\\sqrt\{([^{}]+)\}/g, "√($1)");
  }
  out = out.replace(/\^\{([^{}]+)\}/g, "^$1").replace(/_\{([^{}]+)\}/g, "_$1");
  for (const [k, v] of Object.entries(SYMBOLS)) {
    out = out.split(k).join(v);
  }
  return out.replace(/[<>&"]/g, "");
}

export default function LatexEditorEngine({ initialText }: ToolEngineProps) {
  const [tex, setTex] = useState<string>(() => initialText ?? PRESETS[0]!.tex);
  const renderedHtml = useMemo(() => renderLatexToHtml(tex), [tex]);

  useSyncToolStatus(`${tex.length} TeX chars`, null, false);

  const handleExportSvg = () => {
    const mathText = texToUnicodeMath(tex);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="760" height="160"><rect width="760" height="160" rx="12" fill="#fffdf8" stroke="#161513" stroke-width="2"/><text x="50%" y="54%" text-anchor="middle" font-family="Georgia, serif" font-size="24" fill="#161513">${mathText}</text></svg>`;
    downloadText(svg, "formula.svg", "image/svg+xml;charset=utf-8");
  };

  return (
    <ToolPage wide>
      <ToolActionBar>
        <div className="flex flex-wrap gap-1.5">
          {PRESETS.map((p) => (
            <Chip key={p.label} active={tex === p.tex} onClick={() => setTex(p.tex)}>
              {p.label}
            </Chip>
          ))}
        </div>
        <div className="flex items-center gap-1.5">
          <CopyButton value={`$$${tex}$$`} label="Copy LaTeX" />
          <Button size="sm" variant="primary" onClick={handleExportSvg}>
            <Download className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            Export SVG
          </Button>
        </div>
      </ToolActionBar>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <WorkbenchPane title="LaTeX Source" copyValue={tex}>
          <Textarea
            aria-label="LaTeX expression"
            monospace
            value={tex}
            onChange={(e) => setTex(e.target.value)}
            className="min-h-[220px] rounded-none border-0 shadow-none"
          />
        </WorkbenchPane>
        <WorkbenchPane title="Rendered Formula">
          <div
            className="flex min-h-[220px] items-center justify-center p-6 font-serif text-[26px] text-[var(--ink)]"
            dangerouslySetInnerHTML={{ __html: renderedHtml }}
          />
        </WorkbenchPane>
      </div>
    </ToolPage>
  );
}
