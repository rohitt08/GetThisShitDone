"use client";

import { useMemo, useState } from "react";
import { DualPaneLayout, InspectorMetricGrid, InspectorValidatorLayout, Select, SegmentedControl, Textarea } from "@frontend/workspace";
import type { ToolEngineProps } from "@backend/catalog/types";
import { convertCsvDelimiter, validateCsvStructure } from "@backend/processors/csv-tools";

const DELIM_LABELS: Record<string, string> = {
  ",": "Comma (,)",
  "\t": "Tab (TSV)",
  ";": "Semicolon (;)",
  "|": "Pipe (|)",
};

const SAMPLE_CSV = `id,name,role,score\n1,"Ada Lovelace",Engineer,98.5\n2,"Grace Hopper",Architect,99.2\n3,"Alan Turing",Researcher,97.8`;
const SAMPLE_TSV = `id\tname\trole\tscore\n1\tAda Lovelace\tEngineer\t98.5\n2\tGrace Hopper\tArchitect\t99.2`;

export default function CsvConvertEngine({ preset, initialText }: ToolEngineProps) {
  const isValidate = preset?.mode === "validate";
  const [fromDelim, setFromDelim] = useState(() => (preset?.from === "tsv" ? "\t" : ","));
  const [toDelim, setToDelim] = useState(() => (preset?.to === "tsv" ? "\t" : ","));
  const [mode, setMode] = useState<"convert" | "validate">(() => (isValidate ? "validate" : "convert"));
  const [input, setInput] = useState<string>(() => initialText ?? "");

  const convertRes = useMemo(
    () => (mode === "convert" && input.trim() ? convertCsvDelimiter(input, fromDelim, toDelim) : null),
    [fromDelim, input, mode, toDelim]
  );

  const valRes = useMemo(
    () => (mode === "validate" && input.trim() ? validateCsvStructure(input, fromDelim) : null),
    [fromDelim, input, mode]
  );

  if (mode === "validate") {
    return (
      <InspectorValidatorLayout
        controls={
          <div className="flex flex-wrap items-center gap-2">
            <SegmentedControl
              ariaLabel="CSV mode"
              options={[{ value: "convert", label: "Convert / Format" }, { value: "validate", label: "Validate" }]}
              value={mode}
              onChange={setMode}
            />
            <Select aria-label="Delimiter" value={fromDelim} onChange={(e) => setFromDelim(e.target.value)} className="h-8 w-36 text-[12px]">
              {Object.entries(DELIM_LABELS).map(([k, lbl]) => (
                <option key={lbl} value={k}>{lbl}</option>
              ))}
            </Select>
          </div>
        }
        inputSection={
          <Textarea
            aria-label="CSV input"
            monospace
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Paste CSV or delimited rows to validate..."
            className="min-h-[160px]"
          />
        }
        onSample={() => setInput(SAMPLE_CSV)}
        onClear={() => setInput("")}
        validation={
          valRes?.ok
            ? {
                valid: valRes.data.valid,
                label: valRes.data.valid ? "Valid Delimited Table" : `Found ${valRes.data.badRows.length} Ragged Rows`,
                detail: `${valRes.data.totalRows} rows × ${valRes.data.expectedCols} columns`,
              }
            : undefined
        }
        error={valRes && !valRes.ok ? valRes.error : null}
        statusText={valRes?.ok ? valRes.meta?.statusNote ?? null : "Ready"}
      >
        {valRes?.ok && valRes.data.badRows.length > 0 ? (
          <InspectorMetricGrid
            metrics={valRes.data.badRows.slice(0, 8).map((b) => ({
              label: `Line ${b.line}`,
              value: `${b.cols} cols (expected ${valRes.data.expectedCols})`,
              tone: "error",
            }))}
          />
        ) : null}
      </InspectorValidatorLayout>
    );
  }

  return (
    <DualPaneLayout
      inputValue={input}
      onInputChange={setInput}
      outputValue={convertRes?.ok ? convertRes.data.text : ""}
      inputLabel="Input Delimited Text"
      outputLabel={`Output (${DELIM_LABELS[toDelim] ?? "Formatted"})`}
      controls={
        <div className="flex flex-wrap items-center gap-2">
          <SegmentedControl
            ariaLabel="CSV mode"
            options={[{ value: "convert", label: "Convert / Format" }, { value: "validate", label: "Validate" }]}
            value={mode}
            onChange={setMode}
          />
          <Select aria-label="From delimiter" value={fromDelim} onChange={(e) => setFromDelim(e.target.value)} className="h-8 w-36 text-[12px]">
            {Object.entries(DELIM_LABELS).map(([k, lbl]) => (
              <option key={lbl} value={k}>From: {lbl}</option>
            ))}
          </Select>
          <Select aria-label="To delimiter" value={toDelim} onChange={(e) => setToDelim(e.target.value)} className="h-8 w-36 text-[12px]">
            {Object.entries(DELIM_LABELS).map(([k, lbl]) => (
              <option key={lbl} value={k}>To: {lbl}</option>
            ))}
          </Select>
        </div>
      }
      onSample={() => setInput(fromDelim === "\t" ? SAMPLE_TSV : SAMPLE_CSV)}
      onClear={() => setInput("")}
      onFileText={(t) => setInput(t)}
      accept=".csv,.tsv,.txt"
      downloadFilename={toDelim === "\t" ? "converted.tsv" : "converted.csv"}
      showStats
      error={convertRes && !convertRes.ok ? convertRes.error : null}
      statusText={convertRes?.ok ? convertRes.meta?.statusNote ?? null : "Ready"}
    />
  );
}
