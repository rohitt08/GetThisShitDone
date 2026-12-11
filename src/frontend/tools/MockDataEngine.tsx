"use client";

import { Plus, Trash2 } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { GeneratorBuilderLayout, Input, Select } from "@frontend/workspace";
import { Button } from "@frontend/components/Button";
import { SegmentedControl, type SegmentOption } from "@frontend/components/Toggle";
import type { ToolEngineProps } from "@backend/catalog/types";
import {
  generateMockRecords,
  recordsToCsv,
  type MockFieldSpec,
  type MockFieldType,
} from "@backend/processors/mock-data";

const FIELD_TYPES: readonly MockFieldType[] = [
  "id", "uuid", "fullName", "email", "role", "company", "city", "country", "ipv4", "boolean", "amount", "isoDate",
];

const FORMAT_OPTIONS: readonly SegmentOption<"json" | "csv">[] = [
  { value: "json", label: "JSON" },
  { value: "csv", label: "CSV" },
];

export default function MockDataEngine({ preset }: ToolEngineProps) {
  const [format, setFormat] = useState<"json" | "csv">(() =>
    preset?.format === "csv" ? "csv" : "json"
  );
  const [rowCount, setRowCount] = useState(10);
  const [seed, setSeed] = useState(42);
  const [fields, setFields] = useState<MockFieldSpec[]>([
    { name: "id", type: "id" },
    { name: "fullName", type: "fullName" },
    { name: "email", type: "email" },
    { name: "role", type: "role" },
    { name: "createdAt", type: "isoDate" },
  ]);
  const [nonce, setNonce] = useState(0);

  const records = useMemo(
    () => generateMockRecords(fields, rowCount, seed + nonce),
    [fields, nonce, rowCount, seed]
  );

  const output = useMemo(
    () => (format === "csv" ? recordsToCsv(records) : JSON.stringify(records, null, 2)),
    [format, records]
  );

  const triggerNext = useCallback(() => setNonce((n) => n + 1), []);
  useEffect(() => {
    void seed;
  }, [seed]);

  return (
    <GeneratorBuilderLayout
      controlsTitle="Schema & Rows"
      presets={<SegmentedControl ariaLabel="Output format" options={FORMAT_OPTIONS} value={format} onChange={setFormat} />}
      controls={
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label htmlFor="mock-rows" className="text-[12px] font-semibold">Rows</label>
              <Input id="mock-rows" type="number" min={1} max={500} value={String(rowCount)} onChange={(e) => setRowCount(Number(e.target.value) || 10)} />
            </div>
            <div>
              <label htmlFor="mock-seed" className="text-[12px] font-semibold">Seed</label>
              <Input id="mock-seed" type="number" value={String(seed)} onChange={(e) => setSeed(Number(e.target.value) || 1)} />
            </div>
          </div>

          <div className="space-y-1.5">
            {fields.map((f, idx) => (
              <div key={idx} className="flex items-center gap-1.5">
                <Input
                  aria-label={`Field name ${idx + 1}`}
                  monospace
                  value={f.name}
                  onChange={(e) => {
                    const next = [...fields];
                    next[idx] = { ...f, name: e.target.value };
                    setFields(next);
                  }}
                />
                <Select
                  aria-label={`Field type ${idx + 1}`}
                  value={f.type}
                  onChange={(e) => {
                    const next = [...fields];
                    next[idx] = { ...f, type: e.target.value as MockFieldType };
                    setFields(next);
                  }}
                >
                  {FIELD_TYPES.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </Select>
                <Button size="icon" variant="ghost" aria-label="Remove field" onClick={() => setFields(fields.filter((_, i) => i !== idx))}>
                  <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                </Button>
              </div>
            ))}
            <Button size="sm" variant="secondary" onClick={() => setFields([...fields, { name: `col_${fields.length + 1}`, type: "company" }])}>
              <Plus className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              Add Field
            </Button>
          </div>
        </div>
      }
      onGenerate={triggerNext}
      generateLabel="Regenerate Data"
      outputTitle={`Mock ${format.toUpperCase()} Output`}
      outputBadge={`${records.length} records`}
      items={[{ id: "mock", value: output }]}
      copyAllValue={output}
      downloadValue={output}
      downloadFilename={format === "csv" ? "mock-data.csv" : "mock-data.json"}
      downloadMimeType={format === "csv" ? "text/csv" : "application/json"}
      statusText={`Generated ${records.length} deterministic rows`}
    />
  );
}
