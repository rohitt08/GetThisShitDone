"use client";

import JSZip from "jszip";
import { Download } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Checkbox, Dropzone, Input, Select, ToolActionBar, ToolPage, useSyncToolStatus } from "@frontend/workspace";
import { WorkbenchPane } from "@frontend/workspace/WorkbenchPane";
import { Button } from "@frontend/components/Button";
import type { ToolEngineProps } from "@backend/catalog/types";
import { previewRenamedFilename, type RenameRule } from "@backend/processors/file-tools";

export default function BatchRenameEngine({ initialFiles }: ToolEngineProps) {
  const [files, setFiles] = useState<File[]>(() => initialFiles ?? []);
  const [rule, setRule] = useState<RenameRule>({
    find: " ",
    replace: "-",
    prefix: "",
    suffix: "",
    caseMode: "lower",
    addIndex: true,
  });
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (initialFiles && initialFiles.length > 0) setFiles(initialFiles);
  }, [initialFiles]);

  const mapped = useMemo(
    () =>
      files.map((file, idx) => ({
        file,
        before: file.name,
        after: previewRenamedFilename(file.name, idx, rule),
      })),
    [files, rule]
  );

  useSyncToolStatus(`${files.length} files queued`, null, busy);

  const exportZip = async () => {
    if (mapped.length === 0) return;
    setBusy(true);
    try {
      const zip = new JSZip();
      for (const item of mapped) {
        zip.file(item.after, await item.file.arrayBuffer());
      }
      const blob = await zip.generateAsync({ type: "blob" });
      const u = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = u;
      a.download = "renamed-files.zip";
      a.click();
      setTimeout(() => URL.revokeObjectURL(u), 1000);
    } finally {
      setBusy(false);
    }
  };

  return (
    <ToolPage wide>
      <ToolActionBar>
        <div className="flex flex-wrap items-center gap-2">
          <Input aria-label="Find substring" value={rule.find} onChange={(e) => setRule({ ...rule, find: e.target.value })} placeholder="Find..." className="h-8 w-28 text-[12px]" />
          <Input aria-label="Replace substring" value={rule.replace} onChange={(e) => setRule({ ...rule, replace: e.target.value })} placeholder="Replace..." className="h-8 w-28 text-[12px]" />
          <Input aria-label="Filename prefix" value={rule.prefix} onChange={(e) => setRule({ ...rule, prefix: e.target.value })} placeholder="Prefix" className="h-8 w-24 text-[12px]" />
          <Input aria-label="Filename suffix" value={rule.suffix} onChange={(e) => setRule({ ...rule, suffix: e.target.value })} placeholder="Suffix" className="h-8 w-24 text-[12px]" />
          <Select aria-label="Case formatting" value={rule.caseMode} onChange={(e) => setRule({ ...rule, caseMode: e.target.value as RenameRule["caseMode"] })} className="h-8 w-28 text-[12px]">
            <option value="keep">Keep case</option>
            <option value="lower">lowercase</option>
            <option value="slug">kebab-slug</option>
          </Select>
          <Checkbox checked={rule.addIndex} onCheckedChange={(v) => setRule({ ...rule, addIndex: v })} label="Number (-001)" />
        </div>
        <Button size="sm" variant="primary" disabled={mapped.length === 0 || busy} onClick={() => void exportZip()}>
          <Download className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
          Download Renamed ZIP
        </Button>
      </ToolActionBar>

      <Dropzone
        onFiles={(list) => setFiles((prev) => [...prev, ...list])}
        multiple
        title="Drop files to bulk rename locally"
        subtitle="Preview Before → After filenames and export a clean ZIP archive without modifying originals."
        badges={["ZIP Export", "Safe Preview"]}
      />

      {mapped.length > 0 ? (
        <WorkbenchPane title="Rename Preview" badge={`${mapped.length} files`}>
          <div className="divide-y divide-[var(--line-soft)] font-mono text-[12.5px]">
            {mapped.map((m, i) => (
              <div key={`${m.before}-${i}`} className="flex flex-wrap items-center justify-between gap-2 px-4 py-2">
                <span className="text-[var(--ink-3)] line-through">{m.before}</span>
                <span className="font-bold text-[var(--ink)]">{m.after}</span>
              </div>
            ))}
          </div>
        </WorkbenchPane>
      ) : null}
    </ToolPage>
  );
}
