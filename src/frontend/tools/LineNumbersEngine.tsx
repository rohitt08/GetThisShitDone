"use client";

import { useMemo, useState } from "react";
import { Checkbox, DualPaneLayout, Input, SegmentedControl } from "@frontend/workspace";
import type { ToolEngineProps } from "@backend/catalog/types";

export default function LineNumbersEngine({ initialText }: ToolEngineProps) {
  const [mode, setMode] = useState<"add" | "remove">("add");
  const [startAt, setStartAt] = useState(1);
  const [separator, setSeparator] = useState(". ");
  const [padZero, setPadZero] = useState(false);
  const [skipEmpty, setSkipEmpty] = useState(false);
  const [input, setInput] = useState<string>(() => initialText ?? "");

  const output = useMemo(() => {
    if (!input) return "";
    const lines = input.split(/\r?\n/);
    if (mode === "remove") {
      return lines.map((l) => l.replace(/^\s*\d+[.:)\-\s|]+/, "")).join("\n");
    }
    const width = String(startAt + lines.length).length;
    let cur = startAt;
    return lines
      .map((line) => {
        if (skipEmpty && !line.trim()) return line;
        const numStr = padZero ? String(cur).padStart(width, "0") : String(cur);
        cur += 1;
        return `${numStr}${separator}${line}`;
      })
      .join("\n");
  }, [input, mode, padZero, separator, skipEmpty, startAt]);

  return (
    <DualPaneLayout
      inputValue={input}
      onInputChange={setInput}
      outputValue={output}
      inputLabel="Input Lines"
      outputLabel={mode === "add" ? "Numbered Lines" : "Stripped Lines"}
      controls={
        <div className="flex flex-wrap items-center gap-2">
          <SegmentedControl
            ariaLabel="Line number mode"
            options={[{ value: "add", label: "Add Numbers" }, { value: "remove", label: "Strip Numbers" }]}
            value={mode}
            onChange={setMode}
          />
          {mode === "add" ? (
            <>
              <Input aria-label="Start index" type="number" value={String(startAt)} onChange={(e) => setStartAt(Number(e.target.value) || 1)} className="h-8 w-20 text-[12px]" />
              <Input aria-label="Separator" value={separator} onChange={(e) => setSeparator(e.target.value)} className="h-8 w-20 font-mono text-[12px]" />
              <Checkbox checked={padZero} onCheckedChange={setPadZero} label="Pad zeros" />
              <Checkbox checked={skipEmpty} onCheckedChange={setSkipEmpty} label="Skip blank" />
            </>
          ) : null}
        </div>
      }
      onSample={() => setInput("Install dependencies\nRun typecheck & lint\nBuild static output\nDeploy locally")}
      onClear={() => setInput("")}
      onSwap={output ? () => setInput(output) : undefined}
      downloadFilename="lines.txt"
      showStats
      statusText={`${input ? input.split("\n").length : 0} lines`}
    />
  );
}
