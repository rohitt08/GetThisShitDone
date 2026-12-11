"use client";

import JSZip from "jszip";
import { Download } from "lucide-react";
import { useEffect, useState } from "react";
import { Dropzone, SegmentedControl, Slider, ToolActionBar, ToolErrorBanner, ToolPage, useSyncToolStatus } from "@frontend/workspace";
import { WorkbenchPane } from "@frontend/workspace/WorkbenchPane";
import { Button } from "@frontend/components/Button";
import { formatBytes } from "@backend/files/clipboard";
import type { ToolEngineProps, ToolErrorDetail } from "@backend/catalog/types";

interface ZipEntryRow {
  path: string;
  dir: boolean;
  size: number;
  extractBlob: () => Promise<Blob>;
}

export default function ZipToolEngine({ preset, initialFiles }: ToolEngineProps) {
  const [tab, setTab] = useState<"extract" | "create">(() =>
    preset?.tab === "create" ? "create" : "extract"
  );
  const [entries, setEntries] = useState<ZipEntryRow[]>([]);
  const [packFiles, setPackFiles] = useState<File[]>([]);
  const [level, setLevel] = useState(6);
  const [error, setError] = useState<ToolErrorDetail | null>(null);
  const [busy, setBusy] = useState(false);

  const inspectZip = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    setBusy(true);
    try {
      const zip = await JSZip.loadAsync(await f.arrayBuffer());
      const rows: ZipEntryRow[] = [];
      zip.forEach((relativePath, entry) => {
        rows.push({
          path: relativePath,
          dir: entry.dir,
          size: 0,
          extractBlob: () => entry.async("blob"),
        });
      });
      setEntries(rows);
      setError(null);
    } catch (err) {
      setError({ title: "Invalid ZIP archive", reason: err instanceof Error ? err.message : "Could not read ZIP central directory.", action: "Drop a valid .zip archive." });
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    const f = initialFiles?.[0];
    if (!f) return;
    if (f.name.toLowerCase().endsWith(".zip")) {
      setTab("extract");
      void inspectZip([f]);
    } else {
      setTab("create");
      setPackFiles(initialFiles);
    }
  }, [initialFiles]);

  const handleCreateZip = async () => {
    if (packFiles.length === 0) return;
    setBusy(true);
    try {
      const zip = new JSZip();
      for (const f of packFiles) zip.file(f.name, await f.arrayBuffer());
      const blob = await zip.generateAsync({
        type: "blob",
        compression: level === 0 ? "STORE" : "DEFLATE",
        compressionOptions: { level },
      });
      const u = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = u;
      a.download = "getthisshitdone-archive.zip";
      a.click();
      setTimeout(() => URL.revokeObjectURL(u), 1000);
    } finally {
      setBusy(false);
    }
  };

  const handleDownloadEntry = async (entry: ZipEntryRow) => {
    const blob = await entry.extractBlob();
    const u = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = u;
    a.download = entry.path.split("/").pop() || "file";
    a.click();
    setTimeout(() => URL.revokeObjectURL(u), 1000);
  };

  useSyncToolStatus(tab === "extract" ? `${entries.length} ZIP entries` : `${packFiles.length} files queued`, error, busy);

  return (
    <ToolPage wide>
      <ToolActionBar>
        <SegmentedControl
          ariaLabel="ZIP mode"
          options={[{ value: "extract", label: "Browse / Extract ZIP" }, { value: "create", label: "Create ZIP" }]}
          value={tab}
          onChange={setTab}
        />
        {tab === "create" ? (
          <div className="flex items-center gap-3">
            <div className="w-40"><Slider label={`Deflate (${level})`} value={level} min={0} max={9} onChange={setLevel} /></div>
            <Button size="sm" variant="primary" disabled={packFiles.length === 0 || busy} onClick={() => void handleCreateZip()}>
              <Download className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              Create & Download ZIP
            </Button>
          </div>
        ) : null}
      </ToolActionBar>

      <ToolErrorBanner error={error} />

      {tab === "extract" ? (
        <>
          <Dropzone
            onFiles={inspectZip}
            accept=".zip,application/zip"
            title="Drop a .zip archive to browse and extract files"
            subtitle="Inspect archive folder contents and download any entry locally."
            badges={["ZIP", "Deflate", "Offline"]}
          />
          {entries.length > 0 ? (
            <WorkbenchPane title="Archive Contents" badge={`${entries.length} items`}>
              <div className="max-h-[420px] divide-y divide-[var(--line-soft)] overflow-y-auto font-mono text-[12.5px]">
                {entries.map((entry) => (
                  <div key={entry.path} className="flex items-center justify-between px-4 py-2">
                    <span className={entry.dir ? "font-bold text-[var(--ink-3)]" : "text-[var(--ink)]"}>{entry.path}</span>
                    {!entry.dir ? (
                      <Button size="sm" variant="secondary" onClick={() => void handleDownloadEntry(entry)}>
                        Extract
                      </Button>
                    ) : null}
                  </div>
                ))}
              </div>
            </WorkbenchPane>
          ) : null}
        </>
      ) : (
        <>
          <Dropzone
            onFiles={(list) => setPackFiles((prev) => [...prev, ...list])}
            multiple
            title={packFiles.length > 0 ? `${packFiles.length} files staged for compression` : "Drop files to compress into a ZIP archive"}
            subtitle="Bundles files natively with DEFLATE compression inside your browser."
            badges={["Any File", "ZIP Archive"]}
          />
          {packFiles.length > 0 ? (
            <WorkbenchPane title="Staged Files" badge={`${packFiles.length}`}>
              <div className="divide-y divide-[var(--line-soft)] font-mono text-[12.5px]">
                {packFiles.map((f, i) => (
                  <div key={`${f.name}-${i}`} className="flex justify-between px-4 py-2">
                    <span>{f.name}</span>
                    <span className="text-[var(--ink-3)]">{formatBytes(f.size)}</span>
                  </div>
                ))}
              </div>
            </WorkbenchPane>
          ) : null}
        </>
      )}
    </ToolPage>
  );
}
