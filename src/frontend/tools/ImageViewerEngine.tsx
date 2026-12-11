"use client";

import { RotateCw, Sparkles } from "lucide-react";
import { useState } from "react";
import { Checkbox, Dropzone, InspectorMetricGrid, Slider, ToolActionBar, ToolPage, useSyncToolStatus } from "@frontend/workspace";
import { Button } from "@frontend/components/Button";
import { formatBytes } from "@backend/files/clipboard";
import { createSamplePngFile, useLoadedImage } from "@frontend/hooks/useLoadedImage";
import type { ToolEngineProps } from "@backend/catalog/types";

export default function ImageViewerEngine({ initialFiles }: ToolEngineProps) {
  const { image, loadFiles, clear } = useLoadedImage(initialFiles);
  const [zoom, setZoom] = useState(100);
  const [rotation, setRotation] = useState(0);
  const [checker, setChecker] = useState(true);

  useSyncToolStatus(image ? `${image.width}×${image.height} · ${zoom}%` : "Drop image to view", null, false);

  return (
    <ToolPage wide>
      <ToolActionBar>
        <div className="flex flex-wrap items-center gap-3">
          <div className="w-40"><Slider label={`Zoom (${zoom}%)`} value={zoom} min={25} max={300} onChange={setZoom} /></div>
          <Button size="sm" variant="secondary" onClick={() => setRotation((r) => (r + 90) % 360)}>
            <RotateCw className="h-3.5 w-3.5" /> Rotate
          </Button>
          <Checkbox checked={checker} onCheckedChange={setChecker} label="Checkerboard bg" />
        </div>
        <div className="flex items-center gap-1.5">
          <Button size="sm" variant="secondary" onClick={() => void createSamplePngFile().then((f) => loadFiles([f]))}>
            <Sparkles className="h-3.5 w-3.5" /> Sample
          </Button>
          {image ? <Button size="sm" variant="ghost" onClick={clear}>Clear</Button> : null}
        </div>
      </ToolActionBar>

      {!image ? (
        <Dropzone onFiles={loadFiles} accept="image/*" title="Drop any image to zoom, inspect & view privately" badges={["PNG", "JPG", "WebP", "SVG", "AVIF"]} />
      ) : (
        <div className="space-y-4">
          <InspectorMetricGrid
            metrics={[
              { label: "Dimensions", value: `${image.width} × ${image.height}` },
              { label: "Size", value: formatBytes(image.file.size) },
              { label: "Format", value: image.file.type || "image" },
            ]}
          />
          <div
            className="flex max-h-[540px] min-h-[340px] items-center justify-center overflow-auto rounded-[var(--r)] border border-[var(--edge)] p-6"
            style={checker ? { backgroundImage: "repeating-conic-gradient(#d8d4cb 0% 25%, #f4f0e8 0% 50%)", backgroundSize: "20px 20px" } : undefined}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={image.url}
              alt={image.file.name}
              style={{ transform: `scale(${zoom / 100}) rotate(${rotation}deg)` }}
              className="max-h-full max-w-full transition-transform"
            />
          </div>
        </div>
      )}
    </ToolPage>
  );
}
