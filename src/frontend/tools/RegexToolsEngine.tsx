"use client";

import { useMemo, useState } from "react";
import { DualPaneLayout } from "@frontend/workspace";
import { Input, Select } from "@frontend/components/Input";
import { Checkbox, SegmentedControl, type SegmentOption } from "@frontend/components/Toggle";
import type { ToolEngineProps } from "@backend/catalog/types";
import {
  escapeRegexLiteral,
  extractRegexMatches,
  splitByRegex,
  type RegexEscapeFlavor,
  type RegexToolMode,
} from "@backend/processors/regex-tools";

const MODE_OPTIONS: readonly SegmentOption<RegexToolMode>[] = [
  { value: "escape", label: "Escape" },
  { value: "split", label: "Split" },
  { value: "extract", label: "Extract" },
];

const SAMPLES: Record<RegexToolMode, string> = {
  escape: "https://getthisshitdone.com/search?q=c++&tag=[dev]*",
  split: "alpha, beta ;  gamma | delta\nepsilon",
  extract: "Emails: ada@example.com, grace@navy.mil\nRepeat: ada@example.com",
};

export default function RegexToolsEngine({ preset, initialText }: ToolEngineProps) {
  const [mode, setMode] = useState<RegexToolMode>(() => {
    const m = preset?.mode;
    return m === "split" || m === "extract" ? m : "escape";
  });
  const [flavor, setFlavor] = useState<RegexEscapeFlavor>("js");
  const [pattern, setPattern] = useState(() =>
    preset?.mode === "split" ? "[,;|\\n]+" : "[\\w.+-]+@[\\w.-]+\\.[a-zA-Z]{2,}"
  );
  const [trimItems, setTrimItems] = useState(true);
  const [dropEmpty, setDropEmpty] = useState(true);
  const [deduplicate, setDeduplicate] = useState(true);
  const [sortMatches, setSortMatches] = useState(false);
  const [groupIndex, setGroupIndex] = useState(0);
  const [input, setInput] = useState<string>(() => initialText ?? "");

  const result = useMemo(() => {
    if (!input) return null;
    if (mode === "escape") {
      return escapeRegexLiteral(input, flavor);
    }
    if (mode === "split") {
      const res = splitByRegex(input, pattern, "", trimItems, dropEmpty);
      if (!res.ok) return res;
      return {
        ok: true as const,
        data: res.data.map((item, idx) => `${idx + 1}. ${item}`).join("\n"),
        meta: res.meta,
      };
    }
    const res = extractRegexMatches(input, pattern, "gi", groupIndex, deduplicate, sortMatches);
    if (!res.ok) return res;
    return {
      ok: true as const,
      data: res.data.join("\n"),
      meta: res.meta,
    };
  }, [deduplicate, dropEmpty, flavor, groupIndex, input, mode, pattern, sortMatches, trimItems]);

  const controls = (
    <div className="flex flex-wrap items-center gap-2">
      <SegmentedControl ariaLabel="Regex utility" options={MODE_OPTIONS} value={mode} onChange={setMode} />
      {mode === "escape" ? (
        <Select
          aria-label="Target flavor"
          value={flavor}
          onChange={(e) => setFlavor(e.target.value as RegexEscapeFlavor)}
          className="h-8 w-36 text-[12px]"
        >
          <option value="js">JavaScript</option>
          <option value="pcre">PCRE / PHP</option>
          <option value="python">Python re</option>
        </Select>
      ) : (
        <Input
          aria-label="Pattern"
          monospace
          value={pattern}
          onChange={(e) => setPattern(e.target.value)}
          placeholder="Regex pattern"
          className="h-8 w-56 text-[12px]"
        />
      )}
      {mode === "split" ? (
        <>
          <Checkbox checked={trimItems} onCheckedChange={setTrimItems} label="Trim" />
          <Checkbox checked={dropEmpty} onCheckedChange={setDropEmpty} label="Drop empty" />
        </>
      ) : null}
      {mode === "extract" ? (
        <>
          <Input
            aria-label="Group index"
            type="number"
            min={0}
            value={String(groupIndex)}
            onChange={(e) => setGroupIndex(Math.max(0, Number(e.target.value) || 0))}
            className="h-8 w-20 text-[12px]"
          />
          <Checkbox checked={deduplicate} onCheckedChange={setDeduplicate} label="Unique" />
          <Checkbox checked={sortMatches} onCheckedChange={setSortMatches} label="Sort" />
        </>
      ) : null}
    </div>
  );

  return (
    <DualPaneLayout
      inputValue={input}
      onInputChange={setInput}
      outputValue={result?.ok ? result.data : ""}
      inputLabel="Input Text"
      outputLabel={mode === "escape" ? "Escaped Pattern" : mode === "split" ? "Split Parts" : "Extracted Matches"}
      controls={controls}
      onSample={() => {
        setInput(SAMPLES[mode]);
        if (mode === "split") setPattern("[,;|\\n]+");
        if (mode === "extract") setPattern("[\\w.+-]+@[\\w.-]+\\.[a-zA-Z]{2,}");
      }}
      onClear={() => setInput("")}
      downloadFilename={`regex-${mode}.txt`}
      showStats
      error={result && !result.ok ? result.error : null}
      statusText={result?.ok ? result.meta?.statusNote ?? null : "Ready"}
    />
  );
}
