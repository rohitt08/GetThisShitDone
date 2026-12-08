"use client";

import { useMemo, useState } from "react";
import {
  CopyButton,
  Input,
  InspectorMetricGrid,
  InspectorSection,
  InspectorValidatorLayout,
} from "@/components/tool";
import type { ToolEngineProps } from "@/lib/registry/types";
import { analyzeColor } from "@/lib/tools/color";

export default function ColorToolsEngine({ initialText }: ToolEngineProps) {
  const [colorInput, setColorInput] = useState<string>(() => initialText ?? "#4D6FFF");

  const result = useMemo(() => analyzeColor(colorInput), [colorInput]);

  return (
    <InspectorValidatorLayout
      inputSection={
        <div className="flex flex-wrap items-center gap-3">
          <input
            aria-label="Color picker"
            type="color"
            value={result.ok ? result.data.hex : "#4D6FFF"}
            onChange={(e) => setColorInput(e.target.value)}
            className="h-10 w-14 cursor-pointer rounded-[var(--r-sm)] border border-[var(--edge)] bg-transparent p-0.5"
          />
          <div className="min-w-[200px] flex-1">
            <Input
              aria-label="Color value (HEX, RGB, or HSL)"
              monospace
              value={colorInput}
              onChange={(e) => setColorInput(e.target.value)}
              placeholder="#4D6FFF or rgb(77, 111, 255)"
            />
          </div>
        </div>
      }
      onSample={() => setColorInput("#FF6B5E")}
      copyValue={result.ok ? result.data.hex : ""}
      error={result.ok ? null : result.error}
      statusText={result.ok ? result.meta?.statusNote ?? null : "Invalid color"}
    >
      {result.ok ? (
        <>
          <div
            className="h-16 w-full rounded-[var(--r)] border border-[var(--edge)] shadow-[var(--sh-sm)]"
            style={{ backgroundColor: result.data.hex }}
          />
          <InspectorMetricGrid
            metrics={[
              { label: "HEX", value: result.data.hex, copyValue: result.data.hex },
              { label: "RGB", value: result.data.rgb, copyValue: result.data.rgb },
              { label: "HSL", value: result.data.hsl, copyValue: result.data.hsl },
              { label: "HSV", value: result.data.hsv, copyValue: result.data.hsv },
              { label: "CMYK", value: result.data.cmyk, copyValue: result.data.cmyk },
              { label: "Relative Luminance", value: String(result.data.luminance) },
            ]}
          />
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {(
              [
                ["Shades & Tints", result.data.harmonies.shades],
                ["Analogous", result.data.harmonies.analogous],
                ["Triadic", result.data.harmonies.triadic],
                ["Complementary", result.data.harmonies.complementary],
              ] as const
            ).map(([label, swatches]) => (
              <InspectorSection key={label} title={label} copyValue={swatches.join(", ")}>
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                  {swatches.map((hex) => (
                    <div key={hex} className="flex flex-col items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setColorInput(hex)}
                        aria-label={`Select color ${hex}`}
                        className="h-10 w-full rounded-[var(--r-sm)] border border-[var(--edge)]"
                        style={{ backgroundColor: hex }}
                      />
                      <span className="font-mono text-[10.5px] font-semibold">{hex}</span>
                      <CopyButton value={hex} />
                    </div>
                  ))}
                </div>
              </InspectorSection>
            ))}
          </div>
        </>
      ) : null}
    </InspectorValidatorLayout>
  );
}
