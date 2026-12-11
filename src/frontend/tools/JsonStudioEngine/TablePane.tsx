"use client";

import { useMemo, useState } from "react";
import { DownloadButton, WorkbenchPane } from "@frontend/workspace";
import { Button } from "@frontend/components/Button";
import { extractJsonTable, tableToCsv } from "@backend/processors/json";

const TABLE_PAGE_SIZE = 100;

export function TablePane({ data, hasError }: { data: unknown; hasError: boolean }) {
  const [page, setPage] = useState(0);
  const table = useMemo(
    () => (data !== undefined && !hasError ? extractJsonTable(data) : null),
    [data, hasError]
  );
  const csvText = useMemo(() => (table ? tableToCsv(table) : ""), [table]);

  const totalPages = table ? Math.max(1, Math.ceil(table.rows.length / TABLE_PAGE_SIZE)) : 1;
  const safePage = Math.min(page, totalPages - 1);
  const startIdx = safePage * TABLE_PAGE_SIZE;
  const pageRows = table ? table.rows.slice(startIdx, startIdx + TABLE_PAGE_SIZE) : [];

  return (
    <WorkbenchPane
      title="Table Preview"
      badge={table ? `${table.rowCount} rows · ${table.headers.length} cols` : undefined}
      copyValue={csvText}
      actions={
        <DownloadButton
          value={csvText}
          filename="data.csv"
          mimeType="text/csv;charset=utf-8"
          label="CSV"
          disabled={!csvText}
        />
      }
    >
      {!table ? (
        <div className="p-4 text-[13px] text-[var(--ink-3)]">
          Provide valid JSON to inspect it as a table.
        </div>
      ) : (
        <>
          <div className="max-h-[420px] flex-1 overflow-auto">
            <table className="w-full border-collapse text-left font-mono text-[12px]">
              <thead className="sticky top-0 bg-[var(--surface-2)]">
                <tr className="border-b border-[var(--edge)]">
                  <th scope="col" className="w-10 px-3 py-2 text-[11px] font-bold text-[var(--ink-3)]">
                    #
                  </th>
                  {table.headers.map((header) => (
                    <th
                      key={header}
                      scope="col"
                      className="px-3 py-2 text-[11.5px] font-bold text-[var(--ink)]"
                    >
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--line-soft)] bg-[var(--field)]">
                {pageRows.map((row, idx) => {
                  const rowNum = startIdx + idx + 1;
                  return (
                    <tr key={rowNum} className="hover:bg-[var(--hover)]">
                      <td className="px-3 py-2 tabular-nums text-[var(--ink-4)]">{rowNum}</td>
                      {row.map((cell, cellIdx) => (
                        <td
                          key={cellIdx}
                          className="max-w-[260px] truncate px-3 py-2 text-[var(--ink)]"
                          title={cell}
                        >
                          {cell === "" ? <span className="text-[var(--ink-4)]">—</span> : cell}
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {totalPages > 1 ? (
            <div className="flex items-center justify-between border-t border-[var(--edge)] bg-[var(--surface-2)] px-3 py-1.5 font-mono text-[11px] text-[var(--ink-3)]">
              <span>
                Rows {startIdx + 1}–{Math.min(startIdx + TABLE_PAGE_SIZE, table.rows.length)} of{" "}
                {table.rows.length}
              </span>
              <div className="flex items-center gap-1.5">
                <Button
                  size="sm"
                  variant="ghost"
                  disabled={safePage <= 0}
                  onClick={() => setPage((p) => Math.max(0, p - 1))}
                >
                  Prev
                </Button>
                <span>
                  {safePage + 1} / {totalPages}
                </span>
                <Button
                  size="sm"
                  variant="ghost"
                  disabled={safePage >= totalPages - 1}
                  onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                >
                  Next
                </Button>
              </div>
            </div>
          ) : null}
        </>
      )}
    </WorkbenchPane>
  );
}
