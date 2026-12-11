"use client";

import JSZip from "jszip";
import { Download, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { Dropzone, NumField, ToolActionBar, ToolPage, useSyncToolStatus } from "@frontend/workspace";
import { WorkbenchPane } from "@frontend/workspace/WorkbenchPane";
import { Button } from "@frontend/components/Button";
import { createSamplePngFile, useLoadedImage } from "@frontend/hooks/useLoadedImage";

interface TileSlice {
  name: string;
  url: string;
  blob: Blob;
}

export default function ImageSplitEngine({ initialFiles }: { initialFiles?: File[] }) {
  const { image, loadFiles } = useLoadedImage(initialFiles);
  const [rows, setRows] = useState("3");
  const [cols, setCols] = useState("3");
  const [tiles, setTiles] = useState<TileSlice[]>([]);

  useEffect(() => {
    if (!image) { setTiles([]); return; }
    let active = true;
    const rCount = Math.max(1, Math.min(8, Number(rows) || 3));
    const cCount = Math.max(1, Math.min(8, Number(cols) || 3));
    const tileW = Math.floor(image.width / cCount);
    const tileH = Math.floor(image.height / rCount);

    const build = async () => {
      const out: TileSlice[] = [];
      for (let r = 0; r < rCount; r++) {
        for (let c = 0; c < cCount; c++) {
          const canvas = document.createElement("canvas");
          canvas.width = tileW;
          canvas.height = tileH;
          canvas.getContext("2d")!.drawImage(image.element, c * tileW, r * tileH, tileW, tileH, 0, 0, tileW, tileH);
          const blob = await new Promise<Blob>((resolve) => canvas.toBlob((b) => resolve(b ?? new Blob()), "image/png"));
          out.push({ name: `tile-r${r + 1}-c${c + 1}.png`, blob, url: URL.createObjectURL(blob) });
        }
      }
      if (active) setTiles(out);
    };
    void build();
    return () => {
      active = false;
    };
  }, [cols, image, rows]);

  useSyncToolStatus(`${tiles.length} grid tiles`, null, false);

  const downloadZip = async () => {
    const zip = new JSZip();
    for (const t of tiles) zip.file(t.name, t.blob);
    const blob = await zip.generateAsync({ type: "blob" });
    const u = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = u;
    a.download = "image-tiles.zip";
    a.click();
    setTimeout(() => URL.revokeObjectURL(u), 1000);
  };

  return (
    <ToolPage wide>
      <ToolActionBar>
        <div className="flex items-center gap-3">
          <div className="w-28"><NumField label="Rows" value={rows} onChange={setRows} min={1} max={8} /></div>
          <div className="w-28"><NumField label="Columns" value={cols} onChange={setCols} min={1} max={8} /></div>
        </div>
        <div className="flex items-center gap-1.5">
          <Button size="sm" variant="secondary" onClick={() => void createSamplePngFile().then((f) => loadFiles([f]))}>
            <Sparkles className="h-3.5 w-3.5" /> Sample
          </Button>
          <Button size="sm" variant="primary" disabled={tiles.length === 0} onClick={() => void downloadZip()}>
            <Download className="h-3.5 w-3.5" /> Download All Tiles ZIP
          </Button>
        </div>
      </ToolActionBar>

      {!image ? (
        <Dropzone onFiles={loadFiles} accept="image/*" title="Drop an image to slice into equal grid tiles" badges={["3×3 Instagram", "ZIP Export"]} />
      ) : (
        <WorkbenchPane title={`Grid Preview (${rows}×${cols})`}>
          <div className="grid gap-1.5 bg-[var(--surface-2)] p-4" style={{ gridTemplateColumns: `repeat(${Math.max(1, Math.min(8, Number(cols) || 3))}, minmax(0, 1fr))` }}>
            {tiles.map((t) => (
              <a key={t.name} href={t.url} download={t.name} title={`Download ${t.name}`} className="block border border-[var(--edge)] hover:opacity-85">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={t.url} alt={t.name} className="w-full object-cover" />
              </a>
            ))}
          </div>
        </WorkbenchPane>
      )}
    </ToolPage>
  );
}
