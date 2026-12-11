"use client";

import { useMemo, useState } from "react";
import { InspectorMetricGrid, InspectorSection, InspectorValidatorLayout, Textarea } from "@frontend/workspace";
import type { ToolEngineProps } from "@backend/catalog/types";
import { analyzeTextStats } from "@backend/processors/text-tools";

function formatDur(sec: number): string {
  if (sec < 60) return `${sec}s`;
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return s ? `${m}m ${s}s` : `${m}m`;
}

export default function TextAnalyzerEngine({ initialText }: ToolEngineProps) {
  const [text, setText] = useState<string>(() => initialText ?? "");
  const stats = useMemo(() => analyzeTextStats(text), [text]);

  return (
    <InspectorValidatorLayout
      inputSection={
        <Textarea
          aria-label="Text to analyze"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Paste or type articles, essays, tweets, or code to count words and reading time..."
          className="min-h-[190px]"
        />
      }
      onSample={() =>
        setText(
          "GetThisShitDone runs 548 utility tools directly in your browser without server uploads.\n\nWriters, developers, and designers save hours every week when formatting, counting words, converting data, and editing PDFs offline."
        )
      }
      onClear={() => setText("")}
      copyValue={`Words: ${stats.words}\nCharacters: ${stats.characters}\nReading time: ${formatDur(stats.readingSeconds)}`}
      statusText={`${stats.words} words · ${stats.characters} chars`}
    >
      <InspectorMetricGrid
        metrics={[
          { label: "Words", value: stats.words },
          { label: "Characters", value: stats.characters },
          { label: "Chars (no spaces)", value: stats.charactersNoSpaces },
          { label: "Reading Time", value: formatDur(stats.readingSeconds), monospace: false },
          { label: "Speaking Time", value: formatDur(stats.speakingSeconds), monospace: false },
          { label: "Sentences", value: stats.sentences },
          { label: "Paragraphs", value: stats.paragraphs },
          { label: "Lines", value: stats.lines },
        ]}
      />
      {stats.topWords.length > 0 ? (
        <InspectorSection title="Top Word Frequencies">
          <div className="flex flex-wrap gap-2">
            {stats.topWords.map((w) => (
              <span key={w.word} className="rounded-[var(--r)] border border-[var(--edge)] bg-[var(--surface-2)] px-2.5 py-1 text-[12px] font-semibold">
                {w.word} <span className="font-mono text-[var(--ink-3)]">({w.count})</span>
              </span>
            ))}
          </div>
        </InspectorSection>
      ) : null}
    </InspectorValidatorLayout>
  );
}
