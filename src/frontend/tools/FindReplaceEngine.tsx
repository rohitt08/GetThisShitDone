"use client";

import { useMemo, useState } from "react";
import { Checkbox, DualPaneLayout, Input } from "@frontend/workspace";
import type { ToolEngineProps } from "@backend/catalog/types";

export default function FindReplaceEngine({ initialText }: ToolEngineProps) {
  const [input, setInput] = useState<string>(() => initialText ?? "");
  const [find, setFind] = useState("old");
  const [replaceWith, setReplaceWith] = useState("new");
  const [useRegex, setUseRegex] = useState(false);
  const [caseSensitive, setCaseSensitive] = useState(false);
  const [wholeWord, setWholeWord] = useState(false);

  const res = useMemo(() => {
    if (!input || !find) return { text: input, count: 0, error: null as string | null };
    try {
      const escaped = useRegex ? find : find.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const pattern = wholeWord ? `\\b${escaped}\\b` : escaped;
      const flags = caseSensitive ? "g" : "gi";
      const re = new RegExp(pattern, flags);
      const count = (input.match(re) ?? []).length;
      const text = input.replace(re, replaceWith);
      return { text, count, error: null };
    } catch (err) {
      return { text: "", count: 0, error: err instanceof Error ? err.message : "Invalid regex" };
    }
  }, [caseSensitive, find, input, replaceWith, useRegex, wholeWord]);

  return (
    <DualPaneLayout
      inputValue={input}
      onInputChange={setInput}
      outputValue={res.text}
      inputLabel="Source Text"
      outputLabel="Replaced Text"
      controls={
        <div className="flex flex-wrap items-center gap-2">
          <Input aria-label="Find pattern" monospace value={find} onChange={(e) => setFind(e.target.value)} placeholder="Find..." className="h-8 w-36 text-[12px]" />
          <Input aria-label="Replace string" monospace value={replaceWith} onChange={(e) => setReplaceWith(e.target.value)} placeholder="Replace with..." className="h-8 w-36 text-[12px]" />
          <Checkbox checked={caseSensitive} onCheckedChange={setCaseSensitive} label="Match case" />
          <Checkbox checked={wholeWord} onCheckedChange={setWholeWord} label="Whole word" />
          <Checkbox checked={useRegex} onCheckedChange={setUseRegex} label="Regex" />
        </div>
      }
      onSample={() => {
        setFind("old");
        setReplaceWith("GetThisShitDone");
        setInput("Replace every old instance of old tooling with old-free workflows.");
      }}
      onClear={() => setInput("")}
      onSwap={res.text && !res.error ? () => setInput(res.text) : undefined}
      downloadFilename="replaced.txt"
      showStats
      error={res.error ? { title: "Invalid find pattern", reason: res.error, action: "Fix regex syntax or disable Regex." } : null}
      statusText={`${res.count} replacements made`}
    />
  );
}
