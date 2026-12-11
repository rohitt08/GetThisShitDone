import type { ToolResult } from "@backend/catalog/types";

export type SqlGenMode = "insert" | "in";
export type SqlSourceFormat = "csv" | "json";
export type SqlIdentifierDialect = "ansi" | "mysql" | "tsql";

function quoteIdent(name: string, dialect: SqlIdentifierDialect): string {
  if (dialect === "mysql") return `\`${name.replace(/`/g, "``")}\``;
  if (dialect === "tsql") return `[${name.replace(/\]/g, "]]")}]`;
  return `"${name.replace(/"/g, '""')}"`;
}

function formatSqlValue(raw: unknown): string {
  if (raw === null || raw === undefined) return "NULL";
  if (typeof raw === "boolean") return raw ? "TRUE" : "FALSE";
  if (typeof raw === "number") return Number.isFinite(raw) ? String(raw) : "NULL";
  if (typeof raw === "object") {
    const serialized = JSON.stringify(raw).replace(/'/g, "''");
    return `'${serialized}'`;
  }
  const s = String(raw);
  const trimmed = s.trim();
  if (/^(null|nil)$/i.test(trimmed)) return "NULL";
  if (/^(true|false)$/i.test(trimmed)) return trimmed.toUpperCase();
  if (/^-?\d+(\.\d+)?$/.test(trimmed) && !/^0\d/.test(trimmed)) return trimmed;
  return `'${s.replace(/'/g, "''")}'`;
}

export function parseCsvRows(csvText: string, delimiter = ","): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let inQuotes = false;

  for (let i = 0; i < csvText.length; i++) {
    const ch = csvText[i]!;
    const next = csvText[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cell += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === delimiter) {
      row.push(cell);
      cell = "";
    } else if (ch === "\r" && next === "\n") {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
      i += 1;
    } else if (ch === "\n" || ch === "\r") {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += ch;
    }
  }

  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }
  return rows.filter((r) => !(r.length === 1 && r[0] === ""));
}

export interface DataToSqlOptions {
  source: SqlSourceFormat;
  tableName: string;
  dialect: SqlIdentifierDialect;
  includeCreateTable?: boolean;
  batchInsert?: boolean;
}

export function convertDataToSql(input: string, options: DataToSqlOptions): ToolResult<string> {
  const trimmed = input.trim();
  if (!trimmed) {
    return {
      ok: false,
      error: {
        title: "Empty input",
        reason: `Paste ${options.source.toUpperCase()} rows to convert into SQL.`,
        action: "Enter data or click Sample.",
      },
    };
  }

  const safeTable = options.tableName.trim() || "records";
  let headers: string[] = [];
  let records: Array<Record<string, unknown>> = [];

  if (options.source === "json") {
    let parsed: unknown;
    try {
      parsed = JSON.parse(trimmed);
    } catch (err) {
      return {
        ok: false,
        error: {
          title: "Invalid JSON",
          reason: err instanceof Error ? err.message : "Could not parse JSON.",
          action: "Provide a JSON object or array of objects.",
        },
      };
    }

    const list = Array.isArray(parsed) ? parsed : [parsed];
    const objRows = list.filter(
      (item): item is Record<string, unknown> =>
        typeof item === "object" && item !== null && !Array.isArray(item)
    );
    if (objRows.length === 0) {
      return {
        ok: false,
        error: {
          title: "No object rows found",
          reason: "JSON must be an object or array of objects.",
          action: 'Example: [{"id": 1, "name": "Ada"}]',
        },
      };
    }

    const keySet = new Set<string>();
    for (const r of objRows) {
      for (const k of Object.keys(r)) keySet.add(k);
    }
    headers = Array.from(keySet);
    records = objRows;
  } else {
    const rawRows = parseCsvRows(trimmed);
    if (rawRows.length < 2) {
      return {
        ok: false,
        error: {
          title: "Insufficient CSV rows",
          reason: "CSV needs a header row plus at least one data row.",
          action: "Include column headers on line 1 and row values below.",
        },
      };
    }
    headers = rawRows[0]!.map((h, idx) => h.trim() || `col_${idx + 1}`);
    records = rawRows.slice(1).map((row) => {
      const obj: Record<string, unknown> = {};
      headers.forEach((h, idx) => {
        obj[h] = row[idx] ?? "";
      });
      return obj;
    });
  }

  const parts: string[] = [];
  const tableIdent = quoteIdent(safeTable, options.dialect);
  const colList = headers.map((h) => quoteIdent(h, options.dialect)).join(", ");

  if (options.includeCreateTable) {
    const defs = headers.map((h) => {
      const sampleVals = records.map((r) => r[h]).filter((v) => v !== null && v !== undefined && v !== "");
      const allNumeric = sampleVals.length > 0 && sampleVals.every((v) => typeof v === "number" || /^-?\d+(\.\d+)?$/.test(String(v).trim()));
      const allBool = sampleVals.length > 0 && sampleVals.every((v) => typeof v === "boolean" || /^(true|false)$/i.test(String(v).trim()));
      const sqlType = allBool ? "BOOLEAN" : allNumeric ? (sampleVals.some((v) => String(v).includes(".")) ? "DECIMAL(12,4)" : "INTEGER") : "TEXT";
      return `  ${quoteIdent(h, options.dialect)} ${sqlType}`;
    });
    parts.push(`CREATE TABLE ${tableIdent} (\n${defs.join(",\n")}\n);`);
  }

  if (options.batchInsert) {
    const tuples = records.map(
      (r) => `  (${headers.map((h) => formatSqlValue(r[h])).join(", ")})`
    );
    parts.push(`INSERT INTO ${tableIdent} (${colList}) VALUES\n${tuples.join(",\n")};`);
  } else {
    for (const r of records) {
      const vals = headers.map((h) => formatSqlValue(r[h])).join(", ");
      parts.push(`INSERT INTO ${tableIdent} (${colList}) VALUES (${vals});`);
    }
  }

  return {
    ok: true,
    data: parts.join("\n\n"),
    meta: { statusNote: `Generated SQL for ${records.length} rows (${headers.length} cols)` },
  };
}

export interface InClauseOptions {
  columnName: string;
  quoteMode: "auto" | "string" | "number";
  deduplicate: boolean;
  sort: boolean;
  notIn?: boolean;
}

export function buildSqlInClause(input: string, options: InClauseOptions): ToolResult<string> {
  const lines = input
    .split(/[\r\n,;]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);

  if (lines.length === 0) {
    return {
      ok: false,
      error: {
        title: "No values provided",
        reason: "Enter comma- or newline-separated IDs or values.",
        action: "Paste values (one per line) or click Sample.",
      },
    };
  }

  let items = options.deduplicate ? Array.from(new Set(lines)) : lines;
  if (options.sort) {
    items = [...items].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  }

  const formatted = items.map((val) => {
    if (options.quoteMode === "string") return `'${val.replace(/'/g, "''")}'`;
    if (options.quoteMode === "number") {
      if (!/^-?\d+(\.\d+)?$/.test(val)) return `'${val.replace(/'/g, "''")}'`;
      return val;
    }
    return /^-?\d+(\.\d+)?$/.test(val) && !/^0\d/.test(val) ? val : `'${val.replace(/'/g, "''")}'`;
  });

  const col = options.columnName.trim() || "id";
  const op = options.notIn ? "NOT IN" : "IN";
  const output = `${col} ${op} (\n  ${formatted.join(",\n  ")}\n)`;
  return {
    ok: true,
    data: output,
    meta: { statusNote: `${formatted.length} values formatted` },
  };
}
