"use client";

import { ChevronDown, ChevronRight, Copy, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@frontend/components/Button";
import { toast } from "@frontend/components/Toaster";
import { WorkbenchPane } from "@frontend/workspace";
import { copyText } from "@backend/files/clipboard";

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return v !== null && typeof v === "object" && !Array.isArray(v);
}

function matchesSearch(keyLabel: string, value: unknown, q: string): boolean {
  if (!q) return true;
  if (keyLabel.toLowerCase().includes(q)) return true;
  if (value === null) return "null".includes(q);
  if (typeof value !== "object") return String(value).toLowerCase().includes(q);
  if (Array.isArray(value)) {
    return value.some((item, idx) => matchesSearch(`[${idx}]`, item, q));
  }
  return Object.entries(value as Record<string, unknown>).some(([k, v]) =>
    matchesSearch(k, v, q)
  );
}

interface TreeNodeProps {
  nodeKey: string;
  path: string;
  value: unknown;
  depth: number;
  expandSignal: { mode: "expand" | "collapse" | "default"; version: number };
  search: string;
}

const TREE_PAGE_SIZE = 100;

function TreeNode({ nodeKey, path, value, depth, expandSignal, search }: TreeNodeProps) {
  const isContainer = value !== null && typeof value === "object";
  const [localOpen, setLocalOpen] = useState(
    expandSignal.mode === "expand" ? true : expandSignal.mode === "collapse" ? false : depth < 2
  );
  const [visibleLimit, setVisibleLimit] = useState(TREE_PAGE_SIZE);

  const normalizedSearch = search.trim().toLowerCase();
  if (normalizedSearch && !matchesSearch(nodeKey, value, normalizedSearch)) {
    return null;
  }

  const isOpen = normalizedSearch ? true : localOpen;
  const entries: Array<[string, unknown, string]> = Array.isArray(value)
    ? value.map((item, idx) => [`[${idx}]`, item, `${path}[${idx}]`])
    : isPlainObject(value)
      ? Object.entries(value).map(([k, v]) => [k, v, /^[A-Za-z_$][A-Za-z0-9_$]*$/.test(k) ? `${path}.${k}` : `${path}[${JSON.stringify(k)}]`])
      : [];
  const visibleEntries = normalizedSearch ? entries : entries.slice(0, visibleLimit);
  const remainingCount = entries.length - visibleEntries.length;

  const handleCopyPath = async () => {
    const ok = await copyText(path);
    if (ok) toast(`Copied ${path}`, { tone: "success" });
  };

  const handleCopyValue = async () => {
    const serialized = typeof value === "string" ? value : JSON.stringify(value, null, 2);
    const ok = await copyText(serialized);
    if (ok) toast("Copied node value", { tone: "success" });
  };

  const renderScalar = (val: unknown) => {
    if (val === null) return <span className="text-[var(--syn-keyword)]">null</span>;
    if (typeof val === "boolean") return <span className="text-[var(--syn-keyword)]">{String(val)}</span>;
    if (typeof val === "number") return <span className="text-[var(--syn-number)]">{String(val)}</span>;
    if (typeof val === "string") return <span className="break-all text-[var(--syn-string)]">{JSON.stringify(val)}</span>;
    return <span>{String(val)}</span>;
  };

  return (
    <div className="font-mono text-[12.5px] leading-relaxed">
      <div className="group flex items-center gap-1.5 rounded-[4px] px-1.5 py-0.5 hover:bg-[var(--hover)]">
        {isContainer ? (
          <button
            type="button"
            aria-expanded={isOpen}
            aria-label={`${isOpen ? "Collapse" : "Expand"} ${nodeKey}`}
            onClick={() => setLocalOpen((prev) => !prev)}
            className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-[3px] text-[var(--ink-3)] hover:bg-[var(--surface-2)] hover:text-[var(--ink)]"
          >
            {isOpen ? (
              <ChevronDown className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            ) : (
              <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            )}
          </button>
        ) : (
          <span className="inline-block w-5 shrink-0" aria-hidden="true" />
        )}

        <span className="font-semibold text-[var(--syn-key)]">{nodeKey}</span>
        <span className="text-[var(--ink-3)]">:</span>

        {isContainer ? (
          <span className="rounded-[3px] border border-[var(--edge)] bg-[var(--surface-2)] px-1.5 py-0 text-[11px] font-semibold text-[var(--ink-2)]">
            {Array.isArray(value) ? `[${value.length}]` : `{${Object.keys(value).length}}`}
          </span>
        ) : (
          renderScalar(value)
        )}

        <div className="ml-auto flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
          <button
            type="button"
            onClick={() => void handleCopyPath()}
            className="rounded-[3px] border border-[var(--edge)] bg-[var(--surface)] px-1.5 py-0.5 text-[10.5px] font-semibold text-[var(--ink-2)] hover:text-[var(--ink)]"
          >
            Path
          </button>
          <button
            type="button"
            aria-label={`Copy value for ${nodeKey}`}
            onClick={() => void handleCopyValue()}
            className="inline-flex h-5 w-5 items-center justify-center rounded-[3px] border border-[var(--edge)] bg-[var(--surface)] text-[var(--ink-2)] hover:text-[var(--ink)]"
          >
            <Copy className="h-3 w-3" strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>
      </div>

      {isContainer && isOpen ? (
        <div className="ml-4 border-l border-[var(--line-mid)] pl-2.5">
          {entries.length === 0 ? (
            <span className="px-2 text-[11.5px] text-[var(--ink-4)]">
              {Array.isArray(value) ? "Empty array" : "Empty object"}
            </span>
          ) : (
            <>
              {visibleEntries.map(([k, childVal, childPath]) => (
                <TreeNode
                  key={childPath}
                  nodeKey={k}
                  path={childPath}
                  value={childVal}
                  depth={depth + 1}
                  expandSignal={expandSignal}
                  search={search}
                />
              ))}
              {remainingCount > 0 ? (
                <button
                  type="button"
                  onClick={() => setVisibleLimit((n) => n + TREE_PAGE_SIZE)}
                  className="my-1 rounded-[4px] border border-[var(--edge)] bg-[var(--surface-2)] px-2 py-0.5 text-[11px] font-semibold text-[var(--ink-2)] hover:text-[var(--ink)]"
                >
                  Show {Math.min(remainingCount, TREE_PAGE_SIZE)} more ({remainingCount} remaining)
                </button>
              ) : null}
            </>
          )}
        </div>
      ) : null}
    </div>
  );
}

