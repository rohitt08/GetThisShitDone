"use client";

import { useMemo, useState } from "react";
import { DualPaneLayout, InspectorValidatorLayout } from "@/components/tool";
import { Select, Textarea } from "@/components/ui/Input";
import { SegmentedControl, type SegmentOption } from "@/components/ui/Toggle";
import type { ToolEngineProps } from "@/lib/registry/types";
import {
  inspectUnicodeCharacters,
  transformEncoding,
  type EncodingCodec,
} from "@/lib/tools/encoding";

const CODEC_OPTIONS: Array<{ value: EncodingCodec; label: string; sampleEncode: string; sampleDecode: string }> = [
  { value: "hex", label: "Hexadecimal", sampleEncode: "UniKit local toolbox", sampleDecode: "55 6e 69 4b 69 74 20 6c 6f 63 61 6c" },
  { value: "binary", label: "Binary (8-bit)", sampleEncode: "UniKit", sampleDecode: "01010101 01101110 01101001 01001011 01101001 01110100" },
  { value: "decimal", label: "ASCII Decimal", sampleEncode: "UniKit", sampleDecode: "85 110 105 75 105 116" },
  { value: "octal", label: "Octal", sampleEncode: "UniKit", sampleDecode: "125 156 151 113 151 164" },
  { value: "base32", label: "Base32 (RFC 4648)", sampleEncode: "UniKit Local", sampleDecode: "KVXGS23JOQQEY33DMFWQ====" },
  { value: "unicode-escape", label: "Unicode Escape (\\u)", sampleEncode: "Hello 🚀 © 2026", sampleDecode: "Hello \\u{1f680} \\u00a9 2026" },
  { value: "codepoints", label: "Code Points (U+)", sampleEncode: "UniKit 🚀", sampleDecode: "U+0055 U+006E U+0069 U+004B U+0069 U+0074 U+1F680" },
  { value: "rot13", label: "ROT13 Cipher", sampleEncode: "UniKit Local Toolbox", sampleDecode: "HavXvg Ybpny Gbbyobk" },
  { value: "morse", label: "Morse Code", sampleEncode: "UNIKIT SOS", sampleDecode: "..- -. .. -.- .. - / ... --- ..." },
];

const DIR_OPTIONS: readonly SegmentOption<"encode" | "decode">[] = [
  { value: "encode", label: "Encode" },
  { value: "decode", label: "Decode" },
];

export default function EncodingConverterEngine({ preset, initialText }: ToolEngineProps) {
  const isInspect = preset?.mode === "inspect";
  const initialCodec = CODEC_OPTIONS.some((c) => c.value === preset?.codec)
    ? (preset?.codec as EncodingCodec)
    : "hex";

  const [codec, setCodec] = useState<EncodingCodec>(initialCodec);
  const [dir, setDir] = useState<"encode" | "decode">(() =>
    preset?.dir === "decode" ? "decode" : "encode"
  );
  const [input, setInput] = useState<string>(() => initialText ?? "");

  const inspectRows = useMemo(() => {
    if (!isInspect || !input) return [];
    return inspectUnicodeCharacters(input);
  }, [input, isInspect]);

  const result = useMemo(() => {
    if (isInspect || !input) return null;
    return transformEncoding(input, codec, dir);
  }, [codec, dir, input, isInspect]);

  if (isInspect) {
    return (
      <InspectorValidatorLayout
        inputSection={
          <Textarea
            aria-label="Unicode input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Paste text, emojis, or hidden zero-width chars..."
            className="min-h-[110px]"
          />
        }
        onSample={() => setInput("UniKit 🚀 — naïve\u200B")}
        onClear={() => setInput("")}
        metrics={
          input
            ? [
                { label: "Code points", value: inspectRows.length },
                { label: "UTF-16 units", value: input.length },
                { label: "UTF-8 bytes", value: new TextEncoder().encode(input).length },
              ]
            : undefined
        }
        statusText={input ? `${inspectRows.length} code points inspected` : "Ready"}
      >
        {inspectRows.length > 0 ? (
          <div className="card overflow-x-auto">
            <table className="w-full text-left text-[12.5px]">
              <thead className="border-b border-[var(--edge)] bg-[var(--surface-2)] text-[11px] uppercase tracking-wider text-[var(--ink-3)]">
                <tr>
                  <th className="px-3 py-2">#</th>
                  <th className="px-3 py-2">Char</th>
                  <th className="px-3 py-2">Code Point</th>
                  <th className="px-3 py-2">Dec</th>
                  <th className="px-3 py-2">UTF-8 Bytes</th>
                  <th className="px-3 py-2">UTF-16</th>
                  <th className="px-3 py-2">HTML Entity</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--line-soft)] font-mono">
                {inspectRows.map((row) => (
                  <tr key={row.index} className="hover:bg-[var(--hover)]">
                    <td className="px-3 py-1.5 text-[var(--ink-3)]">{row.index}</td>
                    <td className="px-3 py-1.5 font-sans text-[15px] font-bold">{row.char}</td>
                    <td className="px-3 py-1.5">{row.codePoint}</td>
                    <td className="px-3 py-1.5">{row.decimal}</td>
                    <td className="px-3 py-1.5">{row.utf8Hex}</td>
                    <td className="px-3 py-1.5">{row.utf16Hex}</td>
                    <td className="px-3 py-1.5">{row.htmlEntity}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-[13px] text-[var(--ink-3)]">Enter characters above to inspect every UTF-8/UTF-16 code point.</p>
        )}
      </InspectorValidatorLayout>
    );
  }

  const activeMeta = CODEC_OPTIONS.find((c) => c.value === codec) ?? CODEC_OPTIONS[0]!;

  return (
    <DualPaneLayout
      inputValue={input}
      onInputChange={setInput}
      outputValue={result?.ok ? result.data : ""}
      inputLabel={dir === "encode" ? "Plain Text" : `${activeMeta.label} Input`}
      outputLabel={dir === "encode" ? `${activeMeta.label} Output` : "Decoded Text"}
      controls={
        <div className="flex flex-wrap items-center gap-2">
          <Select
            aria-label="Encoding codec"
            value={codec}
            onChange={(e) => setCodec(e.target.value as EncodingCodec)}
            className="h-8 w-48 text-[12px]"
          >
            {CODEC_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </Select>
          <SegmentedControl ariaLabel="Direction" options={DIR_OPTIONS} value={dir} onChange={setDir} />
        </div>
      }
      onSample={() => setInput(dir === "encode" ? activeMeta.sampleEncode : activeMeta.sampleDecode)}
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
      downloadFilename={`${codec}-${dir}.txt`}
      showStats
      error={result && !result.ok ? result.error : null}
      statusText={result?.ok ? `${activeMeta.label} · ${dir}` : "Ready"}
    />
  );
}
