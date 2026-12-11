"use client";

import { Download, Sparkles } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Dropzone, NumField, Textarea, ToolActionBar, ToolPage, useSyncToolStatus } from "@frontend/workspace";
import { WorkbenchPane } from "@frontend/workspace/WorkbenchPane";
import { Button } from "@frontend/components/Button";
import { useObjectUrl } from "@frontend/hooks/useObjectUrl";
import type { ToolEngineProps } from "@backend/catalog/types";

interface SpriteFrame {
  name: string;
  url: string;
  width: number;
  height: number;
}

export default function SpriteSheetEngine({ initialFiles }: ToolEngineProps) {
  const [frames, setFrames] = useState<SpriteFrame[]>([]);
  const frameUrlsRef = useRef<string[]>([]);
  const [cols, setCols] = useState("4");
  const [padding, setPadding] = useState("4");
  const { url: sheetUrl, setUrl: setSheetUrl, clearUrl: clearSheetUrl } = useObjectUrl();
  const [cssOut, setCssOut] = useState("");

  useEffect(() => {
    frameUrlsRef.current = frames.map((f) => f.url).filter((u) => u.startsWith("blob:"));
  }, [frames]);

  useEffect(() => {
    return () => {
      for (const u of frameUrlsRef.current) URL.revokeObjectURL(u);
    };
  }, []);

  const addFiles = async (files: File[]) => {
    const loaded: SpriteFrame[] = [];
    for (const f of files) {
      if (!f.type.startsWith("image/")) continue;
      const url = URL.createObjectURL(f);
      const dims = await new Promise<{ w: number; h: number }>((resolve) => {
        const img = new Image();
        img.onload = () => resolve({ w: img.naturalWidth, h: img.naturalHeight });
        img.onerror = () => resolve({ w: 64, h: 64 });
        img.src = url;
      });
      loaded.push({ name: f.name.replace(/\.[^.]+$/, ""), url, width: dims.w, height: dims.h });
    }
    setFrames((prev) => [...prev, ...loaded]);
  };

  useEffect(() => {
    if (initialFiles && initialFiles.length > 0) void addFiles(initialFiles);
  }, [initialFiles]);

  const handleLoadSample = () => {
    const colors = ["#4D6FFF", "#FF6B5E", "#FFD84D", "#5CE1A3"];
    const next: SpriteFrame[] = colors.map((col, idx) => {
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect width="64" height="64" rx="12" fill="${col}"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-weight="900" font-size="24" fill="#111">${idx + 1}</text></svg>`;
      return {
        name: `sprite-${idx + 1}`,
        url: `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`,
        width: 64,
        height: 64,
      };
    });
    setFrames(next);
  };

  useEffect(() => {
    if (frames.length === 0) {
      clearSheetUrl();
      setCssOut("");
      return;
    }
    let active = true;
    const renderSheet = async () => {
      const cCount = Math.max(1, Number(cols) || 4);
      const pad = Math.max(0, Number(padding) || 0);
      const cellW = Math.max(...frames.map((f) => f.width));
      const cellH = Math.max(...frames.map((f) => f.height));
      const rows = Math.ceil(frames.length / cCount);
      const sheetW = cCount * cellW + (cCount + 1) * pad;
      const sheetH = rows * cellH + (rows + 1) * pad;

      const canvas = document.createElement("canvas");
      canvas.width = sheetW;
      canvas.height = sheetH;
      const ctx = canvas.getContext("2d")!;
      const cssLines = [`.sprite { display: inline-block; background-image: url("sprite-sheet.png"); background-repeat: no-repeat; }`];

      for (let i = 0; i < frames.length; i++) {
        const frame = frames[i]!;
        const col = i % cCount;
        const row = Math.floor(i / cCount);
        const x = pad + col * (cellW + pad);
        const y = pad + row * (cellH + pad);
        const img = await new Promise<HTMLImageElement>((resolve) => {
          const el = new Image();
          el.onload = () => resolve(el);
          el.src = frame.url;
        });
        ctx.drawImage(img, x, y, frame.width, frame.height);
        const cls = frame.name.replace(/[^a-z0-9_-]/gi, "-").toLowerCase();
        cssLines.push(`.sprite-${cls} { width: ${frame.width}px; height: ${frame.height}px; background-position: -${x}px -${y}px; }`);
      }

      if (!active) return;
      setCssOut(cssLines.join("\n"));
      canvas.toBlob((blob) => {
        if (!active || !blob) return;
        const u = URL.createObjectURL(blob);
        setSheetUrl(u);
      }, "image/png");
    };
    void renderSheet();
    return () => {
      active = false;
    };
  }, [clearSheetUrl, cols, frames, padding, setSheetUrl]);

  useSyncToolStatus(`${frames.length} sprites loaded`, null, false);

  return (
    <ToolPage wide>
      <ToolActionBar>
        <div className="flex flex-wrap items-center gap-2">
          <div className="w-28"><NumField label="Columns" value={cols} onChange={setCols} min={1} max={16} /></div>
          <div className="w-28"><NumField label="Padding" value={padding} onChange={setPadding} min={0} max={64} suffix="px" /></div>
        </div>
        <div className="flex items-center gap-1.5">
          <Button size="sm" variant="secondary" onClick={handleLoadSample}>
            <Sparkles className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            Sample Sprites
          </Button>
          <Button size="sm" variant="ghost" onClick={() => {
            for (const u of frameUrlsRef.current) URL.revokeObjectURL(u);
            setFrames([]);
          }} disabled={frames.length === 0}>
            Clear
          </Button>
          {sheetUrl ? (
            <a href={sheetUrl} download="sprite-sheet.png" className="inline-flex h-8 items-center gap-1.5 rounded-[var(--r)] border border-[var(--accent)] bg-[var(--accent)] px-3 text-[12.5px] font-semibold text-[var(--accent-fg)] no-underline hover:bg-[var(--accent-hover)]">
              <Download className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              Download PNG
            </a>
          ) : null}
        </div>
      </ToolActionBar>

      <Dropzone
        onFiles={addFiles}
        multiple
        accept="image/*"
        title="Drop multiple icons or sprite frames"
        subtitle="Packs images cleanly into a grid sprite sheet + CSS rules locally."
        badges={["PNG", "SVG", "WebP"]}
      />

      {frames.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <WorkbenchPane title="Sprite Sheet Preview">
            <div className="flex min-h-[220px] items-center justify-center bg-[var(--surface-2)] p-4">
              {sheetUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img src={sheetUrl} alt="Packed sprite sheet" className="max-h-72 border border-[var(--edge)]" />
              ) : null}
            </div>
          </WorkbenchPane>
          <WorkbenchPane title="Generated CSS" copyValue={cssOut}>
            <Textarea aria-label="Sprite CSS" readOnly monospace value={cssOut} className="min-h-[220px] rounded-none border-0 shadow-none" />
          </WorkbenchPane>
        </div>
      ) : null}
    </ToolPage>
  );
}
