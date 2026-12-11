"use client";

import { useEffect, useMemo, useState } from "react";
import { DualPaneLayout, readFileAsText } from "@frontend/workspace";
import { Input, Select } from "@frontend/components/Input";
import { Chip } from "@frontend/components/Toggle";
import type { ToolEngineProps, ToolErrorDetail } from "@backend/catalog/types";
import type { FlattenSeparator, JsonTransformOp } from "@backend/processors/json";
import { runJsonTransformAsync } from "@backend/processors/json/worker-client";
import {
  JSONPATH_PRESETS,
  OP_LABELS,
  TRANSFORM_DOWNLOADS,
  TRANSFORM_SAMPLES,
} from "./json-transform-presets";

function resolveInitialOp(preset?: Record<string, string | number | boolean>): JsonTransformOp {
  const op = preset?.op;
  if (
    op === "minify" ||
    op === "sort" ||
    op === "flatten" ||
    op === "unflatten" ||
    op === "escape" ||
    op === "unescape" ||
    op === "path" ||
    op === "typescript"
  ) {
    return op;
  }
  return "minify";
}

export default function JsonTransformEngine({
  preset,
  initialFiles,
  initialText,
}: ToolEngineProps) {
  const [op, setOp] = useState<JsonTransformOp>(() => resolveInitialOp(preset));
  const [input, setInput] = useState<string>(() => initialText ?? "");
  const [indent, setIndent] = useState<2 | 4>(2);
  const [separator, setSeparator] = useState<FlattenSeparator>(".");
  const [jsonPath, setJsonPath] = useState("$.store.book[*].title");
  const [tsRootName, setTsRootName] = useState("Root");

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
    if (!input) {
      setOutput("");
      setError(null);
      setStatusNote(null);
      setBusy(false);
      return;
    }

    const controller = new AbortController();
    let cancelled = false;
    setBusy(true);

    void runJsonTransformAsync(
      input,
      { op, indent, separator, jsonPath, tsRootName },
      controller.signal
    )
      .then((res) => {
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
      })
      .finally(() => {
        if (!cancelled) setBusy(false);
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [indent, input, jsonPath, op, separator, tsRootName]);

  const downloadInfo = TRANSFORM_DOWNLOADS[op];
  const needsIndent =
    op === "sort" || op === "flatten" || op === "unflatten" || op === "path" || op === "typescript";
  const needsSeparator = op === "flatten" || op === "unflatten";

  const canSwap = useMemo(
    () =>
      op === "flatten" ||
      op === "unflatten" ||
      op === "escape" ||
      op === "unescape" ||
      op === "sort",
    [op]
  );

  const handleSwap = () => {
    if (!output) return;
    setInput(output);
    if (op === "flatten") setOp("unflatten");
    else if (op === "unflatten") setOp("flatten");
    else if (op === "escape") setOp("unescape");
    else if (op === "unescape") setOp("escape");
  };

  return (
    <DualPaneLayout
      inputValue={input}
      onInputChange={setInput}
      outputValue={output}
      inputLabel={op === "escape" ? "Plain text input" : op === "unescape" ? "Escaped string input" : "JSON Input"}
      outputLabel={op === "typescript" ? "TypeScript Output" : "Output"}
      inputPlaceholder={op === "escape" ? "Enter text to escape as JSON string…" : "Paste JSON here…"}
      outputPlaceholder="Transformed output will appear here…"
      onSample={() => setInput(TRANSFORM_SAMPLES[op])}
      onClear={() => setInput("")}
      onSwap={canSwap ? handleSwap : undefined}
      swapDisabled={!output}
      onFileText={(text) => setInput(text)}
      accept=".json,.txt"
      downloadFilename={downloadInfo.filename}
      downloadMimeType={downloadInfo.mime}
      error={error}
      statusText={op === "minify" ? undefined : statusNote ?? undefined}
      busy={busy}
      showDelta={op === "minify" || op === "escape" || op === "unescape"}
      controls={
        <div className="flex flex-wrap items-center gap-2">
          <div className="w-44">
            <Select
              aria-label="Transform operation"
              value={op}
              onChange={(e) => setOp(e.target.value as JsonTransformOp)}
            >
              {(Object.keys(OP_LABELS) as JsonTransformOp[]).map((key) => (
                <option key={key} value={key}>
                  {OP_LABELS[key]}
                </option>
              ))}
            </Select>
          </div>
          {needsIndent ? (
            <div className="w-28">
              <Select
                aria-label="Indentation"
                value={String(indent)}
                onChange={(e) => setIndent(e.target.value === "4" ? 4 : 2)}
              >
                <option value="2">2 spaces</option>
                <option value="4">4 spaces</option>
              </Select>
            </div>
          ) : null}
          {needsSeparator ? (
            <div className="w-28">
              <Select
                aria-label="Path separator"
                value={separator}
                onChange={(e) => setSeparator(e.target.value as FlattenSeparator)}
              >
                <option value=".">Dot (a.b)</option>
                <option value="_">Underscore (a_b)</option>
                <option value="/">Slash (a/b)</option>
              </Select>
            </div>
          ) : null}
          {op === "typescript" ? (
            <div className="w-36">
              <Input
                aria-label="Root interface name"
                monospace
                value={tsRootName}
                onChange={(e) => setTsRootName(e.target.value)}
                placeholder="Root"
              />
            </div>
          ) : null}
        </div>
      }
      extraInput={
        op === "path" ? (
          <div className="card-flat flex flex-col gap-2.5 p-3.5">
            <div className="flex flex-wrap items-center gap-2">
              <label htmlFor="jsonpath-input" className="text-[12.5px] font-bold text-[var(--ink)]">
                JSONPath Expression
              </label>
              <Input
                id="jsonpath-input"
                monospace
                value={jsonPath}
                onChange={(e) => setJsonPath(e.target.value)}
                placeholder="$.store.book[*].title"
                className="min-w-[240px] flex-1"
              />
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="label mr-1">Examples</span>
              {JSONPATH_PRESETS.map((example) => (
                <Chip
                  key={example}
                  active={jsonPath === example}
                  onClick={() => setJsonPath(example)}
                  className="font-mono text-[11px]"
                >
                  {example}
                </Chip>
              ))}
            </div>
          </div>
        ) : undefined
      }
    />
  );
}
