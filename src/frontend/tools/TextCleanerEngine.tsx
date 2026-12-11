"use client";

import { useMemo, useState } from "react";
import { Checkbox, DualPaneLayout, Select, SegmentedControl } from "@frontend/workspace";
import type { ToolEngineProps } from "@backend/catalog/types";
import {
  extractTextEntities,
  runTextCleanOp,
  type TextCleanOp,
  type TextExtractKind,
} from "@backend/processors/text-tools";

const OP_LABELS: Array<{ id: TextCleanOp; label: string }> = [
  { id: "trimLines", label: "Trim lines" },
  { id: "collapseSpaces", label: "Collapse extra spaces" },
  { id: "removeEmptyLines", label: "Remove empty lines" },
  { id: "dedupeLines", label: "Remove duplicates" },
  { id: "sortNatural", label: "Sort A–Z" },
  { id: "reverseLines", label: "Reverse lines" },
  { id: "shuffleLines", label: "Shuffle lines" },
  { id: "stripHtml", label: "Strip HTML tags" },
  { id: "smartQuotesToStraight", label: "Smart -> straight quotes" },
];

export default function TextCleanerEngine({ preset, initialText }: ToolEngineProps) {
  const isExtract = preset?.mode === "extract";
  const [mode, setMode] = useState<"clean" | "extract">(() => (isExtract ? "extract" : "clean"));
  const [extractKind, setExtractKind] = useState<TextExtractKind>(() =>
    typeof preset?.kind === "string" ? (preset.kind as TextExtractKind) : "emails"
  );
  const [activeOps, setActiveOps] = useState<TextCleanOp[]>(() =>
    typeof preset?.ops === "string"
      ? [preset.ops as TextCleanOp]
      : ["trimLines", "removeEmptyLines", "dedupeLines"]
  );
  const [uniqueExtract, setUniqueExtract] = useState(true);
  const [input, setInput] = useState<string>(() => initialText ?? "");

  const output = useMemo(() => {
    if (!input) return "";
    if (mode === "extract") {
      return extractTextEntities(input, extractKind, uniqueExtract).join("\n");
    }
    return activeOps.reduce((acc, op) => runTextCleanOp(acc, op), input);
  }, [activeOps, extractKind, input, mode, uniqueExtract]);

  const toggleOp = (op: TextCleanOp, checked: boolean) => {
    setActiveOps((prev) =>
      checked ? (prev.includes(op) ? prev : [...prev, op]) : prev.filter((x) => x !== op)
    );
  };

  return (
    <DualPaneLayout
      inputValue={input}
      onInputChange={setInput}
      outputValue={output}
      inputLabel="Input Text"
      outputLabel={mode === "extract" ? `Extracted ${extractKind}` : "Cleaned Output"}
      controls={
        <div className="flex flex-wrap items-center gap-2">
          <SegmentedControl
            ariaLabel="Text cleaner mode"
            options={[{ value: "clean", label: "Clean / Sort" }, { value: "extract", label: "Extract Entities" }]}
            value={mode}
            onChange={setMode}
          />
          {mode === "extract" ? (
            <>
              <Select aria-label="Extract entity type" value={extractKind} onChange={(e) => setExtractKind(e.target.value as TextExtractKind)} className="h-8 w-40 text-[12px]">
                <option value="emails">Emails</option>
                <option value="urls">URLs</option>
                <option value="hashtags">#Hashtags</option>
                <option value="mentions">@Mentions</option>
                <option value="numbers">Numbers</option>
                <option value="phones">Phone numbers</option>
              </Select>
              <Checkbox checked={uniqueExtract} onCheckedChange={setUniqueExtract} label="Unique only" />
            </>
          ) : (
            <div className="flex flex-wrap gap-2">
              {OP_LABELS.map((op) => (
                <Checkbox
                  key={op.id}
                  checked={activeOps.includes(op.id)}
                  onCheckedChange={(v) => toggleOp(op.id, v)}
                  label={op.label}
                />
              ))}
            </div>
          )}
        </div>
      }
      onSample={() =>
        setInput(
          mode === "extract"
            ? "Reach ada@example.com or help@getthisshitdone.com. Visit https://getthisshitdone.com/ #localtools @getthisshitdone Call +1 555-234-5678 item #42."
            : "  apple  \n\n  banana\napple\n   zebra   \n  <p>“smart quotes”</p>  "
        )
      }
      onClear={() => setInput("")}
      onSwap={output ? () => setInput(output) : undefined}
      downloadFilename="cleaned.txt"
      showStats
      statusText={output ? `${output.split("\n").filter(Boolean).length} lines output` : "Ready"}
    />
  );
}
