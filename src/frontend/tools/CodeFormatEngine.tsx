"use client";

import { useEffect, useMemo, useState } from "react";
import { DualPaneLayout, readFileAsText } from "@frontend/workspace";
import { Select } from "@frontend/components/Input";
import { SegmentedControl, type SegmentOption } from "@frontend/components/Toggle";
import type { ToolEngineProps } from "@backend/catalog/types";
import {
  formatCss,
  formatHtml,
  minifyCss,
  minifyHtml,
  type CodeLang,
  type CodeOp,
} from "@backend/processors/code-format";

const LANG_OPTIONS: readonly SegmentOption<CodeLang>[] = [
  { value: "html", label: "HTML" },
  { value: "css", label: "CSS" },
];

const OP_OPTIONS: readonly SegmentOption<CodeOp>[] = [
  { value: "format", label: "Format" },
  { value: "minify", label: "Minify" },
];

const SAMPLES: Record<CodeLang, string> = {
  html: `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>GetThisShitDone Demo</title></head><body><main class="shell"><header><h1>Fast local tools</h1><p>Zero server uploads, everything in browser.</p></header><ul><li>JSON Studio</li><li>Regex Tester</li></ul></main></body></html>`,
  css: `:root{--bg:#f4f0e8;--ink:#161513;--accent:#4d6fff}.card{display:flex;flex-direction:column;gap:12px;padding:16px 20px;background:var(--bg);color:var(--ink);border:1.5px solid var(--ink);border-radius:10px}@media (max-width:768px){.card{padding:12px}}`,
};

export default function CodeFormatEngine({
  preset,
  initialFiles,
  initialText,
}: ToolEngineProps) {
  const [lang, setLang] = useState<CodeLang>(() =>
    preset?.lang === "css" ? "css" : "html"
  );
  const [op, setOp] = useState<CodeOp>(() =>
    preset?.op === "minify" ? "minify" : "format"
  );
  const [indent, setIndent] = useState<"2" | "4" | "tab">("2");
  const [input, setInput] = useState<string>(() => initialText ?? "");

  useEffect(() => {
    const file = initialFiles?.[0];
    if (!file) return;
    let active = true;
    void readFileAsText(file).then((text) => {
      if (!active) return;
      setInput(text);
      if (file.name.toLowerCase().endsWith(".css")) setLang("css");
      else if (file.name.toLowerCase().endsWith(".html") || file.name.toLowerCase().endsWith(".htm")) {
        setLang("html");
      }
    });
    return () => {
      active = false;
    };
  }, [initialFiles]);

  const result = useMemo(() => {
    if (!input.trim()) return null;
    const indentSize = indent === "tab" ? "tab" : indent === "4" ? 4 : 2;
    if (lang === "html") {
      return op === "minify" ? minifyHtml(input) : formatHtml(input, indentSize);
    }
    return op === "minify" ? minifyCss(input) : formatCss(input, indentSize);
  }, [indent, input, lang, op]);

  const controls = (
    <div className="flex flex-wrap items-center gap-2">
      <SegmentedControl
        ariaLabel="Language"
        options={LANG_OPTIONS}
        value={lang}
        onChange={setLang}
      />
      <SegmentedControl
        ariaLabel="Operation"
        options={OP_OPTIONS}
        value={op}
        onChange={setOp}
      />
      {op === "format" ? (
        <Select
          aria-label="Indentation"
          value={indent}
          onChange={(e) => setIndent(e.target.value as "2" | "4" | "tab")}
          className="h-8 w-28 text-[12px]"
        >
          <option value="2">2 spaces</option>
          <option value="4">4 spaces</option>
          <option value="tab">Tab</option>
        </Select>
      ) : null}
    </div>
  );

  return (
    <DualPaneLayout
      inputValue={input}
      onInputChange={setInput}
      outputValue={result?.ok ? result.data : ""}
      inputLabel={lang === "html" ? "HTML Input" : "CSS Input"}
      outputLabel={op === "minify" ? `Minified ${lang.toUpperCase()}` : `Formatted ${lang.toUpperCase()}`}
      inputPlaceholder={lang === "html" ? "<main><h1>Hello</h1></main>" : ".card { padding: 16px; }"}
      controls={controls}
      onSample={() => setInput(SAMPLES[lang])}
      onClear={() => setInput("")}
      onSwap={
        result?.ok
          ? () => {
              setInput(result.data);
              setOp((prev) => (prev === "format" ? "minify" : "format"));
            }
          : undefined
      }
      swapDisabled={!result?.ok}
      onFileText={(text) => setInput(text)}
      accept={lang === "html" ? ".html,.htm,.txt" : ".css,.txt"}
      downloadFilename={`output.${lang}`}
      downloadMimeType={lang === "html" ? "text/html" : "text/css"}
      showStats
      showDelta
      error={result && !result.ok ? result.error : null}
      statusText={result?.ok ? result.meta?.statusNote ?? null : "Ready"}
    />
  );
}
