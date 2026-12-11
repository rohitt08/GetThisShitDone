"use client";

import { Download } from "lucide-react";
import { useMemo, useState } from "react";
import { CopyButton, Input, Select, ToolActionBar, ToolErrorBanner, ToolPage, useSyncToolStatus } from "@frontend/workspace";
import { WorkbenchPane } from "@frontend/workspace/WorkbenchPane";
import { Button } from "@frontend/components/Button";
import type { ToolEngineProps } from "@backend/catalog/types";
import { encodeBarcodeBits } from "@backend/processors/barcode";

export default function BarcodeGeneratorEngine({ preset }: ToolEngineProps) {
  const initFormat =
    preset?.format === "ean13" || preset?.format === "upca" ? preset.format : "code128";
  const [format, setFormat] = useState<"code128" | "ean13" | "upca">(initFormat);
  const [value, setValue] = useState(() =>
    initFormat === "ean13" ? "590123412345" : initFormat === "upca" ? "03600029145" : "GTSD-2026"
  );

  const res = useMemo(() => encodeBarcodeBits(value, format), [format, value]);
  useSyncToolStatus(res.ok ? `${format.toUpperCase()} · ${res.data.normalized}` : "Invalid barcode", res.ok ? null : res.error, false);

  const svgMarkup = useMemo(() => {
    if (!res.ok) return "";
    const bits = res.data.bits;
    const barW = 2;
    const padX = 20;
    const totalW = bits.length * barW + padX * 2;
    const h = 110;
    let rects = "";
    for (let i = 0; i < bits.length; i++) {
      if (bits[i] === "1") {
        rects += `<rect x="${padX + i * barW}" y="12" width="${barW}" height="74" fill="#111111" />`;
      }
    }
    const safeLabel = res.data.normalized.replace(/[<>&"]/g, "");
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${totalW}" height="${h}" viewBox="0 0 ${totalW} ${h}"><rect width="${totalW}" height="${h}" fill="#ffffff"/>${rects}<text x="50%" y="102" text-anchor="middle" font-family="monospace" font-size="13" font-weight="700" fill="#111111">${safeLabel}</text></svg>`;
  }, [res]);

  const downloadSvg = () => {
    if (!svgMarkup) return;
    const u = URL.createObjectURL(new Blob([svgMarkup], { type: "image/svg+xml" }));
    const a = document.createElement("a");
    a.href = u;
    a.download = `barcode-${format}.svg`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(u), 1000);
  };

  return (
    <ToolPage wide>
      <ToolActionBar>
        <div className="flex flex-wrap items-center gap-2">
          <Select
            aria-label="Barcode symbology"
            value={format}
            onChange={(e) => {
              const f = e.target.value as "code128" | "ean13" | "upca";
              setFormat(f);
              setValue(f === "ean13" ? "590123412345" : f === "upca" ? "03600029145" : "GTSD-2026");
            }}
            className="h-8 w-44 text-[12px]"
          >
            <option value="code128">Code 128B (Text & Num)</option>
            <option value="ean13">EAN-13 (12–13 digits)</option>
            <option value="upca">UPC-A (11–12 digits)</option>
          </Select>
          <Input aria-label="Barcode data" monospace value={value} onChange={(e) => setValue(e.target.value)} className="h-8 w-52 text-[12.5px]" />
        </div>
        <div className="flex items-center gap-1.5">
          {svgMarkup ? <CopyButton value={svgMarkup} label="Copy SVG" /> : null}
          <Button size="sm" variant="primary" disabled={!svgMarkup} onClick={downloadSvg}>
            <Download className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            Download SVG
          </Button>
        </div>
      </ToolActionBar>

      <ToolErrorBanner error={res.ok ? null : res.error} />

      {res.ok ? (
        <WorkbenchPane title={`${format.toUpperCase()} Vector Barcode`} badge={res.data.normalized}>
          <div className="flex min-h-[200px] items-center justify-center bg-white p-6">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`data:image/svg+xml;utf8,${encodeURIComponent(svgMarkup)}`} alt={`Barcode ${res.data.normalized}`} className="max-w-full" />
          </div>
        </WorkbenchPane>
      ) : null}
    </ToolPage>
  );
}
