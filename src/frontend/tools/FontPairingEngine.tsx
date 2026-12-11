"use client";

import { useState } from "react";
import { CopyButton, Textarea, ToolActionBar, ToolPage, useSyncToolStatus } from "@frontend/workspace";
import { Chip } from "@frontend/components/Toggle";

const PAIRINGS = [
  { id: "editorial", label: "Editorial Paper", heading: "Georgia, 'Times New Roman', serif", body: "system-ui, -apple-system, 'Segoe UI', sans-serif", mono: "'JetBrains Mono', ui-monospace, monospace" },
  { id: "modern", label: "Clean Geometric", heading: "'Inter Variable', system-ui, sans-serif", body: "system-ui, -apple-system, sans-serif", mono: "ui-monospace, SFMono-Regular, Menlo, monospace" },
  { id: "brutal", label: "Swiss Monospace", heading: "ui-monospace, 'SF Mono', Menlo, monospace", body: "system-ui, -apple-system, sans-serif", mono: "ui-monospace, Menlo, monospace" },
  { id: "classic", label: "Humanist Slab", heading: "Palatino, 'Book Antiqua', serif", body: "Verdana, Geneva, sans-serif", mono: "Consolas, ui-monospace, monospace" },
] as const;

export default function FontPairingEngine() {
  const [activeId, setActiveId] = useState<string>("editorial");
  const pair = PAIRINGS.find((p) => p.id === activeId) ?? PAIRINGS[0]!;
  const cssSnippet = `:root {\n  --font-heading: ${pair.heading};\n  --font-body: ${pair.body};\n  --font-mono: ${pair.mono};\n}`;

  useSyncToolStatus(`Preset: ${pair.label}`, null, false);

  return (
    <ToolPage wide>
      <ToolActionBar>
        <div className="flex flex-wrap gap-1.5">
          {PAIRINGS.map((p) => (
            <Chip key={p.id} active={p.id === activeId} onClick={() => setActiveId(p.id)}>
              {p.label}
            </Chip>
          ))}
        </div>
        <CopyButton value={cssSnippet} label="Copy CSS Variables" />
      </ToolActionBar>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="card space-y-4 p-6 lg:col-span-7">
          <h2 style={{ fontFamily: pair.heading }} className="text-[34px] font-extrabold leading-tight tracking-tight text-[var(--ink)]">
            Designing software that respects users.
          </h2>
          <p style={{ fontFamily: pair.body }} className="text-[16px] leading-relaxed text-[var(--ink-2)]">
            Great typography balances strong visual hierarchy in display headlines with effortless line-height and scannable contrast in body copy. Everything in this specimen preview renders natively with crisp system font stacks.
          </p>
          <pre style={{ fontFamily: pair.mono }} className="rounded-[var(--r)] border border-[var(--edge)] bg-[var(--surface-2)] p-3 text-[13px]">
            {`const localFirst = true; // Fast & private`}
          </pre>
        </div>

        <div className="card p-4 lg:col-span-5">
          <p className="label mb-2">CSS Token Output</p>
          <Textarea aria-label="Font pairing CSS variables" readOnly monospace value={cssSnippet} className="min-h-[210px]" />
        </div>
      </div>
    </ToolPage>
  );
}
