import type { ToolResult } from "@backend/catalog/types";
import { parseJsonInput } from "./parse";

export interface JsonTableModel {
  headers: string[];
  rows: string[][];
  rowCount: number;
  sourceKind: "array" | "object" | "scalar";
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function formatCellValue(value: unknown): string {
  if (value === null || value === undefined) return "";
  if (typeof value === "string") return value;
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  return JSON.stringify(value);
}

export function extractJsonTable(value: unknown): JsonTableModel {
  if (Array.isArray(value)) {
    const hasObjects = value.some((item) => isPlainObject(item));
    if (hasObjects) {
      const headers: string[] = [];
      const seen = new Set<string>();
      for (const item of value) {
        if (!isPlainObject(item)) continue;
        for (const key of Object.keys(item)) {
          if (!seen.has(key)) {
            seen.add(key);
            headers.push(key);
          }
        }
      }
      if (headers.length === 0) {
        headers.push("value");
      }
      const rows = value.map((item) => {
        if (isPlainObject(item)) {
          return headers.map((h) => formatCellValue(item[h]));
        }
        return headers.map((_, idx) => (idx === 0 ? formatCellValue(item) : ""));
      });
      return {
        headers,
        rows,
        rowCount: rows.length,
        sourceKind: "array",
      };
    }

    const rows = value.map((item) => [formatCellValue(item)]);
    return {
      headers: ["value"],
      rows,
      rowCount: rows.length,
      sourceKind: "array",
    };
  }

  if (isPlainObject(value)) {
    const rows = Object.entries(value).map(([k, v]) => [k, formatCellValue(v)]);
    return {
      headers: ["key", "value"],
      rows,
      rowCount: rows.length,
      sourceKind: "object",
    };
  }

  return {
    headers: ["value"],
    rows: [[formatCellValue(value)]],
    rowCount: 1,
    sourceKind: "scalar",
  };
}

export function escapeCsvCell(text: string): string {
  if (/[",\r\n]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

export function tableToCsv(table: JsonTableModel): string {
  const lines = [table.headers.map(escapeCsvCell).join(",")];
  for (const row of table.rows) {
    lines.push(row.map(escapeCsvCell).join(","));
  }
  return lines.join("\n");
}

export function jsonToCsv(
  input: string,
  options: { jsonLines?: boolean } = {}
): ToolResult<string, { rows: number; columns: number }> {
  const parsed = parseJsonInput(input, options);
  if (!parsed.ok) return parsed;
  const table = extractJsonTable(parsed.data);
  return {
    ok: true,
    data: tableToCsv(table),
    meta: {
      rows: table.rowCount,
      columns: table.headers.length,
    },
  };
}
