"use client";

import { useEffect, useMemo, useState } from "react";
import { DualPaneLayout, readFileAsText } from "@frontend/workspace";
import { Select } from "@frontend/components/Input";
import { Checkbox, SegmentedControl, type SegmentOption } from "@frontend/components/Toggle";
import type { ToolEngineProps } from "@backend/catalog/types";
import { transformYaml, type YamlMode } from "@backend/processors/yaml-formatter";

const MODE_OPTIONS: readonly SegmentOption<YamlMode>[] = [
  { value: "format", label: "Format YAML" },
  { value: "to-json", label: "YAML → JSON" },
  { value: "to-yaml", label: "JSON → YAML" },
];

const SAMPLE_YAML = `name: getthisshitdone-worker
version: 3
services:
  web:
    port: 3000
    offline: true
    headers:
      - X-Content-Type-Options
      - Cross-Origin-Opener-Policy`;

const SAMPLE_JSON = JSON.stringify(
  {
    name: "getthisshitdone-worker",
    version: 3,
    services: { web: { port: 3000, offline: true } },
  },
  null,
  2
);

function resolveInitialMode(preset?: Record<string, string | number | boolean>): YamlMode {
  const m = preset?.mode;
  if (m === "to-json" || m === "to-yaml" || m === "format") return m;
  return "format";
}

export default function YamlFormatterEngine({
  preset,
  initialFiles,
  initialText,
}: ToolEngineProps) {
  const [mode, setMode] = useState<YamlMode>(() => resolveInitialMode(preset));
  const [input, setInput] = useState<string>(() => initialText ?? "");
  const [indent, setIndent] = useState<2 | 4>(2);
  const [sortKeys, setSortKeys] = useState(false);

  useEffect(() => {
    const file = initialFiles?.[0];
    if (!file) return;
    let active = true;
    void readFileAsText(file).then((text) => {
      if (!active) return;
      setInput(text);
      if (file.name.endsWith(".json")) {
        setMode("to-yaml");
      }
    });
    return () => {
      active = false;
    };
  }, [initialFiles]);

  const result = useMemo(() => {
    if (!input.trim()) return null;
    return transformYaml(input, { mode, indent, sortKeys });
  }, [indent, input, mode, sortKeys]);

  const output = result?.ok ? result.data : "";
  const error = result && !result.ok ? result.error : null;

  const handleSwap = () => {
    if (!output) return;
    setInput(output);
    if (mode === "to-json") setMode("to-yaml");
    else if (mode === "to-yaml") setMode("to-json");
  };

  return (
    <DualPaneLayout
      inputValue={input}
      onInputChange={setInput}
      outputValue={output}
      inputLabel={mode === "to-yaml" ? "JSON Input" : "YAML Input"}
      outputLabel={mode === "to-json" ? "JSON Output" : "YAML Output"}
      inputPlaceholder={mode === "to-yaml" ? "Paste JSON to convert to YAML…" : "Paste YAML config or Kubernetes manifest…"}
      outputPlaceholder="Formatted output will appear here…"
      onSample={() => setInput(mode === "to-yaml" ? SAMPLE_JSON : SAMPLE_YAML)}
      onClear={() => setInput("")}
      onSwap={mode !== "format" ? handleSwap : undefined}
      swapDisabled={!output}
      onFileText={(text, file) => {
        setInput(text);
        if (file.name.endsWith(".json")) setMode("to-yaml");
      }}
      accept=".yaml,.yml,.json,.txt"
      downloadFilename={mode === "to-json" ? "converted.json" : "formatted.yaml"}
      downloadMimeType={mode === "to-json" ? "application/json;charset=utf-8" : "text/yaml;charset=utf-8"}
      error={error}
      statusText={
        result?.ok && result.meta
          ? `${result.meta.documents} ${result.meta.documents === 1 ? "document" : "documents"} · valid`
          : undefined
      }
      controls={
        <div className="flex flex-wrap items-center gap-3">
          <SegmentedControl
            aria-label="YAML conversion mode"
            value={mode}
            onChange={setMode}
            options={MODE_OPTIONS}
          />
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
          <Checkbox checked={sortKeys} onCheckedChange={setSortKeys} label="Sort keys" />
        </div>
      }
    />
  );
}
