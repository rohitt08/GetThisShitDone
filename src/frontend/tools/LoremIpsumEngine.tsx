"use client";

import { useMemo, useState } from "react";
import { GeneratorBuilderLayout, Input, Select } from "@frontend/workspace";
import { generateLoremText } from "@backend/processors/text-tools";

export default function LoremIpsumEngine() {
  const [unit, setUnit] = useState<"paragraphs" | "sentences" | "words">("paragraphs");
  const [count, setCount] = useState(3);
  const [asHtml, setAsHtml] = useState(false);

  const output = useMemo(() => {
    const raw = generateLoremText(unit, count);
    if (!asHtml || unit !== "paragraphs") return raw;
    return raw.split("\n\n").map((p) => `<p>${p}</p>`).join("\n");
  }, [asHtml, count, unit]);

  return (
    <GeneratorBuilderLayout
      controlsTitle="Placeholder Text Options"
      controls={
        <div className="space-y-3">
          <div>
            <label htmlFor="lorem-unit" className="text-[12px] font-semibold">Unit</label>
            <Select id="lorem-unit" value={unit} onChange={(e) => setUnit(e.target.value as "paragraphs" | "sentences" | "words")}>
              <option value="paragraphs">Paragraphs</option>
              <option value="sentences">Sentences</option>
              <option value="words">Words</option>
            </Select>
          </div>
          <div>
            <label htmlFor="lorem-count" className="text-[12px] font-semibold">Count</label>
            <Input id="lorem-count" type="number" min={1} max={50} value={String(count)} onChange={(e) => setCount(Math.max(1, Number(e.target.value) || 3))} />
          </div>
          <label className="flex items-center gap-2 text-[12.5px] font-semibold">
            <input type="checkbox" checked={asHtml} onChange={(e) => setAsHtml(e.target.checked)} />
            Wrap paragraphs in &lt;p&gt; tags
          </label>
        </div>
      }
      outputTitle="Generated Copy"
      outputBadge={`${count} ${unit}`}
      items={[{ id: "lorem", value: output }]}
      copyAllValue={output}
      downloadValue={output}
      downloadFilename="placeholder.txt"
      statusText={`Generated ${count} ${unit}`}
    />
  );
}
