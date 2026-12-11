"use client";

import { useMemo, useState } from "react";
import { DualPaneLayout } from "@frontend/workspace";
import { Button } from "@frontend/components/Button";
import type { ToolEngineProps } from "@backend/catalog/types";
import { analyzeWhitespace, cleanInvisibleChars } from "@backend/processors/whitespace";

export default function WhitespaceVisualizerEngine({ initialText }: ToolEngineProps) {
  const [input, setInput] = useState<string>(() => initialText ?? "");

  const report = useMemo(() => analyzeWhitespace(input), [input]);

  return (
    <DualPaneLayout
      inputValue={input}
      onInputChange={setInput}
      outputValue={report.visualized}
      inputLabel="Raw Text (Inspect Spaces, Tabs, Zero-Width Chars)"
      outputLabel="Visualized Symbols (· space, → tab, ↵ LF, [ZW] zero-width)"
      controls={
        <Button
          size="sm"
          variant="secondary"
          disabled={report.zeroWidth === 0}
          onClick={() => setInput(cleanInvisibleChars(input))}
        >
          Strip Invisible Chars ({report.zeroWidth})
        </Button>
      }
      onSample={() =>
        setInput("const\tx = 'hello\u200Bworld';  \r\nconsole.log(x);\n")
      }
      onClear={() => setInput("")}
      downloadFilename="whitespace-visualized.txt"
      statusText={
        input
          ? `${report.spaces} spaces · ${report.tabs} tabs · ${report.zeroWidth} zero-width · ${report.trailingSpacesLines} trailing`
          : "Ready"
      }
    />
  );
}
