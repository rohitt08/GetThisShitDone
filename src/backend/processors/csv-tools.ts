import type { ToolResult } from "@backend/catalog/types";
import { parseCsvRows } from "./sql-tools";

export function stringifyCsvRows(rows: readonly string[][], delimiter = ","): string {
  return rows
    .map((row) =>
      row
        .map((cell) => {
          const val = String(cell ?? "");
          if (val.includes('"') || val.includes("\n") || val.includes("\r") || val.includes(delimiter)) {
            return `"${val.replace(/"/g, '""')}"`;
          }
          return val;
        })
        .join(delimiter)
    )
    .join("\n");
}

export function convertCsvDelimiter(
  input: string,
  fromDelim: string,
  toDelim: string
): ToolResult<{ text: string; rows: number; cols: number }> {
  if (!input.trim()) {
    return { ok: false, error: { title: "Empty delimited input", reason: "Paste CSV or TSV rows.", action: "Provide data or click Sample." } };
  }
  const rows = parseCsvRows(input, fromDelim);
  if (rows.length === 0) {
    return { ok: false, error: { title: "No rows found", reason: "Input parsed to 0 rows.", action: "Check delimiter selection." } };
  }
  return {
    ok: true,
    data: { text: stringifyCsvRows(rows, toDelim), rows: rows.length, cols: rows[0]?.length ?? 0 },
    meta: { statusNote: `${rows.length} rows · ${rows[0]?.length ?? 0} columns` },
  };
}

export function validateCsvStructure(
  input: string,
  delimiter = ","
): ToolResult<{ valid: boolean; expectedCols: number; totalRows: number; badRows: Array<{ line: number; cols: number }> }> {
  if (!input.trim()) {
    return { ok: false, error: { title: "Empty CSV", reason: "Paste CSV text to validate.", action: "Provide rows or click Sample." } };
  }
  const rows = parseCsvRows(input, delimiter);
  const expectedCols = rows[0]?.length ?? 0;
  const badRows: Array<{ line: number; cols: number }> = [];
  rows.forEach((r, idx) => {
    if (r.length !== expectedCols) badRows.push({ line: idx + 1, cols: r.length });
  });
  return {
    ok: true,
    data: { valid: badRows.length === 0, expectedCols, totalRows: rows.length, badRows },
    meta: { statusNote: badRows.length === 0 ? `Valid CSV (${rows.length}×${expectedCols})` : `${badRows.length} ragged rows` },
  };
}

export function csvToJsonText(input: string, delimiter = ","): ToolResult<string> {
  const rows = parseCsvRows(input, delimiter);
  if (rows.length < 2) {
    return { ok: false, error: { title: "Need header + row", reason: "CSV requires at least 1 header row and 1 data row.", action: "Add data rows." } };
  }
  const headers = rows[0]!.map((h, i) => h.trim() || `col_${i + 1}`);
  const objs = rows.slice(1).map((r) => {
    const o: Record<string, unknown> = {};
    headers.forEach((h, i) => {
      const raw = r[i] ?? "";
      if (/^(true|false)$/i.test(raw)) o[h] = raw.toLowerCase() === "true";
      else if (/^-?\d+(\.\d+)?$/.test(raw) && !/^0\d/.test(raw)) o[h] = Number(raw);
      else o[h] = raw;
    });
    return o;
  });
  return {
    ok: true,
    data: JSON.stringify(objs, null, 2),
    meta: { statusNote: `${objs.length} JSON objects` },
  };
}

export function jsonToCsvText(input: string, delimiter = ","): ToolResult<string> {
  let parsed: unknown;
  try {
    parsed = JSON.parse(input);
  } catch (err) {
    return { ok: false, error: { title: "Invalid JSON", reason: err instanceof Error ? err.message : "Parse error.", action: "Provide a JSON array of objects." } };
  }
  const arr = Array.isArray(parsed) ? parsed : [parsed];
  const objs = arr.filter((x): x is Record<string, unknown> => typeof x === "object" && x !== null && !Array.isArray(x));
  if (objs.length === 0) {
    return { ok: false, error: { title: "No objects found", reason: "Expected an array of objects.", action: 'Example: [{"name":"Ada","score":10}]' } };
  }
  const headers = Array.from(new Set(objs.flatMap((o) => Object.keys(o))));
  const rows: string[][] = [headers];
  for (const o of objs) {
    rows.push(
      headers.map((h) => {
        const v = o[h];
        if (v === null || v === undefined) return "";
        return typeof v === "object" ? JSON.stringify(v) : String(v);
      })
    );
  }
  return {
    ok: true,
    data: stringifyCsvRows(rows, delimiter),
    meta: { statusNote: `${objs.length} CSV rows · ${headers.length} columns` },
  };
}
