"use client";

import { useEffect, useState } from "react";
import { Dropzone, InspectorMetricGrid, InspectorValidatorLayout } from "@frontend/workspace";
import { formatBytes } from "@backend/files/clipboard";
import type { ToolEngineProps } from "@backend/catalog/types";
import { computeAllHashes } from "@backend/processors/hash";

interface ComparedResult {
  identical: boolean;
  sizeA: number;
  sizeB: number;
  shaA: string;
  shaB: string;
  firstDiffOffset: number | null;
}

export default function FileCompareEngine({ initialFiles }: ToolEngineProps) {
  const [fileA, setFileA] = useState<File | null>(() => initialFiles?.[0] ?? null);
  const [fileB, setFileB] = useState<File | null>(() => initialFiles?.[1] ?? null);
  const [res, setRes] = useState<ComparedResult | null>(null);

  useEffect(() => {
    if (!fileA || !fileB) {
      setRes(null);
      return;
    }
    let active = true;
    void Promise.all([fileA.arrayBuffer(), fileB.arrayBuffer()]).then(async ([bufA, bufB]) => {
      const a = new Uint8Array(bufA);
      const b = new Uint8Array(bufB);
      const [hA, hB] = await Promise.all([computeAllHashes(a), computeAllHashes(b)]);
      const minLen = Math.min(a.length, b.length);
      let firstDiffOffset: number | null = null;
      for (let i = 0; i < minLen; i++) {
        if (a[i] !== b[i]) {
          firstDiffOffset = i;
          break;
        }
      }
      if (firstDiffOffset === null && a.length !== b.length) firstDiffOffset = minLen;
      if (!active) return;
      setRes({
        identical: firstDiffOffset === null,
        sizeA: a.length,
        sizeB: b.length,
        shaA: hA.ok ? hA.data.sha256 : "",
        shaB: hB.ok ? hB.data.sha256 : "",
        firstDiffOffset,
      });
    });
    return () => {
      active = false;
    };
  }, [fileA, fileB]);

  return (
    <InspectorValidatorLayout
      inputSection={
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <Dropzone
            onFiles={(f) => setFileA(f[0] ?? null)}
            title={fileA ? `File A: ${fileA.name}` : "Drop File A"}
            subtitle={fileA ? formatBytes(fileA.size) : "Original baseline file"}
          />
          <Dropzone
            onFiles={(f) => setFileB(f[0] ?? null)}
            title={fileB ? `File B: ${fileB.name}` : "Drop File B"}
            subtitle={fileB ? formatBytes(fileB.size) : "Comparison file"}
          />
        </div>
      }
      onClear={() => { setFileA(null); setFileB(null); setRes(null); }}
      validation={
        res
          ? {
              valid: res.identical,
              label: res.identical ? "Byte-for-Byte Identical" : "Files Differ",
              detail: res.identical ? `SHA-256 match (${formatBytes(res.sizeA)})` : `First mismatch at byte 0x${(res.firstDiffOffset ?? 0).toString(16).toUpperCase()}`,
            }
          : undefined
      }
      statusText={res ? (res.identical ? "Identical SHA-256" : "Files differ") : "Select two files to compare"}
    >
      {res ? (
        <InspectorMetricGrid
          metrics={[
            { label: "Size A", value: formatBytes(res.sizeA) },
            { label: "Size B", value: formatBytes(res.sizeB) },
            { label: "Size Delta", value: `${res.sizeB - res.sizeA >= 0 ? "+" : ""}${res.sizeB - res.sizeA} B` },
            { label: "First Difference", value: res.firstDiffOffset === null ? "None" : `Offset ${res.firstDiffOffset} (0x${res.firstDiffOffset.toString(16)})` },
          ]}
        />
      ) : null}
    </InspectorValidatorLayout>
  );
}
