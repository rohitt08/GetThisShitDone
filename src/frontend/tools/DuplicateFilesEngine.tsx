"use client";

import { useEffect, useState } from "react";
import { Dropzone, InspectorMetricGrid, InspectorSection, InspectorValidatorLayout } from "@frontend/workspace";
import { formatBytes } from "@backend/files/clipboard";
import type { ToolEngineProps } from "@backend/catalog/types";
import { computeAllHashesAsync } from "@backend/processors/dev-workers";

interface DupGroup {
  sha256: string;
  size: number;
  names: string[];
}

export default function DuplicateFilesEngine({ initialFiles }: ToolEngineProps) {
  const [totalScanned, setTotalScanned] = useState(0);
  const [groups, setGroups] = useState<DupGroup[]>([]);
  const [wastedBytes, setWastedBytes] = useState(0);
  const [busy, setBusy] = useState(false);

  const scanFiles = async (files: File[]) => {
    setBusy(true);
    try {
      const byHash = new Map<string, DupGroup>();
      for (const f of files) {
        const buf = new Uint8Array(await f.arrayBuffer());
        const h = await computeAllHashesAsync(buf);
        const sha = h.ok ? h.data.sha256 : `${f.size}-${f.name}`;
        const existing = byHash.get(sha);
        if (existing) existing.names.push(f.name);
        else byHash.set(sha, { sha256: sha, size: f.size, names: [f.name] });
      }
      const dups = Array.from(byHash.values()).filter((g) => g.names.length > 1);
      const wasted = dups.reduce((s, g) => s + g.size * (g.names.length - 1), 0);
      setTotalScanned(files.length);
      setGroups(dups);
      setWastedBytes(wasted);
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    if (initialFiles && initialFiles.length > 0) void scanFiles(initialFiles);
  }, [initialFiles]);

  return (
    <InspectorValidatorLayout
      inputSection={
        <Dropzone
          onFiles={scanFiles}
          multiple
          title={totalScanned > 0 ? `Scanned ${totalScanned} files` : "Drop files to detect exact byte duplicates"}
          subtitle="Hashes every file with SHA-256 locally to find identical copies regardless of filename."
          badges={["SHA-256", "100% Local"]}
        />
      }
      onClear={() => { setTotalScanned(0); setGroups([]); setWastedBytes(0); }}
      busy={busy}
      statusText={totalScanned > 0 ? `${groups.length} duplicate groups · ${formatBytes(wastedBytes)} reclaimable` : "Ready"}
    >
      {totalScanned > 0 ? (
        <>
          <InspectorMetricGrid
            metrics={[
              { label: "Scanned Files", value: totalScanned },
              { label: "Duplicate Groups", value: groups.length },
              { label: "Reclaimable Space", value: formatBytes(wastedBytes) },
            ]}
          />
          {groups.map((g) => (
            <InspectorSection key={g.sha256} title={`${g.names.length} identical copies (${formatBytes(g.size)})`} badge={g.sha256.slice(0, 12)} copyValue={g.names.join("\n")}>
              <ul className="list-disc pl-5 font-mono text-[12.5px] text-[var(--ink)]">
                {g.names.map((n, idx) => <li key={`${n}-${idx}`}>{n}</li>)}
              </ul>
            </InspectorSection>
          ))}
        </>
      ) : null}
    </InspectorValidatorLayout>
  );
}
