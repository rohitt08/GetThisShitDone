"use client";

import { useMemo, useState } from "react";
import { DualPaneLayout } from "@frontend/workspace";
import { Select } from "@frontend/components/Input";
import { Checkbox } from "@frontend/components/Toggle";
import type { ToolEngineProps } from "@backend/catalog/types";
import { convertCase, type CaseStyle } from "@backend/processors/case-converter";

const CASE_OPTIONS: Array<{ value: CaseStyle; label: string }> = [
  { value: "camel", label: "camelCase" },
  { value: "pascal", label: "PascalCase" },
  { value: "snake", label: "snake_case" },
  { value: "kebab", label: "kebab-case" },
  { value: "screamingSnake", label: "CONSTANT_CASE" },
  { value: "dot", label: "dot.case" },
  { value: "path", label: "path/case" },
  { value: "lower", label: "lowercase" },
  { value: "upper", label: "UPPERCASE" },
  { value: "title", label: "Title Case" },
  { value: "sentence", label: "Sentence case" },
];

const SAMPLE_TEXT = "getthisshitdone local developer tools\njson_schema_validator\nfastClientSideWorker";

export default function CaseConverterEngine({ preset, initialText }: ToolEngineProps) {
  const initialStyle = CASE_OPTIONS.some((o) => o.value === preset?.case)
    ? (preset?.case as CaseStyle)
    : "camel";

  const [style, setStyle] = useState<CaseStyle>(initialStyle);
  const [perLine, setPerLine] = useState(true);
  const [input, setInput] = useState<string>(() => initialText ?? "");

  const output = useMemo(() => convertCase(input, style, perLine), [input, perLine, style]);

  return (
    <DualPaneLayout
      inputValue={input}
      onInputChange={setInput}
      outputValue={output}
      inputLabel="Input Text"
      outputLabel={CASE_OPTIONS.find((c) => c.value === style)?.label ?? "Converted"}
      controls={
        <div className="flex flex-wrap items-center gap-2">
          <Select
            aria-label="Target case"
            value={style}
            onChange={(e) => setStyle(e.target.value as CaseStyle)}
            className="h-8 w-44 text-[12px]"
          >
            {CASE_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </Select>
          <Checkbox checked={perLine} onCheckedChange={setPerLine} label="Per line" />
        </div>
      }
      onSample={() => setInput(SAMPLE_TEXT)}
      onClear={() => setInput("")}
      onSwap={output ? () => setInput(output) : undefined}
      swapDisabled={!output}
      downloadFilename={`converted-${style}.txt`}
      showStats
      statusText={input ? `${CASE_OPTIONS.find((c) => c.value === style)?.label}` : "Ready"}
    />
  );
}
