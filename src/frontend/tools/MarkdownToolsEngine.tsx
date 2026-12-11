"use client";

import { useMemo, useState } from "react";
import { DualPaneLayout, SegmentedControl } from "@frontend/workspace";
import type { ToolEngineProps } from "@backend/catalog/types";
import {
  extractMarkdownLinks,
  extractMarkdownToc,
  htmlToMarkdownText,
  markdownToSafeHtml,
} from "@backend/processors/markdown-tools";

type MdToolMode = "to-html" | "from-html" | "toc" | "links" | "format";

const SAMPLE_MD = `# GetThisShitDone Documentation\n\n## Getting Started\nVisit [GetThisShitDone](https://getthisshitdone.com) or check [Developer Tools](/developer/).\n\n### Privacy\n- Zero uploads\n- 100% offline`;
const SAMPLE_HTML = `<h1>GetThisShitDone Export</h1><p>This is <strong>bold</strong> and <a href="https://getthisshitdone.com">linked</a>.</p><ul><li>Item one</li><li>Item two</li></ul>`;

export default function MarkdownToolsEngine({ preset, initialText }: ToolEngineProps) {
  const initMode: MdToolMode =
    preset?.mode === "from-html" ||
    preset?.mode === "toc" ||
    preset?.mode === "links" ||
    preset?.mode === "format"
      ? (preset.mode as MdToolMode)
      : "to-html";

  const [mode, setMode] = useState<MdToolMode>(initMode);
  const [input, setInput] = useState<string>(() => initialText ?? "");

  const output = useMemo(() => {
    if (!input.trim()) return "";
    if (mode === "to-html") return markdownToSafeHtml(input);
    if (mode === "from-html") return htmlToMarkdownText(input);
    if (mode === "toc") return extractMarkdownToc(input);
    if (mode === "links") {
      return extractMarkdownLinks(input).map((l) => `${l.label} -> ${l.url}`).join("\n");
    }
    return input
      .split(/\r?\n/)
      .map((l) => l.trimEnd().replace(/^(#{1,6})([^#\s])/, "$1 $2"))
      .join("\n")
      .replace(/\n{3,}/g, "\n\n");
  }, [input, mode]);

  return (
    <DualPaneLayout
      inputValue={input}
      onInputChange={setInput}
      outputValue={output}
      inputLabel={mode === "from-html" ? "HTML Input" : "Markdown Input"}
      outputLabel={mode === "to-html" ? "HTML Output" : mode === "toc" ? "Table of Contents" : mode === "links" ? "Extracted Links" : "Markdown Output"}
      controls={
        <SegmentedControl
          ariaLabel="Markdown conversion"
          options={[
            { value: "to-html", label: "MD -> HTML" },
            { value: "from-html", label: "HTML -> MD" },
            { value: "toc", label: "Extract TOC" },
            { value: "links", label: "Links" },
            { value: "format", label: "Format" },
          ]}
          value={mode}
          onChange={setMode}
        />
      }
      onSample={() => setInput(mode === "from-html" ? SAMPLE_HTML : SAMPLE_MD)}
      onClear={() => setInput("")}
      downloadFilename={mode === "to-html" ? "converted.html" : "output.md"}
      showStats
      statusText={output ? `Mode: ${mode}` : "Ready"}
    />
  );
}
