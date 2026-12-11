"use client";

import { useEffect, useMemo, useState } from "react";
import { Dropzone, InspectorMetricGrid, InspectorSection, InspectorValidatorLayout } from "@frontend/workspace";
import { formatBytes } from "@backend/files/clipboard";
import type { ToolEngineProps } from "@backend/catalog/types";

export default function FileSizeAnalyzerEngine({ initialFiles }: ToolEngineProps) {
  const [files, setFiles] = useState<File[]>([]);

  useEffect(() => {
    if (initialFiles && initialFiles.length > 0) setFiles(initialFiles);
  }, [initialFiles]);

  const totalBytes = useMemo(() => files.reduce((s, f) => s + f.size, 0), [files]);

  const byExt = useMemo(() => {
    const map = new Map<string, { ext: string; count: number; bytes: number }>();
    for (const f of files) {
      const dot = f.name.lastIndexOf(".");
      const ext = dot >= 0 ? f.name.slice(dot + 1).toUpperCase() : "NOEXT";
      const cur = map.get(ext) ?? { ext, count: 0, bytes: 0 };
      cur.count += 1;
      cur.bytes += f.size;
      map.set(ext, cur);
    }
    return Array.from(map.values()).sort((a, b) => b.bytes - a.bytes);
  }, [files]);

  const sortedFiles = useMemo(() => [...files].sort((a, b) => b.size - a.size), [files]);

  return (
    <InspectorValidatorLayout
      inputSection={
        <Dropzone
          onFiles={(list) => setFiles((prev) => [...prev, ...list])}
          multiple
          title={files.length > 0 ? `${files.length} files (${formatBytes(totalBytes)})` : "Drop multiple files to analyze storage breakdown"}
          subtitle="Sorts files by size and aggregates footprint by file type completely offline."
          badges={["Multi-file", "Breakdown", "Instant"]}
        />
      }
      onClear={() => setFiles([])}
      copyValue={sortedFiles.map((f) => `${f.name}\t${f.size}`).join("\n")}
      statusText={files.length > 0 ? `${files.length} files · ${formatBytes(totalBytes)} total` : "Ready"}
    >
      {files.length > 0 ? (
        <>
          <InspectorMetricGrid
            metrics={[
              { label: "Total Files", value: files.length },
              { label: "Total Size", value: formatBytes(totalBytes) },
              { label: "Unique Types", value: byExt.length },
              { label: "Largest File", value: sortedFiles[0] ? `${sortedFiles[0].name} (${formatBytes(sortedFiles[0].size)})` : "—", monospace: false },
            ]}
          />
          <InspectorSection title="Storage Breakdown by Extension">
            <div className="space-y-2">
              {byExt.map((item) => {
                const pct = totalBytes > 0 ? Math.round((item.bytes / totalBytes) * 100) : 0;
                return (
                  <div key={item.ext} className="space-y-1 text-[12.5px]">
                    <div className="flex justify-between font-semibold">
                      <span>.{item.ext} ({item.count})</span>
                      <span className="font-mono">{formatBytes(item.bytes)} ({pct}%)</span>
                    </div>
                    <div className="h-2 rounded-full bg-[var(--surface-2)]">
                      <div className="h-2 rounded-full bg-[var(--accent)]" style={{ width: `${Math.max(2, pct)}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </InspectorSection>
        </>
      ) : null}
    </InspectorValidatorLayout>
  );
}
