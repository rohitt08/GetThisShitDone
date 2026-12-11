"use client";

import { useEffect, useMemo, useState } from "react";
import { Dropzone, InspectorSection, InspectorValidatorLayout } from "@frontend/workspace";
import { formatBytes } from "@backend/files/clipboard";
import type { ToolEngineProps } from "@backend/catalog/types";
import { buildHexDump } from "@backend/processors/hex-viewer";

export default function HexViewerEngine({ initialFiles }: ToolEngineProps) {
  const [bytes, setBytes] = useState<Uint8Array | null>(null);
  const [fileName, setFileName] = useState<string>("");

  const loadFiles = async (files: File[]) => {
    const file = files[0];
    if (!file) return;
    setFileName(file.name);
    const buf = await file.arrayBuffer();
    setBytes(new Uint8Array(buf));
  };

  useEffect(() => {
    const f = initialFiles?.[0];
    if (f) void loadFiles([f]);
  }, [initialFiles]);

  const dump = useMemo(() => (bytes ? buildHexDump(bytes, 16384, 16) : null), [bytes]);

  return (
    <InspectorValidatorLayout
      inputSection={
        <Dropzone
          onFiles={loadFiles}
          title={fileName ? `${fileName} (${formatBytes(bytes?.length ?? 0)})` : "Drop any binary or file to inspect hex bytes"}
          subtitle="Displays offset, 16-byte hexadecimal columns, and decoded ASCII preview locally."
          badges={["Any File", "PNG", "PDF", "WASM", "BIN"]}
        />
      }
      onSample={() => {
        setFileName("sample.bin");
        setBytes(new TextEncoder().encode("GTSD\x00\x01\x02Local Binary Header — Nothing uploaded!\n"));
      }}
      onClear={() => {
        setBytes(null);
        setFileName("");
      }}
      metrics={
        bytes
          ? [
              { label: "File Name", value: fileName, monospace: false },
              { label: "Total Bytes", value: formatBytes(bytes.length) },
              { label: "Magic Signature (4B)", value: Array.from(bytes.slice(0, 4), (b) => b.toString(16).toUpperCase().padStart(2, "0")).join(" ") },
            ]
          : undefined
      }
      copyValue={dump ? dump.rows.map((r) => `${r.offset}  ${r.hexCols.join(" ")}  |${r.ascii}|`).join("\n") : ""}
      statusText={bytes ? `Showing ${Math.min(bytes.length, 16384)} of ${bytes.length} bytes` : "Ready"}
    >
      {dump ? (
        <InspectorSection title="Hex & ASCII Inspector" badge={dump.truncated ? "First 16 KB" : `${bytes?.length ?? 0} B`}>
          <div className="max-h-[420px] overflow-x-auto overflow-y-auto font-mono text-[12px] leading-relaxed">
            {dump.rows.map((row) => (
              <div key={row.offset} className="flex gap-4 whitespace-pre py-0.5 hover:bg-[var(--hover)]">
                <span className="text-[var(--ink-3)]">{row.offset}</span>
                <span className="text-[var(--ink)]">{row.hexCols.join(" ")}</span>
                <span className="border-l border-[var(--line-soft)] pl-3 text-[var(--ink-2)]">{row.ascii}</span>
              </div>
            ))}
          </div>
        </InspectorSection>
      ) : null}
    </InspectorValidatorLayout>
  );
}
