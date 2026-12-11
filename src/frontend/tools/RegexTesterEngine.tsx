"use client";

import { Sparkles, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import {
  CopyButton,
  Input,
  Switch,
  Textarea,
  ToolActionBar,
  ToolErrorBanner,
  ToolPage,
  useSyncToolStatus,
} from "@frontend/workspace";
import { WorkbenchPane } from "@frontend/workspace/WorkbenchPane";
import { Button } from "@frontend/components/Button";
import type { ToolEngineProps, ToolErrorDetail } from "@backend/catalog/types";
import { runRegexAsync } from "@backend/processors/dev-workers";
import { REGEX_PATTERNS, type RegexRunResult } from "@backend/processors/regex";

const FLAGS = ["g", "i", "m", "s", "u"] as const;

const DEFAULT_PATTERN = REGEX_PATTERNS[0]!.pattern;
const DEFAULT_SAMPLE = REGEX_PATTERNS[0]!.sampleText;

export default function RegexTesterEngine({ preset, initialText }: ToolEngineProps) {
  const [pattern, setPattern] = useState<string>(DEFAULT_PATTERN);
  const [flags, setFlags] = useState<string>("g");
  const [text, setText] = useState<string>(() => initialText ?? "");
  const [replaceMode, setReplaceMode] = useState(false);
  const [replacement, setReplacement] = useState("$1 [at] $2");
  const [showLibrary, setShowLibrary] = useState(() => Boolean(preset?.library));

  const [runData, setRunData] = useState<RegexRunResult | null>(null);
  const [error, setError] = useState<ToolErrorDetail | null>(null);
  const [statusNote, setStatusNote] = useState<string | null>("Ready");

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;

    const run = async () => {
      if (!text && !pattern) {
        if (!cancelled) {
          setRunData(null);
          setError(null);
          setStatusNote("Ready");
        }
        return;
      }
      try {
        const res = await runRegexAsync(
          pattern,
          flags,
          text,
          replaceMode ? replacement : undefined,
          controller.signal
        );
        if (cancelled) return;
        if (res.ok) {
          setRunData(res.data);
          setError(null);
          setStatusNote(res.meta?.statusNote ?? null);
        } else {
          setRunData(null);
          setError(res.error);
          setStatusNote(null);
        }
      } catch (err) {
        if (!cancelled) {
          setError({
            title: "Regex execution stopped",
            reason: err instanceof Error ? err.message : "Regex timed out or aborted.",
            action: "Simplify nested quantifiers.",
          });
        }
      }
    };

    void run();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [flags, pattern, replaceMode, replacement, text]);

  useSyncToolStatus(statusNote, error, false);

  const toggleFlag = (f: string) => {
    setFlags((prev) => (prev.includes(f) ? prev.replace(f, "") : `${prev}${f}`));
  };

  const highlightedSegments = useMemo(() => {
    if (!text || !runData || runData.matches.length === 0) return null;
    const nodes: Array<{ key: string; text: string; matched: boolean; idx?: number }> = [];
    let cursor = 0;
    for (const m of runData.matches) {
      if (m.start > cursor) {
        nodes.push({ key: `t-${cursor}`, text: text.slice(cursor, m.start), matched: false });
      }
      if (m.end > m.start) {
        nodes.push({
          key: `m-${m.matchNumber}`,
          text: text.slice(m.start, m.end),
          matched: true,
          idx: m.matchNumber,
        });
      }
      cursor = Math.max(cursor, m.end);
    }
    if (cursor < text.length) {
      nodes.push({ key: `t-${cursor}`, text: text.slice(cursor), matched: false });
    }
    return nodes;
  }, [runData, text]);

  return (
    <ToolPage wide>
      <div className="flex flex-col gap-3 rounded-[var(--r)] border border-[var(--edge)] bg-[var(--surface)] p-3.5">
        <div className="flex flex-wrap items-center gap-2">
          <div className="min-w-[220px] flex-1">
            <Input
              aria-label="Regular expression pattern"
              monospace
              leftAdornment={<span className="font-mono text-[13px] text-[var(--ink-3)]">/</span>}
              rightAdornment={<span className="font-mono text-[13px] text-[var(--ink-3)]">/{flags}</span>}
              value={pattern}
              onChange={(e) => setPattern(e.target.value)}
              placeholder="Enter regex pattern..."
            />
          </div>
          <div className="flex items-center gap-1" role="group" aria-label="Regex flags">
            {FLAGS.map((f) => {
              const active = flags.includes(f);
              return (
                <button
                  key={f}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleFlag(f)}
                  className={`h-9 w-8 rounded-[var(--r)] border font-mono text-[12.5px] font-semibold transition-colors ${
                    active
                      ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]"
                      : "border-[var(--edge-strong)] bg-[var(--surface-2)] text-[var(--ink-2)] hover:text-[var(--ink)]"
                  }`}
                >
                  {f}
                </button>
              );
            })}
          </div>
          <CopyButton value={`/${pattern}/${flags}`} label="Copy pattern" />
        </div>

        <ToolActionBar>
          <div className="flex items-center gap-3">
            <Switch checked={replaceMode} onCheckedChange={setReplaceMode} label="Replace" />
            <Button
              size="sm"
              variant={showLibrary ? "primary" : "secondary"}
              onClick={() => setShowLibrary((s) => !s)}
            >
              Pattern library
            </Button>
          </div>
          <div className="flex items-center gap-1.5">
            <Button
              size="sm"
              variant="secondary"
              onClick={() => {
                setPattern(DEFAULT_PATTERN);
                setFlags("g");
                setText(DEFAULT_SAMPLE);
              }}
            >
              <Sparkles className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              Sample
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                setText("");
              }}
              disabled={!text}
            >
              <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              Clear
            </Button>
          </div>
        </ToolActionBar>

        {replaceMode ? (
          <div className="flex flex-wrap items-center gap-2">
            <Input
              aria-label="Replacement template"
              monospace
              value={replacement}
              onChange={(e) => setReplacement(e.target.value)}
              placeholder="Replacement string (supports $1, $&, $$)"
            />
          </div>
        ) : null}
      </div>

      <ToolErrorBanner error={error} />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="flex flex-col gap-4 lg:col-span-7">
          <WorkbenchPane title="Test String" badge={`${text.length} chars`} copyValue={text}>
            <Textarea
              aria-label="Test string"
              monospace
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Paste or type test text to match against..."
              className="min-h-[200px] rounded-none border-0 shadow-none focus:shadow-none"
            />
            {highlightedSegments ? (
              <div
                aria-label="Highlighted matches"
                className="border-t border-[var(--edge)] bg-[var(--surface-2)] p-3 font-mono text-[12.5px] leading-relaxed whitespace-pre-wrap break-words"
              >
                {highlightedSegments.map((seg) =>
                  seg.matched ? (
                    <mark
                      key={seg.key}
                      className={`rounded-[var(--r-xs)] px-0.5 ${
                        (seg.idx ?? 0) % 2 === 1
                          ? "bg-[var(--accent-soft)] text-[var(--ink)] outline outline-1 outline-[var(--accent)]"
                          : "bg-[var(--accent)] text-[var(--accent-fg)]"
                      }`}
                    >
                      {seg.text}
                    </mark>
                  ) : (
                    <span key={seg.key}>{seg.text}</span>
                  )
                )}
              </div>
            ) : null}
          </WorkbenchPane>

          {replaceMode && runData ? (
            <WorkbenchPane title="Replaced Output" copyValue={runData.replacedText}>
              <Textarea
                aria-label="Replaced output"
                readOnly
                monospace
                value={runData.replacedText}
                className="min-h-[150px] rounded-none border-0 bg-[var(--surface-2)] shadow-none"
              />
            </WorkbenchPane>
          ) : null}
        </div>

        <div className="flex flex-col gap-4 lg:col-span-5">
          <WorkbenchPane
            title={`Matches (${runData?.matchCount ?? 0})`}
            badge={runData ? `${runData.durationMs} ms` : undefined}
          >
            <div className="max-h-[340px] overflow-y-auto p-3">
              {!runData || runData.matches.length === 0 ? (
                <p className="text-[12.5px] text-[var(--ink-3)]">No matches found.</p>
              ) : (
                <div className="space-y-2">
                  {runData.matches.map((m) => (
                    <div
                      key={`${m.matchNumber}-${m.start}`}
                      className="rounded-[var(--r)] border border-[var(--edge)] bg-[var(--surface-2)] p-2.5 text-[12px]"
                    >
                      <div className="flex items-center justify-between font-bold text-[var(--ink)]">
                        <span>Match {m.matchNumber}</span>
                        <span className="font-mono text-[11px] text-[var(--ink-3)]">
                          {m.start}–{m.end}
                        </span>
                      </div>
                      <p className="mt-1 break-all font-mono text-[var(--ink)]">{m.fullMatch}</p>
                      {m.groups.length > 0 ? (
                        <div className="mt-1.5 space-y-0.5 border-t border-[var(--line-soft)] pt-1.5 font-mono text-[11.5px]">
                          {m.groups.map((g) => (
                            <div key={g.index} className="flex gap-2">
                              <span className="text-[var(--ink-3)]">
                                ${g.index}
                                {g.name ? ` (${g.name})` : ""}:
                              </span>
                              <span className="break-all text-[var(--ink)]">{g.value}</span>
                            </div>
                          ))}
                        </div>
                      ) : null}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </WorkbenchPane>

          {showLibrary ? (
            <WorkbenchPane title="Pattern Library" badge={`${REGEX_PATTERNS.length} presets`}>
              <div className="max-h-[300px] divide-y divide-[var(--line-soft)] overflow-y-auto">
                {REGEX_PATTERNS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setPattern(item.pattern);
                      setFlags(item.flags);
                      setText(item.sampleText);
                    }}
                    className="flex w-full flex-col items-start gap-0.5 px-3 py-2.5 text-left hover:bg-[var(--hover)]"
                  >
                    <div className="flex w-full items-center justify-between text-[12.5px] font-bold text-[var(--ink)]">
                      <span>{item.name}</span>
                      <span className="rounded bg-[var(--surface-2)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--ink-3)]">
                        {item.category}
                      </span>
                    </div>
                    <p className="line-clamp-1 font-mono text-[11px] text-[var(--ink-3)]">
                      /{item.pattern}/{item.flags}
                    </p>
                  </button>
                ))}
              </div>
            </WorkbenchPane>
          ) : null}
        </div>
      </div>
    </ToolPage>
  );
}
