"use client";

import { useEffect, useState } from "react";
import { CopyButton, Dropzone, InspectorSection, InspectorValidatorLayout } from "@frontend/workspace";
import { createSamplePngFile, useLoadedImage } from "@frontend/hooks/useLoadedImage";
import type { ToolEngineProps } from "@backend/catalog/types";
import { extractDominantColors } from "@backend/processors/image-canvas";

export default function ColorExtractorEngine({ preset, initialFiles }: ToolEngineProps) {
  const { image, loadFiles, clear } = useLoadedImage(initialFiles);
  const count = typeof preset?.count === "number" ? preset.count : 8;
  const [palette, setPalette] = useState<string[]>([]);

  useEffect(() => {
    if (!image) { setPalette([]); return; }
    const canvas = document.createElement("canvas");
    const maxDim = 220;
    const scale = Math.min(1, maxDim / Math.max(image.width, image.height));
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));
    const ctx = canvas.getContext("2d")!;
    ctx.drawImage(image.element, 0, 0, canvas.width, canvas.height);
    setPalette(extractDominantColors(ctx.getImageData(0, 0, canvas.width, canvas.height), count));
  }, [count, image]);

  return (
    <InspectorValidatorLayout
      inputSection={
        <Dropzone onFiles={loadFiles} accept="image/*" title="Drop an image to extract its dominant color palette" badges={["HEX", "CSS Vars", "Offline"]} />
      }
      onSample={() => void createSamplePngFile().then((f) => loadFiles([f]))}
      onClear={clear}
      copyValue={palette.join(", ")}
      statusText={palette.length > 0 ? `Extracted ${palette.length} dominant colors` : "Drop image"}
    >
      {image && palette.length > 0 ? (
        <InspectorSection title="Extracted Color Palette" badge={`${palette.length} swatches`} copyValue={palette.map((c, i) => `--swatch-${i + 1}: ${c};`).join("\n")}>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {palette.map((hex) => (
              <div key={hex} className="card-flat flex flex-col gap-2 p-2.5">
                <div className="h-14 w-full rounded-[4px] border border-[var(--edge)]" style={{ backgroundColor: hex }} />
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[12px] font-bold">{hex}</span>
                  <CopyButton value={hex} />
                </div>
              </div>
            ))}
          </div>
        </InspectorSection>
      ) : null}
    </InspectorValidatorLayout>
  );
}
