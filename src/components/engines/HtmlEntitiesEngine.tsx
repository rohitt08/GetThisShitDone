"use client";

import { useMemo, useState } from "react";
import { DualPaneLayout } from "@/components/tool";
import { Select } from "@/components/ui/Input";
import { SegmentedControl, type SegmentOption } from "@/components/ui/Toggle";
import type { ToolEngineProps } from "@/lib/registry/types";
import {
  decodeHtmlEntities,
  encodeHtmlEntities,
  type HtmlEntityEncodeMode,
} from "@/lib/tools/html-entities";

const DIR_OPTIONS: readonly SegmentOption<"encode" | "decode">[] = [
  { value: "encode", label: "Encode" },
  { value: "decode", label: "Decode" },
];

const SAMPLE_PLAIN = `<a href="/docs?q=1&b=2">"UniKit" — Fast & Local © 2026</a>`;
const SAMPLE_ENCODED = `&lt;a href=&quot;/docs?q=1&amp;b=2&quot;&gt;&quot;UniKit&quot; &mdash; Fast &amp; Local &copy; 2026&lt;/a&gt;`;

export default function HtmlEntitiesEngine({ preset, initialText }: ToolEngineProps) {
  const [dir, setDir] = useState<"encode" | "decode">(() =>
    preset?.dir === "decode" ? "decode" : "encode"
  );
  const [encodeMode, setEncodeMode] = useState<HtmlEntityEncodeMode>("named-and-nonascii");
  const [input, setInput] = useState<string>(() => initialText ?? "");

  const result = useMemo(() => {
    if (!input) return null;
    return dir === "encode" ? encodeHtmlEntities(input, encodeMode) : decodeHtmlEntities(input);
  }, [dir, encodeMode, input]);

  return (
    <DualPaneLayout
      inputValue={input}
      onInputChange={setInput}
      outputValue={result?.ok ? result.data : ""}
      inputLabel={dir === "encode" ? "HTML / Plain Text" : "Encoded Entities"}
      outputLabel={dir === "encode" ? "Encoded Entities" : "Decoded Text"}
      controls={
        <div className="flex flex-wrap items-center gap-2">
          <SegmentedControl ariaLabel="Entity direction" options={DIR_OPTIONS} value={dir} onChange={setDir} />
          {dir === "encode" ? (
            <Select
              aria-label="Encode mode"
              value={encodeMode}
              onChange={(e) => setEncodeMode(e.target.value as HtmlEntityEncodeMode)}
              className="h-8 w-44 text-[12px]"
            >
              <option value="named-and-nonascii">Named + Non-ASCII</option>
              <option value="minimal">Special chars only</option>
              <option value="hex-all">Numeric hex all</option>
            </Select>
          ) : null}
        </div>
      }
      onSample={() => setInput(dir === "encode" ? SAMPLE_PLAIN : SAMPLE_ENCODED)}
      onClear={() => setInput("")}
      onSwap={
        result?.ok
          ? () => {
              setInput(result.data);
              setDir((d) => (d === "encode" ? "decode" : "encode"));
            }
          : undefined
      }
      swapDisabled={!result?.ok}
      downloadFilename={`entities-${dir}.txt`}
      showStats
      error={result && !result.ok ? result.error : null}
      statusText={result?.ok ? result.meta?.statusNote ?? null : "Ready"}
    />
  );
}
