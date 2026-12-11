"use client";

import { useMemo, useState } from "react";
import { DualPaneLayout } from "@frontend/workspace";
import { Input, Select } from "@frontend/components/Input";
import { Checkbox, SegmentedControl, type SegmentOption } from "@frontend/components/Toggle";
import type { ToolEngineProps } from "@backend/catalog/types";
import {
  buildSqlInClause,
  convertDataToSql,
  type SqlGenMode,
  type SqlIdentifierDialect,
  type SqlSourceFormat,
} from "@backend/processors/sql-tools";

const MODE_OPTIONS: readonly SegmentOption<SqlGenMode>[] = [
  { value: "insert", label: "INSERT Generator" },
  { value: "in", label: "IN Clause" },
];

const SOURCE_OPTIONS: readonly SegmentOption<SqlSourceFormat>[] = [
  { value: "csv", label: "CSV" },
  { value: "json", label: "JSON" },
];

const SAMPLE_CSV = `id,name,email,active
1,Ada Lovelace,ada@example.com,true
2,Grace Hopper,grace@navy.mil,true
3,Alan Turing,alan@bletchley.org,false`;

const SAMPLE_JSON = JSON.stringify(
  [
    { id: 1, name: "Ada Lovelace", email: "ada@example.com", active: true },
    { id: 2, name: "Grace Hopper", email: "grace@navy.mil", active: true },
  ],
  null,
  2
);

const SAMPLE_IN = `1001\n1002\n1003\n1002\n1004`;

export default function SqlToolsEngine({ preset, initialText }: ToolEngineProps) {
  const [mode, setMode] = useState<SqlGenMode>(() =>
    preset?.mode === "in" ? "in" : "insert"
  );
  const [source, setSource] = useState<SqlSourceFormat>(() =>
    preset?.from === "json" ? "json" : "csv"
  );
  const [tableName, setTableName] = useState("users");
  const [dialect, setDialect] = useState<SqlIdentifierDialect>("ansi");
  const [includeCreateTable, setIncludeCreateTable] = useState(false);
  const [batchInsert, setBatchInsert] = useState(true);

  const [inCol, setInCol] = useState("user_id");
  const [quoteMode, setQuoteMode] = useState<"auto" | "string" | "number">("auto");
  const [deduplicate, setDeduplicate] = useState(true);
  const [sortValues, setSortValues] = useState(false);

  const [input, setInput] = useState<string>(() => initialText ?? "");

  const result = useMemo(() => {
    if (!input.trim()) return null;
    if (mode === "in") {
      return buildSqlInClause(input, {
        columnName: inCol,
        quoteMode,
        deduplicate,
        sort: sortValues,
      });
    }
    return convertDataToSql(input, {
      source,
      tableName,
      dialect,
      includeCreateTable,
      batchInsert,
    });
  }, [batchInsert, deduplicate, dialect, inCol, includeCreateTable, input, mode, quoteMode, sortValues, source, tableName]);

  const controls = (
    <div className="flex flex-wrap items-center gap-2">
      <SegmentedControl ariaLabel="SQL tool mode" options={MODE_OPTIONS} value={mode} onChange={setMode} />
      {mode === "insert" ? (
        <>
          <SegmentedControl ariaLabel="Input format" options={SOURCE_OPTIONS} value={source} onChange={setSource} />
          <Input
            aria-label="Table name"
            value={tableName}
            onChange={(e) => setTableName(e.target.value)}
            placeholder="Table name"
            className="h-8 w-32 text-[12px]"
          />
          <Select
            aria-label="Identifier style"
            value={dialect}
            onChange={(e) => setDialect(e.target.value as SqlIdentifierDialect)}
            className="h-8 w-32 text-[12px]"
          >
            <option value="ansi">Postgres / ANSI</option>
            <option value="mysql">MySQL (`id`)</option>
            <option value="tsql">SQL Server [id]</option>
          </Select>
          <Checkbox
            checked={includeCreateTable}
            onCheckedChange={setIncludeCreateTable}
            label="CREATE TABLE"
          />
          <Checkbox checked={batchInsert} onCheckedChange={setBatchInsert} label="Batch VALUES" />
        </>
      ) : (
        <>
          <Input
            aria-label="Column name"
            value={inCol}
            onChange={(e) => setInCol(e.target.value)}
            placeholder="Column"
            className="h-8 w-28 text-[12px]"
          />
          <Select
            aria-label="Value quoting"
            value={quoteMode}
            onChange={(e) => setQuoteMode(e.target.value as "auto" | "string" | "number")}
            className="h-8 w-28 text-[12px]"
          >
            <option value="auto">Auto quote</option>
            <option value="string">Always text</option>
            <option value="number">Numeric</option>
          </Select>
          <Checkbox checked={deduplicate} onCheckedChange={setDeduplicate} label="Unique" />
          <Checkbox checked={sortValues} onCheckedChange={setSortValues} label="Sort" />
        </>
      )}
    </div>
  );

  const handleSample = () => {
    if (mode === "in") setInput(SAMPLE_IN);
    else setInput(source === "json" ? SAMPLE_JSON : SAMPLE_CSV);
  };

  return (
    <DualPaneLayout
      inputValue={input}
      onInputChange={setInput}
      outputValue={result?.ok ? result.data : ""}
      inputLabel={mode === "in" ? "Values (one per line or comma-separated)" : `${source.toUpperCase()} Input`}
      outputLabel="Generated SQL"
      controls={controls}
      onSample={handleSample}
      onClear={() => setInput("")}
      onFileText={(text) => setInput(text)}
      accept={source === "json" ? ".json,.txt" : ".csv,.txt"}
      downloadFilename={mode === "in" ? "in-clause.sql" : `${tableName || "records"}.sql`}
      downloadMimeType="application/sql"
      showStats
      error={result && !result.ok ? result.error : null}
      statusText={result?.ok ? result.meta?.statusNote ?? null : "Ready"}
    />
  );
}
