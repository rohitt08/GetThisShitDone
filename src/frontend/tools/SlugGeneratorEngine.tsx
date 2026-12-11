"use client";

import { useMemo, useState } from "react";
import { DualPaneLayout } from "@frontend/workspace";
import { Input, Select } from "@frontend/components/Input";
import { Checkbox } from "@frontend/components/Toggle";
import type { ToolEngineProps } from "@backend/catalog/types";
import { slugifyLines } from "@backend/processors/slug";

export default function SlugGeneratorEngine({ initialText }: ToolEngineProps) {
  const [separator, setSeparator] = useState<"-" | "_" | ".">("-");
  const [lowercase, setLowercase] = useState(true);
  const [removeStopWords, setRemoveStopWords] = useState(false);
  const [maxLength, setMaxLength] = useState(0);
  const [input, setInput] = useState<string>(() => initialText ?? "");

  const output = useMemo(
    () => slugifyLines(input, { separator, lowercase, removeStopWords, maxLength }),
    [input, lowercase, maxLength, removeStopWords, separator]
  );

  return (
    <DualPaneLayout
      inputValue={input}
      onInputChange={setInput}
      outputValue={output}
      inputLabel="Titles / Headings (one per line)"
      outputLabel="URL Slugs"
      controls={
        <div className="flex flex-wrap items-center gap-2">
          <Select aria-label="Separator" value={separator} onChange={(e) => setSeparator(e.target.value as "-" | "_" | ".")} className="h-8 w-28 text-[12px]">
            <option value="-">Hyphen (-)</option>
            <option value="_">Underscore (_)</option>
            <option value=".">Dot (.)</option>
          </Select>
          <Input
            aria-label="Max length (0 = unlimited)"
            type="number"
            min={0}
            value={String(maxLength)}
            onChange={(e) => setMaxLength(Math.max(0, Number(e.target.value) || 0))}
            className="h-8 w-24 text-[12px]"
          />
          <Checkbox checked={lowercase} onCheckedChange={setLowercase} label="Lowercase" />
          <Checkbox checked={removeStopWords} onCheckedChange={setRemoveStopWords} label="Drop stopwords" />
        </div>
      }
      onSample={() =>
        setInput(
          "10 Local-First Tools for Developers!\nCrème Brûlée & JSON Parsing Guide\nThe Fast Guide to URL Slugs"
        )
      }
      onClear={() => setInput("")}
      downloadFilename="slugs.txt"
      showStats
      statusText={output ? `${output.split("\n").filter(Boolean).length} slugs generated` : "Ready"}
    />
  );
}
