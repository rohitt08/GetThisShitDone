"use client";

import { useMemo, useState } from "react";
import { Input, InspectorSection, InspectorValidatorLayout, SegmentedControl, Textarea } from "@frontend/workspace";
import type { ToolEngineProps } from "@backend/catalog/types";

export default function TextRepeatsEngine({ preset, initialText }: ToolEngineProps) {
  const [mode, setMode] = useState<"words" | "phrases">(() =>
    preset?.mode === "phrases" ? "phrases" : "words"
  );
  const [ngramLen, setNgramLen] = useState(3);
  const [text, setText] = useState<string>(() => initialText ?? "");

  const analysis = useMemo(() => {
    const cleanWords = text
      .toLowerCase()
      .replace(/[^a-z0-9\s'-]/g, " ")
      .split(/\s+/)
      .filter(Boolean);

    const freq = new Map<string, number>();
    if (mode === "words") {
      for (const w of cleanWords) freq.set(w, (freq.get(w) ?? 0) + 1);
    } else {
      const k = Math.max(2, Math.min(6, ngramLen));
      for (let i = 0; i <= cleanWords.length - k; i++) {
        const phrase = cleanWords.slice(i, i + k).join(" ");
        freq.set(phrase, (freq.get(phrase) ?? 0) + 1);
      }
    }

    const repeats = Array.from(freq.entries())
      .filter(([, count]) => count > 1)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 60)
      .map(([item, count]) => ({ item, count }));

    return { repeats, totalTokens: cleanWords.length };
  }, [mode, ngramLen, text]);

  return (
    <InspectorValidatorLayout
      controls={
        <div className="flex flex-wrap items-center gap-2">
          <SegmentedControl
            ariaLabel="Repeat detection mode"
            options={[{ value: "words", label: "Repeated Words" }, { value: "phrases", label: "Repeated Phrases" }]}
            value={mode}
            onChange={setMode}
          />
          {mode === "phrases" ? (
            <Input
              aria-label="Phrase word length"
              type="number"
              min={2}
              max={6}
              value={String(ngramLen)}
              onChange={(e) => setNgramLen(Number(e.target.value) || 3)}
              className="h-8 w-24 text-[12px]"
            />
          ) : null}
        </div>
      }
      inputSection={
        <Textarea
          aria-label="Source text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Paste writing to find overused duplicate words or repeated phrases..."
          className="min-h-[160px]"
        />
      }
      onSample={() =>
        setText(
          "Local tools make local workflows fast. Fast tools mean local privacy never slows down local teams. Local tools run offline."
        )
      }
      onClear={() => setText("")}
      copyValue={analysis.repeats.map((r) => `${r.item}: ${r.count}`).join("\n")}
      statusText={`${analysis.repeats.length} repeated ${mode}`}
    >
      <InspectorSection title={`Repeated ${mode === "words" ? "Words" : `${ngramLen}-Word Phrases`}`} badge={`${analysis.repeats.length}`}>
        {analysis.repeats.length === 0 ? (
          <p className="text-[12.5px] text-[var(--ink-3)]">No repeated entries found yet.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {analysis.repeats.map((r) => (
              <span key={r.item} className="rounded-[var(--r)] border border-[var(--edge)] bg-[var(--surface-2)] px-2.5 py-1 text-[12.5px] font-semibold">
                {r.item} <span className="ml-1 font-mono text-[var(--ink-3)]">×{r.count}</span>
              </span>
            ))}
          </div>
        )}
      </InspectorSection>
    </InspectorValidatorLayout>
  );
}