export function TreePane({ data, hasError }: { data: unknown; hasError: boolean }) {
  const [search, setSearch] = useState("");
  const [expandSignal, setExpandSignal] = useState<{
    mode: "expand" | "collapse" | "default";
    version: number;
  }>({ mode: "default", version: 0 });

  const serialized = useMemo(
    () => (data !== undefined ? JSON.stringify(data, null, 2) : ""),
    [data]
  );

  return (
    <WorkbenchPane
      title="JSON Tree Explorer"
      copyValue={serialized}
      actions={
        <div className="flex flex-wrap items-center gap-1.5">
          <div className="field flex h-7 items-center gap-1.5 px-2">
            <Search className="h-3.5 w-3.5 text-[var(--ink-3)]" strokeWidth={1.75} aria-hidden="true" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter keys or values…"
              aria-label="Filter JSON tree"
              className="w-36 bg-transparent text-[12px] text-[var(--ink)] outline-none placeholder:text-[var(--ink-4)]"
            />
          </div>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setExpandSignal((s) => ({ mode: "expand", version: s.version + 1 }))}
          >
            Expand all
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setExpandSignal((s) => ({ mode: "collapse", version: s.version + 1 }))}
          >
            Collapse all
          </Button>
        </div>
      }
    >
      <div className="min-h-[340px] flex-1 overflow-auto p-3.5">
        {hasError || data === undefined ? (
          <p className="text-[13px] text-[var(--ink-3)]">
            Provide valid JSON on the left to inspect its interactive tree.
          </p>
        ) : (
          <TreeNode
            key={`root-${expandSignal.version}`}
            nodeKey="$"
            path="$"
            value={data}
            depth={0}
            expandSignal={expandSignal}
            search={search}
          />
        )}
      </div>
    </WorkbenchPane>
  );
}
