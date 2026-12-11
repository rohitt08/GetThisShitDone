"use client";

import { useEffect, useMemo, useState } from "react";
import { readFileAsText, Select, Textarea, WorkbenchPane, WorkbenchStudioLayout } from "@frontend/workspace";
import { Button } from "@frontend/components/Button";
import type { ToolEngineProps } from "@backend/catalog/types";
import { stringifyCsvRows } from "@backend/processors/csv-tools";
import { parseCsvRows } from "@backend/processors/sql-tools";

type CsvTab = "table" | "columns" | "chart" | "raw";

const SAMPLE_CSV = `month,category,revenue,orders,rating
2026-01,Developer,4200,140,4.8
2026-02,Developer,5150,172,4.9
2026-03,PDF,6400,210,4.7
2026-04,Images,7900,265,4.9
2026-05,Utilities,8850,310,4.8`;

export default function CsvStudioEngine({ preset, initialFiles, initialText }: ToolEngineProps) {
  const initTab: CsvTab =
    preset?.tab === "columns" || preset?.tab === "chart" ? (preset.tab as CsvTab) : "table";

  const [tab, setTab] = useState<CsvTab>(initTab);
  const [csv, setCsv] = useState<string>(() => initialText ?? SAMPLE_CSV);
  const [search, setSearch] = useState("");
  const [sortCol, setSortCol] = useState<number | null>(null);
  const [sortAsc, setSortAsc] = useState(true);
  const [chartColIdx, setChartColIdx] = useState(2);

  useEffect(() => {
    const f = initialFiles?.[0];
    if (!f) return;
    let active = true;
    void readFileAsText(f).then((t) => {
      if (active) setCsv(t);
    });
    return () => {
      active = false;
    };
  }, [initialFiles]);

  const parsed = useMemo(() => parseCsvRows(csv), [csv]);
  const headers = useMemo(() => parsed[0] ?? [], [parsed]);
  const dataRows = useMemo(() => parsed.slice(1), [parsed]);

  const visibleRows = useMemo(() => {
    const filtered = search.trim()
      ? dataRows.filter((r) => r.some((cell) => cell.toLowerCase().includes(search.toLowerCase())))
      : dataRows;
    if (sortCol === null) return filtered;
    return [...filtered].sort((a, b) => {
      const av = a[sortCol] ?? "";
      const bv = b[sortCol] ?? "";
      const cmp = av.localeCompare(bv, undefined, { numeric: true });
      return sortAsc ? cmp : -cmp;
    });
  }, [dataRows, search, sortAsc, sortCol]);

  const columnStats = useMemo(
    () =>
      headers.map((h, colIdx) => {
        const vals = dataRows.map((r) => r[colIdx] ?? "");
        const missing = vals.filter((v) => v.trim() === "").length;
        const nonEmpty = vals.filter((v) => v.trim() !== "");
        const unique = new Set(nonEmpty).size;
        const numCount = nonEmpty.filter((v) => /^-?\d+(\.\d+)?$/.test(v.trim())).length;
        return {
          name: h,
          missing,
          unique,
          type: numCount === nonEmpty.length && nonEmpty.length > 0 ? "number" : "text",
        };
      }),
    [dataRows, headers]
  );

  const handleCleanTrim = () => {
    const trimmed = parsed.map((row) => row.map((c) => c.trim()));
    setCsv(stringifyCsvRows(trimmed));
  };

  const handleDedupe = () => {
    if (parsed.length <= 1) return;
    const seen = new Set<string>();
    const kept: string[][] = [headers];
    for (const r of dataRows) {
      const key = JSON.stringify(r);
      if (!seen.has(key)) {
        seen.add(key);
        kept.push(r);
      }
    }
    setCsv(stringifyCsvRows(kept));
  };

  const chartSeries = useMemo(() => {
    const col = Math.min(chartColIdx, Math.max(0, headers.length - 1));
    return dataRows.slice(0, 24).map((r, i) => ({
      label: r[0] ?? `Row ${i + 1}`,
      value: Number(r[col]) || 0,
    }));
  }, [chartColIdx, dataRows, headers.length]);

  const maxChartVal = Math.max(1, ...chartSeries.map((c) => Math.abs(c.value)));

  return (
    <WorkbenchStudioLayout
      tabs={[
        { value: "table", label: "Table" },
        { value: "columns", label: "Columns & Clean" },
        { value: "chart", label: "Chart" },
        { value: "raw", label: "Raw CSV" },
      ]}
      activeTab={tab}
      onTabChange={setTab}
      toolbar={
        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm" variant="secondary" onClick={handleCleanTrim}>Trim cells</Button>
          <Button size="sm" variant="secondary" onClick={handleDedupe}>Remove duplicates</Button>
          <Button size="sm" variant="secondary" onClick={() => setCsv(SAMPLE_CSV)}>Sample</Button>
        </div>
      }
      copyValue={csv}
      downloadValue={csv}
      downloadFilename="dataset.csv"
      downloadMimeType="text/csv"
      statusText={`${dataRows.length} rows × ${headers.length} columns`}
    >
      {tab === "table" ? (
        <WorkbenchPane
          title="Interactive Data Table"
          badge={`${visibleRows.length} shown`}
          actions={
            <input
              aria-label="Filter CSV rows"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter rows..."
              className="field h-7 w-44 px-2 text-[12px]"
            />
          }
        >
          <div className="max-h-[420px] overflow-auto">
            <table className="w-full text-left text-[12.5px]">
              <thead className="sticky top-0 border-b border-[var(--edge)] bg-[var(--surface-2)]">
                <tr>
                  {headers.map((h, i) => (
                    <th key={`${h}-${i}`} className="px-3 py-2 font-bold">
                      <button
                        type="button"
                        onClick={() => {
                          if (sortCol === i) setSortAsc((a) => !a);
                          else { setSortCol(i); setSortAsc(true); }
                        }}
                        className="flex items-center gap-1 hover:underline"
                      >
                        {h} {sortCol === i ? (sortAsc ? "▲" : "▼") : ""}
                      </button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--line-soft)] font-mono">
                {visibleRows.slice(0, 200).map((r, rIdx) => (
                  <tr key={rIdx} className="hover:bg-[var(--hover)]">
                    {headers.map((_, cIdx) => (
                      <td key={cIdx} className="px-3 py-1.5">{r[cIdx] ?? ""}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </WorkbenchPane>
      ) : null}

      {tab === "columns" ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {columnStats.map((col) => (
            <div key={col.name} className="card p-4">
              <div className="flex items-center justify-between">
                <p className="font-mono text-[13.5px] font-bold">{col.name}</p>
                <span className="rounded bg-[var(--surface-2)] px-1.5 py-0.5 font-mono text-[11px]">{col.type}</span>
              </div>
              <p className="mt-2 text-[12px] text-[var(--ink-2)]">
                Unique: <strong>{col.unique}</strong> · Missing: <strong>{col.missing}</strong>
              </p>
            </div>
          ))}
        </div>
      ) : null}

      {tab === "chart" ? (
        <WorkbenchPane
          title="Column Bar Chart"
          actions={
            <Select
              aria-label="Metric column"
              value={String(chartColIdx)}
              onChange={(e) => setChartColIdx(Number(e.target.value) || 0)}
              className="h-7 w-40 text-[12px]"
            >
              {headers.map((h, i) => (
                <option key={h} value={String(i)}>{h}</option>
              ))}
            </Select>
          }
        >
          <div className="space-y-2 p-4">
            {chartSeries.map((pt, i) => (
              <div key={`${pt.label}-${i}`} className="flex items-center gap-3 text-[12px]">
                <span className="w-28 truncate font-mono text-[var(--ink-2)]">{pt.label}</span>
                <div className="flex-1 rounded-[4px] bg-[var(--surface-2)] p-0.5">
                  <div
                    className="h-5 rounded-[var(--r-xs)] bg-[var(--accent)] transition-colors"
                    style={{ width: `${Math.max(2, (Math.abs(pt.value) / maxChartVal) * 100)}%` }}
                  />
                </div>
                <span className="w-20 text-end font-mono font-bold tabular-nums">{pt.value}</span>
              </div>
            ))}
          </div>
        </WorkbenchPane>
      ) : null}

      {tab === "raw" ? (
        <WorkbenchPane title="Raw CSV Editor" copyValue={csv}>
          <Textarea
            aria-label="CSV raw text"
            monospace
            value={csv}
            onChange={(e) => setCsv(e.target.value)}
            className="min-h-[340px] rounded-none border-0 shadow-none"
          />
        </WorkbenchPane>
      ) : null}
    </WorkbenchStudioLayout>
  );
}
