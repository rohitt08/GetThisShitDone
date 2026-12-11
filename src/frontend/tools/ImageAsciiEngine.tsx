"use client";

import { Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { Checkbox, CopyButton, Dropzone, Slider, Textarea, ToolActionBar, ToolPage, useSyncToolStatus } from "@frontend/workspace";
import { Button } from "@frontend/components/Button";
import { createSamplePngFile, useLoadedImage } from "@frontend/hooks/useLoadedImage";

const RAMP = "@%#*+=-:. ";

export default function ImageAsciiEngine({ initialFiles }: { initialFiles?: File[] }) {
  const { image, loadFiles } = useLoadedImage(initialFiles);
  const [widthCols, setWidthCols] = useState(80);
  const [invert, setInvert] = useState(false);
  const [ascii, setAscii] = useState("");

  useEffect(() => {
    if (!image) { setAscii(""); return; }
    const cols = Math.max(24, Math.min(180, widthCols));
    const rows = Math.max(10, Math.round((image.height / image.width) * cols * 0.48));
    const canvas = document.createElement("canvas");
    canvas.width = cols;
    canvas.height = rows;
    const ctx = canvas.getContext("2d")!;
    ctx.drawImage(image.element, 0, 0, cols, rows);
    const data = ctx.getImageData(0, 0, cols, rows).data;

    const lines: string[] = [];
    for (let y = 0; y < rows; y++) {
      let line = "";
      for (let x = 0; x < cols; x++) {
        const idx = (y * cols + x) * 4;
        const lum = (0.299 * data[idx]! + 0.587 * data[idx + 1]! + 0.114 * data[idx + 2]!) / 255;
        const norm = invert ? 1 - lum : lum;
        line += RAMP[Math.min(RAMP.length - 1, Math.floor(norm * (RAMP.length - 1)))]!;
      }
      lines.push(line);
    }
    setAscii(lines.join("\n"));
  }, [image, invert, widthCols]);

  useSyncToolStatus(ascii ? `${widthCols} columns ASCII art` : "Drop image", null, false);

  return (
    <ToolPage wide>
      <ToolActionBar>
        <div className="flex flex-wrap items-center gap-3">
          <div className="w-40"><Slider label={`Columns (${widthCols})`} value={widthCols} min={24} max={160} onChange={setWidthCols} /></div>
          <Checkbox checked={invert} onCheckedChange={setInvert} label="Invert brightness" />
        </div>
        <div className="flex items-center gap-1.5">
          <Button size="sm" variant="secondary" onClick={() => void createSamplePngFile().then((f) => loadFiles([f]))}>
            <Sparkles className="h-3.5 w-3.5" /> Sample
          </Button>
          <CopyButton value={ascii} disabled={!ascii} label="Copy ASCII" />
        </div>
      </ToolActionBar>

      {!image ? (
        <Dropzone onFiles={loadFiles} accept="image/*" title="Drop an image to convert pixels to ASCII art" badges={["Monospace", "Text Art"]} />
      ) : (
        <Textarea aria-label="Generated ASCII art" readOnly monospace value={ascii} className="min-h-[380px] text-[10px] leading-[1.08]" />
      )}
    </ToolPage>
  );
}
