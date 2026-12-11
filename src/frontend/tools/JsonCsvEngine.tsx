"use client";

import { useMemo, useState } from "react";
import { DualPaneLayout, Select, SegmentedControl } from "@frontend/workspace";
import type { ToolEngineProps } from "@backend/catalog/types";
import { csvToJsonText, jsonToCsvText } from "@backend/processors/csv-tools";

const SAMPLE_CSV = `id,name,email,active\n1,"Ada Lovelace",ada@example.com,true\n2,"Grace Hopper",grace@navy.mil,true`;
const SAMPLE_JSON = JSON.stringify(
  [
    { id: 1, name: "Ada Lovelace", email: "ada@example.com", active: true },
    { id: 2, name: "Grace Hopper", email: "grace@navy.mil", active: true },
  ],
  null,
  2
);

export default function JsonCsvEngine({ preset, initialText }: ToolEngineProps) {
  const [dir, setDir] = useState<"csv-to-json" | "json-to-csv">(() =>
    preset?.direction === "json-to-csv" ? "json-to-csv" : "csv-to-json"
  );
  const [delimiter, setDelimiter] = useState(",");
  const [input, setInput] = useState<string>(() => initialText ?? "");

  const result = useMemo(() => {
    if (!input.trim()) return null;
    return dir === "csv-to-json" ? csvToJsonText(input, delimiter) : jsonToCsvText(input, delimiter);
  }, [delimiter, dir, input]);

  return (
    <DualPaneLayout
      inputValue={input}
      onInputChange={setInput}
      outputValue={result?.ok ? result.data : ""}
      inputLabel={dir === "csv-to-json" ? "CSV Input" : "JSON Input"}
      outputLabel={dir === "csv-to-json" ? "JSON Output" : "CSV Output"}
      controls={
        <div className="flex flex-wrap items-center gap-2">
          <SegmentedControl
            ariaLabel="Conversion direction"
            options={[
              { value: "csv-to-json", label: "CSV -> JSON" },
              { value: "json-to-csv", label: "JSON -> CSV" },
            ]}
            value={dir}
            onChange={setDir}
          />
          <Select aria-label="Delimiter" value={delimiter} onChange={(e) => setDelimiter(e.target.value)} className="h-8 w-32 text-[12px]">
            <option value=",">Comma (,)</option>
            <option value="\t">Tab (TSV)</option>
            <option value=";">Semicolon (;)</option>
          </Select>
        </div>
      }
      onSample={() => setInput(dir === "csv-to-json" ? SAMPLE_CSV : SAMPLE_JSON)}
      onClear={() => setInput("")}
      onSwap={
        result?.ok
          ? () => {
              setInput(result.data);
              setDir((d) => (d === "csv-to-json" ? "json-to-csv" : "csv-to-json"));
            }
          : undefined
      }
      swapDisabled={!result?.ok}
      downloadFilename={dir === "csv-to-json" ? "data.json" : "data.csv"}
      showStats
      error={result && !result.ok ? result.error : null}
      statusText={result?.ok ? result.meta?.statusNote ?? null : "Ready"}
    />
  );
}
