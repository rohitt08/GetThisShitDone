"use client";

import { useMemo, useState } from "react";
import { DualPaneLayout } from "@frontend/workspace";
import { Checkbox, SegmentedControl, type SegmentOption } from "@frontend/components/Toggle";
import type { ToolEngineProps } from "@backend/catalog/types";
import { decodeUrlText, encodeUrlText } from "@backend/processors/url-tools";

const DIR_OPTIONS: readonly SegmentOption<"encode" | "decode">[] = [
  { value: "encode", label: "Encode" },
  { value: "decode", label: "Decode" },
];

const SAMPLE_RAW = "https://getthisshitdone.com/search?q=json & yaml&tag=dev/tools#top";
const SAMPLE_ENC = "https%3A%2F%2Fgetthisshitdone.com%2Fsearch%3Fq%3Djson%20%26%20yaml%26tag%3Ddev%2Ftools%23top";

export default function UrlEncoderEngine({ preset, initialText }: ToolEngineProps) {
  const [dir, setDir] = useState<"encode" | "decode">(() =>
    preset?.dir === "decode" ? "decode" : "encode"
  );
  const [fullUri, setFullUri] = useState(false);
  const [plusAsSpace, setPlusAsSpace] = useState(true);
  const [input, setInput] = useState<string>(() => initialText ?? "");

  const result = useMemo(() => {
    if (!input) return null;
    return dir === "encode" ? encodeUrlText(input, fullUri) : decodeUrlText(input, plusAsSpace);
  }, [dir, fullUri, input, plusAsSpace]);

  return (
    <DualPaneLayout
      inputValue={input}
      onInputChange={setInput}
      outputValue={result?.ok ? result.data : ""}
      inputLabel={dir === "encode" ? "Decoded URL / Text" : "Encoded URL String"}
      outputLabel={dir === "encode" ? "Encoded Output" : "Decoded Output"}
      controls={
        <div className="flex flex-wrap items-center gap-2">
          <SegmentedControl ariaLabel="Direction" options={DIR_OPTIONS} value={dir} onChange={setDir} />
          {dir === "encode" ? (
            <Checkbox checked={fullUri} onCheckedChange={setFullUri} label="Preserve URI chars (encodeURI)" />
          ) : (
            <Checkbox checked={plusAsSpace} onCheckedChange={setPlusAsSpace} label="Decode '+' as space" />
          )}
        </div>
      }
      onSample={() => setInput(dir === "encode" ? SAMPLE_RAW : SAMPLE_ENC)}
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
      downloadFilename={`url-${dir}.txt`}
      showStats
      error={result && !result.ok ? result.error : null}
      statusText={result?.ok ? result.meta?.statusNote ?? null : "Ready"}
    />
  );
}
