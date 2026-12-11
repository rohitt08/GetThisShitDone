"use client";

import JSZip from "jszip";
import { Download, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { Dropzone, Input, ToolActionBar, ToolPage, useSyncToolStatus } from "@frontend/workspace";
import { WorkbenchPane } from "@frontend/workspace/WorkbenchPane";
import { Button } from "@frontend/components/Button";
import type { ToolEngineProps } from "@backend/catalog/types";

function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Canvas export failed"))), "image/png");
  });
}

async function buildIcoFromPngSizes(drawSource: (size: number) => Promise<Blob>): Promise<Blob> {
  const sizes = [16, 32, 48];
  const pngBuffers = await Promise.all(sizes.map(async (s) => new Uint8Array(await (await drawSource(s)).arrayBuffer())));

  const headerSize = 6;
  const entrySize = 16;
  const dataOffsetStart = headerSize + entrySize * sizes.length;
  const totalBytes = dataOffsetStart + pngBuffers.reduce((sum, b) => sum + b.length, 0);

  const ico = new Uint8Array(totalBytes);
  const view = new DataView(ico.buffer);
  view.setUint16(0, 0, true); // reserved
  view.setUint16(2, 1, true); // ICO type
  view.setUint16(4, sizes.length, true);

  let offset = dataOffsetStart;
  sizes.forEach((size, idx) => {
    const entryBase = headerSize + idx * entrySize;
    const buf = pngBuffers[idx]!;
    ico[entryBase] = size === 256 ? 0 : size;
    ico[entryBase + 1] = size === 256 ? 0 : size;
    ico[entryBase + 2] = 0;
    ico[entryBase + 3] = 0;
    view.setUint16(entryBase + 4, 1, true);
    view.setUint16(entryBase + 6, 32, true);
    view.setUint32(entryBase + 8, buf.length, true);
    view.setUint32(entryBase + 12, offset, true);
    ico.set(buf, offset);
    offset += buf.length;
  });

  return new Blob([ico], { type: "image/x-icon" });
}

