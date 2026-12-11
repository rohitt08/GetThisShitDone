"use client";

import { useEffect, useState } from "react";
import { DualPaneLayout, readFileAsText } from "@frontend/workspace";
import { Select } from "@frontend/components/Input";
import { SegmentedControl, type SegmentOption } from "@frontend/components/Toggle";
import type { ToolEngineProps, ToolErrorDetail } from "@backend/catalog/types";
import { formatSqlAsync } from "@backend/processors/dev-workers";
import type { SqlDialect, SqlKeywordCase } from "@backend/processors/sql-formatter";

const MODE_OPTIONS: readonly SegmentOption<"format" | "minify">[] = [
  { value: "format", label: "Format SQL" },
  { value: "minify", label: "Minify SQL" },
];

const SAMPLE_SQL = `SELECT u.id, u.email, COUNT(o.id) AS total_orders, COALESCE(SUM(o.total_cents), 0) AS spend_cents FROM users u LEFT JOIN orders o ON o.user_id = u.id WHERE u.status = 'active' AND o.created_at >= '2026-01-01' GROUP BY u.id, u.email HAVING COUNT(o.id) > 0 ORDER BY spend_cents DESC LIMIT 25;`;

export default function SqlFormatterEngine({
  preset,
  initialFiles,
  initialText,
}: ToolEngineProps) {
  const [mode, setMode] = useState<"format" | "minify">(() =>
    preset?.mode === "minify" ? "minify" : "format"
  );
  const [dialect, setDialect] = useState<SqlDialect>("sql");
  const [keywordCase, setKeywordCase] = useState<SqlKeywordCase>("upper");
  const [tabWidth, setTabWidth] = useState<2 | 4>(2);
  const [input, setInput] = useState<string>(() => initialText ?? "");
  const [output, setOutput] = useState("");
  const [error, setError] = useState<ToolErrorDetail | null>(null);
  const [statusNote, setStatusNote] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const file = initialFiles?.[0];
    if (!file) return;
    let active = true;
    void readFileAsText(file).then((text) => {
      if (active) setInput(text);
    });
    return () => {
      active = false;
    };
  }, [initialFiles]);

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;

    const run = async () => {
      if (!input.trim()) {
        if (!cancelled) {
          setOutput("");
          setError(null);
          setStatusNote("Ready");
          setBusy(false);
        }
        return;
      }
      setBusy(true);
      try {
        const res = await formatSqlAsync(
          input,
          { mode, dialect, keywordCase, tabWidth },
          controller.signal
        );
        if (cancelled) return;
        if (res.ok) {
          setOutput(res.data);
          setError(null);
          setStatusNote(res.meta?.statusNote ?? null);
        } else {
          setOutput("");
          setError(res.error);
          setStatusNote(null);
        }
      } catch (err) {
        if (!cancelled) {
          setError({
            title: "SQL formatting error",
            reason: err instanceof Error ? err.message : "Failed to format SQL.",
            action: "Check query syntax.",
          });
        }
      } finally {
        if (!cancelled) setBusy(false);
      }
    };

    void run();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [dialect, input, keywordCase, mode, tabWidth]);

  const controls = (
    <div className="flex flex-wrap items-center gap-2">
      <SegmentedControl ariaLabel="SQL mode" options={MODE_OPTIONS} value={mode} onChange={setMode} />
      {mode === "format" ? (
        <>
          <Select
            aria-label="SQL dialect"
            value={dialect}
            onChange={(e) => setDialect(e.target.value as SqlDialect)}
            className="h-8 w-36 text-[12px]"
          >
            <option value="sql">Standard SQL</option>
            <option value="postgresql">PostgreSQL</option>
            <option value="mysql">MySQL</option>
            <option value="sqlite">SQLite</option>
            <option value="tsql">SQL Server</option>
            <option value="bigquery">BigQuery</option>
          </Select>
          <Select
            aria-label="Keyword casing"
            value={keywordCase}
            onChange={(e) => setKeywordCase(e.target.value as SqlKeywordCase)}
            className="h-8 w-32 text-[12px]"
          >
            <option value="upper">UPPERCASE</option>
            <option value="lower">lowercase</option>
            <option value="preserve">Preserve</option>
          </Select>
          <Select
            aria-label="Indent width"
            value={String(tabWidth)}
            onChange={(e) => setTabWidth(Number(e.target.value) === 4 ? 4 : 2)}
            className="h-8 w-28 text-[12px]"
          >
            <option value="2">2 spaces</option>
            <option value="4">4 spaces</option>
          </Select>
        </>
      ) : null}
    </div>
  );

  return (
    <DualPaneLayout
      inputValue={input}
      onInputChange={setInput}
      outputValue={output}
      inputLabel="SQL Input"
      outputLabel={mode === "minify" ? "Minified SQL" : "Formatted SQL"}
      inputPlaceholder="SELECT id, name FROM users WHERE active = true;"
      controls={controls}
      onSample={() => setInput(SAMPLE_SQL)}
      onClear={() => setInput("")}
      onSwap={
        output
          ? () => {
              setInput(output);
              setMode((m) => (m === "format" ? "minify" : "format"));
            }
          : undefined
      }
      swapDisabled={!output}
      onFileText={(text) => setInput(text)}
      accept=".sql,.txt"
      downloadFilename="query.sql"
      downloadMimeType="application/sql"
      showStats
      showDelta
      error={error}
      busy={busy}
      statusText={statusNote}
    />
  );
}
