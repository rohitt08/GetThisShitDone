"use client";

import { CheckCircle2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { DualPaneLayout, readFileAsText } from "@frontend/workspace";
import { Select, Textarea } from "@frontend/components/Input";
import { SegmentedControl, type SegmentOption } from "@frontend/components/Toggle";
import type { ToolEngineProps } from "@backend/catalog/types";
import { formatXml, type XmlIndent, type XmlMode } from "@backend/processors/xml-formatter";

const MODE_OPTIONS: readonly SegmentOption<XmlMode>[] = [
  { value: "format", label: "Format" },
  { value: "minify", label: "Minify" },
  { value: "validate", label: "Validate" },
];

const SAMPLE_XML = `<?xml version="1.0" encoding="UTF-8"?>
<catalog env="local">
  <!-- Core developer utilities -->
  <tool id="xml-formatter" category="developer">
    <name>XML Formatter</name>
    <script><![CDATA[if (a < b && b > 0) return true;]]></script>
  </tool>
</catalog>`;

function resolveInitialMode(preset?: Record<string, string | number | boolean>): XmlMode {
  const m = preset?.mode;
  if (m === "format" || m === "minify" || m === "validate") return m;
  return "format";
}

export default function XmlFormatterEngine({
  preset,
  initialFiles,
  initialText,
}: ToolEngineProps) {
  const [mode, setMode] = useState<XmlMode>(() => resolveInitialMode(preset));
  const [input, setInput] = useState<string>(() => initialText ?? "");
  const [indent, setIndent] = useState<XmlIndent>(2);

  useEffect(() => {
    const file = initialFiles?.[0];
    if (!file) return;
    let active = true;
    void readFileAsText(file).then((text) => {
      if (active) setInput(text);
    });
    return () => {
      active = false;
    };
  }, [initialFiles]);

  const result = useMemo(() => {
    if (!input.trim()) return null;
    return formatXml(input, { mode, indent });
  }, [indent, input, mode]);

  const output = result?.ok ? result.data : "";
  const error = result && !result.ok ? result.error : null;
  const meta = result?.ok ? result.meta : undefined;

  return (
    <DualPaneLayout
      inputValue={input}
      onInputChange={setInput}
      outputValue={output}
      inputLabel="XML Input"
      outputLabel={mode === "validate" ? "Validation Report" : "XML Output"}
      inputPlaceholder="Paste XML, RSS, SVG, or plist document here…"
      outputPlaceholder="Formatted XML will appear here…"
      onSample={() => setInput(SAMPLE_XML)}
      onClear={() => setInput("")}
      onFileText={(text) => setInput(text)}
      accept=".xml,.svg,.rss,.plist,.xsd,.txt"
      downloadFilename={mode === "minify" ? "minified.xml" : "formatted.xml"}
      downloadMimeType="application/xml;charset=utf-8"
      error={error}
      showDelta={mode === "minify"}
      statusText={
        meta
          ? `Valid XML · <${meta.rootTag}> · ${meta.elementCount} elements · ${meta.attributeCount} attrs`
          : undefined
      }
      controls={
        <div className="flex flex-wrap items-center gap-3">
          <SegmentedControl
            aria-label="XML mode"
            value={mode}
            onChange={setMode}
            options={MODE_OPTIONS}
          />
          {mode !== "minify" ? (
            <div className="w-28">
              <Select
                aria-label="Indentation"
                value={String(indent)}
                onChange={(e) => {
                  const v = e.target.value;
                  setIndent(v === "tab" ? "tab" : v === "4" ? 4 : 2);
                }}
              >
                <option value="2">2 spaces</option>
                <option value="4">4 spaces</option>
                <option value="tab">Tab</option>
              </Select>
            </div>
          ) : null}
        </div>
      }
      renderOutput={
        mode === "validate"
          ? () => (
              <div className="flex flex-1 flex-col gap-3 p-3.5">
                {meta ? (
                  <div className="card-flat flex flex-wrap items-center justify-between gap-2 bg-[var(--success-soft)] px-3.5 py-2.5">
                    <div className="flex items-center gap-2 text-[13px] font-bold text-[var(--success)]">
                      <CheckCircle2 className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                      <span>Well-formed XML document</span>
                    </div>
                    <span className="font-mono text-[11.5px] text-[var(--ink-2)]">
                      &lt;{meta.rootTag}&gt; · {meta.elementCount} elements · {meta.attributeCount} attrs · {meta.cdataCount} CDATA
                    </span>
                  </div>
                ) : null}
                <Textarea
                  aria-label="Validated XML Output"
                  monospace
                  readOnly
                  value={output}
                  placeholder="Enter XML on the left to validate well-formedness…"
                  spellCheck={false}
                  className="min-h-[220px] flex-1 rounded-[var(--r)]"
                />
              </div>
            )
          : undefined
      }
    />
  );
}