export default function FaviconGeneratorEngine({ preset, initialFiles }: ToolEngineProps) {
  const [sourceMode, setSourceMode] = useState<"text" | "image">(() =>
    preset?.source === "text" ? "text" : "text"
  );
  const [letter, setLetter] = useState("G");
  const [bgColor, setBgColor] = useState("#111111");
  const [fgColor, setFgColor] = useState("#FFD84D");
  const [radiusPct, setRadiusPct] = useState(22);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [previews, setPreviews] = useState<Array<{ size: number; url: string }>>([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const file = initialFiles?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setImageUrl(url);
    setSourceMode("image");
    return () => URL.revokeObjectURL(url);
  }, [initialFiles]);

  const drawIconBlob = async (size: number): Promise<Blob> => {
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d")!;
    const r = (size * radiusPct) / 100;

    ctx.beginPath();
    ctx.roundRect(0, 0, size, size, r);
    ctx.clip();

    if (sourceMode === "image" && imageUrl) {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = reject;
        el.src = imageUrl;
      });
      ctx.drawImage(img, 0, 0, size, size);
    } else {
      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, size, size);
      ctx.fillStyle = fgColor;
      ctx.font = `900 ${Math.round(size * 0.58)}px system-ui, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(letter.slice(0, 3) || "U", size / 2, size * 0.53);
    }
    return canvasToBlob(canvas);
  };

  useEffect(() => {
    let active = true;
    const urls: string[] = [];
    void Promise.all([16, 32, 64, 180].map(async (size) => ({ size, url: URL.createObjectURL(await drawIconBlob(size)) })))
      .then((res) => {
        if (!active) {
          res.forEach((r) => URL.revokeObjectURL(r.url));
          return;
        }
        urls.push(...res.map((r) => r.url));
        setPreviews(res);
      });
    return () => {
      active = false;
      urls.forEach((u) => URL.revokeObjectURL(u));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bgColor, fgColor, imageUrl, letter, radiusPct, sourceMode]);

  useSyncToolStatus("Ready to export ICO & App Icons ZIP", null, busy);

  const handleDownloadIco = async () => {
    setBusy(true);
    try {
      const ico = await buildIcoFromPngSizes(drawIconBlob);
      const u = URL.createObjectURL(ico);
      const a = document.createElement("a");
      a.href = u;
      a.download = "favicon.ico";
      a.click();
      setTimeout(() => URL.revokeObjectURL(u), 1000);
    } finally {
      setBusy(false);
    }
  };

  const handleDownloadBundleZip = async () => {
    setBusy(true);
    try {
      const zip = new JSZip();
      zip.file("favicon.ico", await buildIcoFromPngSizes(drawIconBlob));
      for (const size of [16, 32, 48, 180, 192, 512]) {
        const name =
          size === 180 ? "apple-touch-icon.png" : size >= 192 ? `icon-${size}.png` : `favicon-${size}x${size}.png`;
        zip.file(name, await drawIconBlob(size));
      }
      const blob = await zip.generateAsync({ type: "blob" });
      const u = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = u;
      a.download = "getthisshitdone-favicons-pack.zip";
      a.click();
      setTimeout(() => URL.revokeObjectURL(u), 1000);
    } finally {
      setBusy(false);
    }
  };

  return (
    <ToolPage wide>
      <ToolActionBar>
        <div className="flex flex-wrap items-center gap-2">
          <Input aria-label="Text or emoji glyph" value={letter} onChange={(e) => { setSourceMode("text"); setLetter(e.target.value); }} className="h-8 w-24 font-bold" />
          <label className="flex items-center gap-1.5 text-[12px] font-semibold">
            Bg <input aria-label="Background color" type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="h-7 w-9 rounded border border-[var(--edge)]" />
          </label>
          <label className="flex items-center gap-1.5 text-[12px] font-semibold">
            Text <input aria-label="Text color" type="color" value={fgColor} onChange={(e) => setFgColor(e.target.value)} className="h-7 w-9 rounded border border-[var(--edge)]" />
          </label>
          <Input aria-label="Corner radius %" type="number" min={0} max={50} value={String(radiusPct)} onChange={(e) => setRadiusPct(Number(e.target.value) || 0)} className="h-8 w-20 text-[12px]" />
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <Button size="sm" variant="secondary" onClick={() => { setSourceMode("text"); setLetter("GD"); setBgColor("#1F1B17"); setFgColor("#EC560D"); }}>
            <Sparkles className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            Sample
          </Button>
          <Button size="sm" variant="secondary" onClick={() => void handleDownloadIco()} disabled={busy}>
            <Download className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            Download .ICO
          </Button>
          <Button size="sm" variant="primary" onClick={() => void handleDownloadBundleZip()} disabled={busy}>
            <Download className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            Download Full ZIP Pack
          </Button>
        </div>
      </ToolActionBar>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Dropzone
          onFiles={(files) => {
            const f = files[0];
            if (!f) return;
            const u = URL.createObjectURL(f);
            setImageUrl(u);
            setSourceMode("image");
          }}
          accept="image/*"
          title="Or drop a logo / PNG / SVG image"
          subtitle="Overrides text emblem and builds multi-resolution ICO + PWA icons."
          badges={["PNG", "SVG", "JPG", "WebP"]}
        />
        <WorkbenchPane title="Live Icon Sizes Preview">
          <div className="flex flex-wrap items-end gap-5 p-6">
            {previews.map((p) => (
              <div key={p.size} className="flex flex-col items-center gap-1.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.url} alt={`${p.size}px favicon preview`} style={{ width: Math.min(96, p.size), height: Math.min(96, p.size) }} className="border border-[var(--edge)]" />
                <span className="font-mono text-[11px] text-[var(--ink-3)]">{p.size}×{p.size}</span>
              </div>
            ))}
          </div>
        </WorkbenchPane>
      </div>
    </ToolPage>
  );
}
