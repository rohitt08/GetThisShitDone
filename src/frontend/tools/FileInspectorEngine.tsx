"use client";

import { useEffect, useState } from "react";
import { Dropzone, InspectorMetricGrid, InspectorSection, InspectorValidatorLayout } from "@frontend/workspace";
import { formatBytes } from "@backend/files/clipboard";
import { detectFiles } from "@backend/files/detect";
import type { ToolEngineProps } from "@backend/catalog/types";
import { computeShannonEntropy } from "@backend/processors/file-tools";
import { computeAllHashes } from "@backend/processors/hash";

interface FileInspection {
  name: string;
  size: number;
  declaredMime: string;
  detectedKind: string;
  detectedFormat: string;
  sha256: string;
  md5: string;
  entropy: number;
  magicHex: string;
  lastModified: string;
  textSample: string | null;
}

export default function FileInspectorEngine({ initialFiles }: ToolEngineProps) {
  const [info, setInfo] = useState<FileInspection | null>(null);

  const inspectFile = async (files: File[]) => {
    const file = files[0];
    if (!file) return;
    const [detected, buf] = await Promise.all([detectFiles([file]), file.arrayBuffer()]);
    const bytes = new Uint8Array(buf);
    const digests = await computeAllHashes(bytes);
    const entropy = computeShannonEntropy(bytes);
    const magicHex = Array.from(bytes.slice(0, 8), (b) => b.toString(16).toUpperCase().padStart(2, "0")).join(" ");

    let textSample: string | null = null;
    if (entropy < 6.4 && bytes.length > 0) {
      textSample = new TextDecoder("utf-8", { fatal: false }).decode(bytes.subarray(0, 1200));
    }

    setInfo({
      name: file.name,
      size: file.size,
      declaredMime: file.type || "unknown",
      detectedKind: detected[0]?.kind ?? "unknown",
      detectedFormat: detected[0]?.format ?? "unknown",
      sha256: digests.ok ? digests.data.sha256 : "",
      md5: digests.ok ? digests.data.md5 : "",
      entropy,
      magicHex,
      lastModified: new Date(file.lastModified).toISOString(),
      textSample,
    });
  };

  useEffect(() => {
    if (initialFiles?.[0]) void inspectFile([initialFiles[0]]);
  }, [initialFiles]);

  return (
    <InspectorValidatorLayout
      inputSection={
        <Dropzone
          onFiles={inspectFile}
          title={info ? `${info.name} (${formatBytes(info.size)})` : "Drop any file to inspect magic bytes, MIME, hash & entropy"}
          subtitle="Runs 100% locally in your browser without uploading anything."
          badges={["Magic Bytes", "SHA-256", "Entropy", "MIME"]}
        />
      }
      onSample={() => {
        const sample = new File(
          [JSON.stringify({ service: "getthisshitdone", inspection: "magic-byte" }, null, 2)],
          "getthisshitdone-sample.json",
          { type: "application/json" }
        );
        void inspectFile([sample]);
      }}
      onClear={() => setInfo(null)}
      copyValue={info ? JSON.stringify(info, null, 2) : ""}
      statusText={info ? `${info.detectedFormat} · ${formatBytes(info.size)}` : "Drop any file"}
    >
      {info ? (
        <>
          <InspectorMetricGrid
            metrics={[
              { label: "Detected Type", value: `${info.detectedKind} / ${info.detectedFormat}`, monospace: false },
              { label: "Declared MIME", value: info.declaredMime },
              { label: "Exact Size", value: `${formatBytes(info.size)} (${info.size.toLocaleString()} B)` },
              { label: "Shannon Entropy", value: `${info.entropy} / 8.0 bits` },
              { label: "Magic Bytes (8B)", value: info.magicHex || "empty", copyValue: info.magicHex },
              { label: "Last Modified", value: info.lastModified },
              { label: "MD5", value: info.md5, copyValue: info.md5 },
              { label: "SHA-256", value: info.sha256, copyValue: info.sha256 },
            ]}
          />
          {info.textSample ? (
            <InspectorSection title="UTF-8 Head Preview" copyValue={info.textSample}>
              <pre className="max-h-56 overflow-auto font-mono text-[12px] text-[var(--ink)]">{info.textSample}</pre>
            </InspectorSection>
          ) : null}
        </>
      ) : null}
    </InspectorValidatorLayout>
  );
}
