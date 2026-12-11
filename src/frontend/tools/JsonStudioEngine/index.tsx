"use client";

import { useEffect, useMemo, useState } from "react";
import { readFileAsText, WorkbenchPane, WorkbenchStudioLayout } from "@frontend/workspace";
import { Select, Textarea } from "@frontend/components/Input";
import { Checkbox } from "@frontend/components/Toggle";
import { formatByteDelta, formatBytes, utf8ByteLength } from "@backend/files/clipboard";
import type { ToolEngineProps, ToolErrorDetail } from "@backend/catalog/types";
import { parseJsonInput, type JsonIndent, type JsonParseMeta } from "@backend/processors/json";
import { formatJsonAsync, jsonToCsvAsync, jsonToSchemaAsync } from "@backend/processors/json/worker-client";
import { transformYaml } from "@backend/processors/yaml-formatter";
import { CodeOutputPane } from "./CodeOutputPane";
import {
  resolveInitialStudioView,
  STUDIO_SAMPLE_JSON,
  STUDIO_VIEW_TABS,
  type StudioView,
} from "./constants";
import { RawPane } from "./RawPane";
import { TablePane } from "./TablePane";
import { TreePane } from "./TreePane";

export default function JsonStudioEngine({
  tool,
  preset,
  initialFiles,
  initialText,
}: ToolEngineProps) {
  const [view, setView] = useState<StudioView>(() => resolveInitialStudioView(preset));
  const [input, setInput] = useState<string>(() => initialText ?? "");
  const [loadedFileLabel, setLoadedFileLabel] = useState<string | null>(() =>
    initialFiles?.[0] ? `${initialFiles[0].name} (${formatBytes(initialFiles[0].size)})` : null
  );
  const [indent, setIndent] = useState<JsonIndent>(2);
  const [minify, setMinify] = useState(false);
  const [sortKeys, setSortKeys] = useState(false);
  const [jsonLines, setJsonLines] = useState(false);

  const [rawOutput, setRawOutput] = useState("");
  const [schemaOutput, setSchemaOutput] = useState("");
  const [csvOutput, setCsvOutput] = useState("");
  const [meta, setMeta] = useState<JsonParseMeta | undefined>(undefined);
  const [error, setError] = useState<ToolErrorDetail | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const file = initialFiles?.[0];
    if (!file) return;
    let active = true;
    void readFileAsText(file).then((text) => {
      if (!active) return;
      setInput(text);
      setLoadedFileLabel(`${file.name} (${formatBytes(file.size)})`);
    });
    return () => {
      active = false;
    };
  }, [initialFiles]);

  const parsedResult = useMemo(
    () =>
      (view === "tree" || view === "table") && input.trim()
        ? parseJsonInput(input, { jsonLines })
        : null,
    [input, jsonLines, view]
  );

  useEffect(() => {
    if (!input.trim()) {
      setRawOutput("");
      setSchemaOutput("");
      setCsvOutput("");
      setMeta(undefined);
      setError(null);
      setBusy(false);
      return;
    }

    const controller = new AbortController();
    let cancelled = false;
    setBusy(true);

    async function compute() {
      try {
        const formatted = await formatJsonAsync(
          input,
          { indent, minify, sortKeys, jsonLines },
          controller.signal
        );
        if (cancelled) return;

        if (!formatted.ok) {
          setError(formatted.error);
          setRawOutput("");
          setSchemaOutput("");
          setCsvOutput("");
          setMeta(undefined);
          setBusy(false);
          return;
        }

        setError(null);
        setRawOutput(formatted.data);
        setMeta(formatted.meta);

        if (view === "schema") {
          const sch = await jsonToSchemaAsync(input, { indent, jsonLines }, controller.signal);
          if (!cancelled && sch.ok) setSchemaOutput(sch.data);
        } else if (view === "csv") {
          const csv = await jsonToCsvAsync(input, { jsonLines }, controller.signal);
          if (!cancelled && csv.ok) setCsvOutput(csv.data);
        }
      } finally {
        if (!cancelled) setBusy(false);
      }
    }

    void compute();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [indent, input, jsonLines, minify, sortKeys, view]);

  const yamlOutput = useMemo(() => {
    if (view !== "yaml" || !input.trim() || error) return "";
    const jsonForYaml = rawOutput || input;
    const res = transformYaml(jsonForYaml, {
      mode: "to-yaml",
      indent: indent === 4 ? 4 : 2,
      sortKeys,
    });
    return res.ok ? res.data : "";
  }, [error, indent, input, rawOutput, sortKeys, view]);

  const parsedData = parsedResult?.ok ? parsedResult.data : undefined;
  const activeCopyValue =
    view === "schema"
      ? schemaOutput
      : view === "yaml"
        ? yamlOutput
        : view === "csv"
          ? csvOutput
          : rawOutput;

  const downloadMeta =
    view === "schema"
      ? { filename: "schema.json", mime: "application/json;charset=utf-8" }
      : view === "yaml"
        ? { filename: "data.yaml", mime: "text/yaml;charset=utf-8" }
        : view === "csv"
          ? { filename: "data.csv", mime: "text/csv;charset=utf-8" }
          : { filename: jsonLines ? "data.jsonl" : "formatted.json", mime: "application/json;charset=utf-8" };

  const statusText = useMemo(() => {
    if (!input.trim()) return "Ready";
    if (error) return null;
    if (view === "raw" && rawOutput) {
      const delta = formatByteDelta(utf8ByteLength(input), utf8ByteLength(rawOutput));
      return meta ? `Valid · ${meta.rootType} (${meta.itemCount} items) · ${delta}` : delta;
    }
    return meta ? `Valid · ${meta.rootType} · ${meta.itemCount} items · depth ${meta.depth}` : "Valid JSON";
  }, [error, input, meta, rawOutput, view]);

  const inputPane = (
    <WorkbenchPane
      title="JSON Input"
      copyValue={input}
      onClear={input ? () => { setLoadedFileLabel(null); setInput(""); } : undefined}
    >
      <Textarea
        aria-label="JSON Input"
        monospace
        value={input}
        onChange={(e) => setInput(e.target.value)}
        aria-invalid={error ? true : undefined}
        placeholder='{"service": "getthisshitdone", "local": true}'
        spellCheck={false}
        className="min-h-[340px] flex-1 rounded-none border-0 shadow-none focus:shadow-none"
      />
    </WorkbenchPane>
  );

  return (
    <WorkbenchStudioLayout
      tabs={STUDIO_VIEW_TABS}
      activeTab={view}
      onTabChange={setView}
      tabsAriaLabel="JSON Studio view"
      layout={view === "tree" || view === "table" ? "single" : "split"}
      draftSavedLabel={loadedFileLabel ?? undefined}
      onSample={() => { setLoadedFileLabel(null); setJsonLines(false); setInput(STUDIO_SAMPLE_JSON); }}
      onFileText={(text, file) => {
        setLoadedFileLabel(`${file.name} (${formatBytes(file.size)})`);
        setJsonLines(file.name.endsWith(".jsonl") || file.name.endsWith(".ndjson"));
        setInput(text);
      }}
      accept=".json,.geojson,.jsonl,.ndjson,.txt"
      onClear={() => { setLoadedFileLabel(null); setInput(""); }}
      clearDisabled={!input}
      copyValue={activeCopyValue}
      downloadValue={activeCopyValue}
      downloadFilename={downloadMeta.filename}
      downloadMimeType={downloadMeta.mime}
      error={error}
      statusText={statusText}
      busy={busy}
      toolbar={
        <div className="flex flex-wrap items-center gap-3">
          <div className="w-28">
            <Select
              aria-label="Indentation"
              value={String(indent)}
              onChange={(e) => {
                const v = e.target.value;
                setIndent(v === "tab" ? "tab" : v === "4" ? 4 : 2);
              }}
            >
              <option value="2">2 spaces</option>
              <option value="4">4 spaces</option>
              <option value="tab">Tab</option>
            </Select>
          </div>
          {view === "raw" ? <Checkbox checked={minify} onCheckedChange={setMinify} label="Minify" /> : null}
          <Checkbox checked={sortKeys} onCheckedChange={setSortKeys} label="Sort keys" />
          <Checkbox checked={jsonLines} onCheckedChange={setJsonLines} label="JSON Lines" />
        </div>
      }
    >
      {view === "raw" ? (
        <RawPane
          inputValue={input}
          onInputChange={setInput}
          outputValue={rawOutput}
          meta={meta}
          hasError={Boolean(error)}
          isValidator={tool.id === "json-validator"}
          onClearInput={() => { setLoadedFileLabel(null); setInput(""); }}
        />
      ) : view === "tree" || view === "table" ? (
        <div className="grid min-h-0 flex-1 grid-cols-1 gap-4 lg:grid-cols-2">
          {inputPane}
          {view === "tree" ? (
            <TreePane data={parsedData} hasError={Boolean(error)} />
          ) : (
            <TablePane data={parsedData} hasError={Boolean(error)} />
          )}
        </div>
      ) : (
        <>
          {inputPane}
          {view === "schema" ? (
            <CodeOutputPane
              title="JSON Schema (Draft 2020-12)"
              value={schemaOutput}
              filename="schema.json"
              mimeType="application/schema+json;charset=utf-8"
              placeholder="Inferred JSON Schema will appear here…"
            />
          ) : view === "yaml" ? (
            <CodeOutputPane
              title="YAML Output"
              value={yamlOutput}
              filename="data.yaml"
              mimeType="text/yaml;charset=utf-8"
              placeholder="Converted YAML will appear here…"
            />
          ) : (
            <CodeOutputPane
              title="CSV Output"
              value={csvOutput}
              filename="data.csv"
              mimeType="text/csv;charset=utf-8"
              placeholder="Converted CSV will appear here…"
            />
          )}
        </>
      )}
    </WorkbenchStudioLayout>
  );
}
