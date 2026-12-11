"use client";

import { Download, Sparkles } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { CopyButton, Dropzone, InspectorMetricGrid, readFileAsText, Textarea, ToolActionBar, ToolErrorBanner, ToolPage, useSyncToolStatus } from "@frontend/workspace";
import { WorkbenchPane } from "@frontend/workspace/WorkbenchPane";
import { Button } from "@frontend/components/Button";
import type { ToolEngineProps } from "@backend/catalog/types";
import { optimizeSvgMarkup, sanitizeSvg } from "@backend/processors/design-tools";

const SAMPLE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120">
  <!-- GetThisShitDone Vector Demo -->
  <rect x="8" y="8" width="104" height="104" rx="20" fill="#161513" />
  <circle cx="60" cy="60" r="34" fill="#FFD84D" />
  <circle cx="60" cy="60" r="14" fill="#4D6FFF" />
</svg>`;

export default function SvgToolsEngine({ initialFiles, initialText }: ToolEngineProps) {
  const [svgInput, setSvgInput] = useState<string>(() => initialText ?? SAMPLE_SVG);
  const [scale, setScale] = useState(2);

  useEffect(() => {
    const f = initialFiles?.[0];
    if (!f) return;
    let active = true;
    void readFileAsText(f).then((t) => {
      if (active) setSvgInput(t);
    });
    return () => {
      active = false;
    };
  }, [initialFiles]);

  const opt = useMemo(() => optimizeSvgMarkup(svgInput), [svgInput]);
  const safePreview = useMemo(() => sanitizeSvg(svgInput), [svgInput]);
  useSyncToolStatus(opt.ok ? opt.meta?.statusNote ?? null : "Invalid SVG", opt.ok ? null : opt.error, false);

  const exportPng = async () => {
    if (!opt.ok) return;
    const blob = new Blob([opt.data.optimized], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = () => reject(new Error("Could not render SVG image."));
        el.src = url;
      });
      const w = Math.max(64, Number.parseInt(opt.data.width, 10) || img.naturalWidth || 256) * scale;
      const h = Math.max(64, Number.parseInt(opt.data.height, 10) || img.naturalHeight || 256) * scale;
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d")!;
      ctx.drawImage(img, 0, 0, w, h);
      canvas.toBlob((pngBlob) => {
        if (!pngBlob) return;
        const dl = URL.createObjectURL(pngBlob);
        const a = document.createElement("a");
        a.href = dl;
        a.download = `vector-${scale}x.png`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(dl), 1000);
      }, "image/png");
    } finally {
      URL.revokeObjectURL(url);
    }
  };

  return (
    <ToolPage wide>
      <ToolActionBar>
        <div className="flex items-center gap-2">
          <Button size="sm" variant="secondary" onClick={() => setSvgInput(SAMPLE_SVG)}>
            <Sparkles className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            Sample
          </Button>
          <select aria-label="PNG export scale" value={scale} onChange={(e) => setScale(Number(e.target.value) || 2)} className="field h-8 px-2 text-[12px]">
            <option value={1}>PNG 1x</option>
            <option value={2}>PNG 2x</option>
            <option value={4}>PNG 4x</option>
          </select>
        </div>
        <div className="flex items-center gap-1.5">
          {opt.ok ? <CopyButton value={opt.data.optimized} label="Copy Optimized SVG" /> : null}
          <Button size="sm" variant="primary" disabled={!opt.ok} onClick={() => void exportPng()}>
            <Download className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            Export PNG
          </Button>
        </div>
      </ToolActionBar>

      <Dropzone
        accept=".svg,image/svg+xml"
        onFiles={(files) => {
          const f = files[0];
          if (f) void readFileAsText(f).then(setSvgInput);
        }}
        title="Drop an .svg file or paste markup below"
        subtitle="Sanitizes SVG with DOMPurify, removes bloat comments/metadata, and exports PNG locally."
        badges={["SVG", "PNG Export"]}
      />

      {opt.ok ? (
        <InspectorMetricGrid
          metrics={[
            { label: "Dimensions", value: `${opt.data.width} × ${opt.data.height}` },
            { label: "viewBox", value: opt.data.viewBox },
            { label: "SVG Elements", value: opt.data.nodeCount },
            { label: "Optimized Size", value: `${opt.data.optimized.length} B` },
          ]}
        />
      ) : (
        <ToolErrorBanner error={opt.error} />
      )}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <WorkbenchPane title="SVG Markup" copyValue={svgInput}>
          <Textarea aria-label="SVG markup editor" monospace value={svgInput} onChange={(e) => setSvgInput(e.target.value)} className="min-h-[260px] rounded-none border-0 shadow-none" />
        </WorkbenchPane>
        <WorkbenchPane title="Live Rendered SVG">
          <div className="flex min-h-[260px] items-center justify-center bg-[var(--surface-2)] p-6">
            {opt.ok ? (
              <div className="max-h-60 max-w-full overflow-hidden" dangerouslySetInnerHTML={{ __html: safePreview }} />
            ) : null}
          </div>
        </WorkbenchPane>
      </div>
    </ToolPage>
  );
}
