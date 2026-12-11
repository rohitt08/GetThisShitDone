"use client";

import { useCallback, useEffect, useState } from "react";
import { Checkbox, GeneratorBuilderLayout, Input, Select } from "@frontend/workspace";
import type { ToolEngineProps } from "@backend/catalog/types";
import {
  DEFAULT_NANOID_ALPHABET,
  generateIdsBatch,
  type IdKind,
} from "@backend/processors/uuid";

export default function UuidGeneratorEngine({ preset }: ToolEngineProps) {
  const [kind, setKind] = useState<IdKind>(() =>
    preset?.kind === "nanoid" ? "nanoid" : "uuid-v4"
  );
  const [count, setCount] = useState(5);
  const [uppercase, setUppercase] = useState(false);
  const [noHyphens, setNoHyphens] = useState(false);
  const [nanoLen, setNanoLen] = useState(21);
  const [alphabet, setAlphabet] = useState(DEFAULT_NANOID_ALPHABET);
  const [ids, setIds] = useState<string[]>([]);

  const regenerate = useCallback(() => {
    setIds(
      generateIdsBatch(kind, count, {
        uppercase,
        noHyphens,
        nanoLength: nanoLen,
        nanoAlphabet: alphabet,
      })
    );
  }, [alphabet, count, kind, nanoLen, noHyphens, uppercase]);

  useEffect(() => {
    regenerate();
  }, [regenerate]);

  return (
    <GeneratorBuilderLayout
      controlsTitle="Identifier Settings"
      controls={
        <div className="space-y-3">
          <div>
            <label htmlFor="id-kind" className="text-[12px] font-semibold">Format</label>
            <Select id="id-kind" value={kind} onChange={(e) => setKind(e.target.value as IdKind)}>
              <option value="uuid-v4">UUID v4 (Random RFC 4122)</option>
              <option value="uuid-v7">UUID v7 (Time-ordered RFC 9562)</option>
              <option value="ulid">ULID (Lexicographically Sortable)</option>
              <option value="nanoid">NanoID (URL-safe compact)</option>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label htmlFor="id-count" className="text-[12px] font-semibold">Quantity</label>
              <Input id="id-count" type="number" min={1} max={100} value={String(count)} onChange={(e) => setCount(Number(e.target.value) || 5)} />
            </div>
            {kind === "nanoid" ? (
              <div>
                <label htmlFor="id-nanolen" className="text-[12px] font-semibold">Length</label>
                <Input id="id-nanolen" type="number" min={4} max={64} value={String(nanoLen)} onChange={(e) => setNanoLen(Number(e.target.value) || 21)} />
              </div>
            ) : null}
          </div>
          {kind === "nanoid" ? (
            <div>
              <label htmlFor="id-alpha" className="text-[12px] font-semibold">Alphabet</label>
              <Input id="id-alpha" monospace value={alphabet} onChange={(e) => setAlphabet(e.target.value)} />
            </div>
          ) : (
            <div className="flex flex-wrap gap-3">
              <Checkbox checked={uppercase} onCheckedChange={setUppercase} label="UPPERCASE" />
              <Checkbox checked={noHyphens} onCheckedChange={setNoHyphens} label="No hyphens" />
            </div>
          )}
        </div>
      }
      onGenerate={regenerate}
      generateLabel="Generate Batch"
      outputTitle="Generated IDs"
      outputBadge={`${ids.length} ${kind.toUpperCase()}`}
      items={ids.map((id, i) => ({ id: `${i}`, value: id }))}
      copyAllValue={ids.join("\n")}
      downloadValue={ids.join("\n")}
      downloadFilename={`${kind}.txt`}
      statusText={`Generated ${ids.length} cryptographically random IDs`}
    />
  );
}
