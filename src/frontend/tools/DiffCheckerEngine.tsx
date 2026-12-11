"use client";

import { ArrowLeftRight, Sparkles, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import {
  CopyButton,
  DownloadButton,
  Textarea,
  ToolActionBar,
  ToolErrorBanner,
  ToolPage,
  useSyncToolStatus,
} from "@frontend/workspace";
import { WorkbenchPane } from "@frontend/workspace/WorkbenchPane";
import { Button } from "@frontend/components/Button";
import { Checkbox, SegmentedControl, type SegmentOption } from "@frontend/components/Toggle";
import type { ToolEngineProps, ToolErrorDetail } from "@backend/catalog/types";
import { computeDiffAsync } from "@backend/processors/dev-workers";
import type { DiffMode, DiffResult } from "@backend/processors/diff";

const MODE_OPTIONS: readonly SegmentOption<DiffMode>[] = [
  { value: "text", label: "Text" },
  { value: "json", label: "JSON AST" },
  { value: "markdown", label: "Markdown" },
];

const SAMPLES: Record<DiffMode, { left: string; right: string }> = {
  text: {
    left: `service: getthisshitdone\nversion: 1\nfeatures:\n  - json-studio\n  - regex-tester\nuploads: none`,
    right: `service: getthisshitdone\nversion: 2\nfeatures:\n  - json-studio\n  - regex-tester\n  - diff-checker\nuploads: zero`,
  },
  json: {
    left: JSON.stringify({ name: "getthisshitdone", version: 1, meta: { local: true, count: 134 } }, null, 2),
    right: JSON.stringify({ meta: { count: 548, local: true, offline: true }, name: "getthisshitdone", version: 2 }, null, 2),
  },
  markdown: {
    left: `# GetThisShitDone Notes\n\n- Works locally\n- Fast zero-upload tools`,
    right: `# GetThisShitDone Documentation\n\n- Works locally in browser\n- Fast zero-upload tools\n- Offline PWA ready`,
  },
};

export default function DiffCheckerEngine({ preset, initialText }: ToolEngineProps) {
  const [mode, setMode] = useState<DiffMode>(() =>
    preset?.mode === "json" ? "json" : preset?.mode === "markdown" ? "markdown" : "text"
  );
  const [ignoreWhitespace, setIgnoreWhitespace] = useState(false);
  const [ignoreCase, setIgnoreCase] = useState(false);
  const [left, setLeft] = useState<string>(() => initialText ?? "");
  const [right, setRight] = useState<string>("");
  const [diffResult, setDiffResult] = useState<DiffResult | null>(null);
  const [error, setError] = useState<ToolErrorDetail | null>(null);
  const [statusNote, setStatusNote] = useState<string | null>("Ready");

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;

    const run = async () => {
      if (!left && !right) {
        if (!cancelled) {
          setDiffResult(null);
          setError(null);
          setStatusNote("Ready");
        }
        return;
      }
      const res = await computeDiffAsync(
        left,
        right,
        { mode, ignoreWhitespace, ignoreCase },
        controller.signal
      );
      if (cancelled) return;
      if (res.ok) {
        setDiffResult(res.data);
        setError(null);
        setStatusNote(res.meta?.statusNote ?? null);
      } else {
        setDiffResult(null);
        setError(res.error);
        setStatusNote(null);
      }
    };

    void run();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [ignoreCase, ignoreWhitespace, left, mode, right]);

  useSyncToolStatus(statusNote, error, false);

  return (
    <ToolPage wide>
      <ToolActionBar>
        <div className="flex flex-wrap items-center gap-2">
          <SegmentedControl ariaLabel="Diff mode" options={MODE_OPTIONS} value={mode} onChange={setMode} />
          <Checkbox checked={ignoreWhitespace} onCheckedChange={setIgnoreWhitespace} label="Ignore spaces" />
          <Checkbox checked={ignoreCase} onCheckedChange={setIgnoreCase} label="Ignore case" />
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <Button
            size="sm"
            variant="secondary"
            onClick={() => {
              setLeft(SAMPLES[mode].left);
              setRight(SAMPLES[mode].right);
            }}
          >
            <Sparkles className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            Sample
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => {
              setLeft(right);
              setRight(left);
            }}
            disabled={!left && !right}
          >
            <ArrowLeftRight className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            Swap
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => {
              setLeft("");
              setRight("");
            }}
            disabled={!left && !right}
          >
            <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            Clear
          </Button>
          <CopyButton value={diffResult?.unifiedPatch ?? ""} disabled={!diffResult} label="Copy patch" />
          <DownloadButton
            value={diffResult?.unifiedPatch ?? ""}
            disabled={!diffResult}
            filename="changes.diff"
            mimeType="text/plain"
          />
        </div>
      </ToolActionBar>

      <ToolErrorBanner error={error} />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <WorkbenchPane title="Original" copyValue={left}>
          <Textarea
            aria-label="Original input"
            monospace
            value={left}
            onChange={(e) => setLeft(e.target.value)}
            placeholder="Paste original text or JSON..."
            className="min-h-[210px] rounded-none border-0 shadow-none"
          />
        </WorkbenchPane>
        <WorkbenchPane title="Modified" copyValue={right}>
          <Textarea
            aria-label="Modified input"
            monospace
            value={right}
            onChange={(e) => setRight(e.target.value)}
            placeholder="Paste modified text or JSON..."
            className="min-h-[210px] rounded-none border-0 shadow-none"
          />
        </WorkbenchPane>
      </div>

      {diffResult ? (
        <WorkbenchPane
          title="Diff Output"
          badge={`+${diffResult.addedCount} / -${diffResult.removedCount}`}
          copyValue={diffResult.unifiedPatch}
        >
          {diffResult.jsonChanges && diffResult.jsonChanges.length > 0 ? (
            <div className="border-b border-[var(--edge)] bg-[var(--surface-2)] p-3 font-mono text-[12px]">
              <p className="mb-1.5 font-sans text-[11.5px] font-bold uppercase tracking-wider text-[var(--ink-3)]">
                Structural JSON Key Changes ({diffResult.jsonChanges.length})
              </p>
              {diffResult.jsonChanges.map((change, idx) => (
                <div key={`${idx}-${change.slice(0, 12)}`} className="py-0.5 text-[var(--ink)]">
                  {change}
                </div>
              ))}
            </div>
          ) : null}

          <div className="max-h-[380px] overflow-x-auto overflow-y-auto font-mono text-[12.5px]">
            {diffResult.lines.map((line, idx) => (
              <div
                key={`${idx}-${line.kind}`}
                className={`flex gap-3 px-3 py-0.5 whitespace-pre ${
                  line.kind === "added"
                    ? "bg-[var(--success-soft)] text-[var(--success)]"
                    : line.kind === "removed"
                      ? "bg-[var(--danger-soft)] text-[var(--danger)]"
                      : "text-[var(--ink-2)]"
                }`}
              >
                <span className="w-8 shrink-0 select-none text-right opacity-60">
                  {line.leftLine ?? ""}
                </span>
                <span className="w-8 shrink-0 select-none text-right opacity-60">
                  {line.rightLine ?? ""}
                </span>
                <span className="w-3 shrink-0 select-none font-bold">
                  {line.kind === "added" ? "+" : line.kind === "removed" ? "-" : " "}
                </span>
                <span className="flex-1">{line.text}</span>
              </div>
            ))}
          </div>
        </WorkbenchPane>
      ) : null}
    </ToolPage>
  );
}
