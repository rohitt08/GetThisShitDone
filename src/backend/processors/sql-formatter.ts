import { format as formatSqlLib, type SqlLanguage } from "sql-formatter";
import type { ToolResult } from "@backend/catalog/types";

export type SqlDialect = "sql" | "postgresql" | "mysql" | "sqlite" | "tsql" | "bigquery";
export type SqlKeywordCase = "upper" | "lower" | "preserve";

export interface SqlFormatOptions {
  mode: "format" | "minify";
  dialect?: SqlDialect;
  tabWidth?: 2 | 4;
  keywordCase?: SqlKeywordCase;
}

export function formatSql(sql: string, options: SqlFormatOptions): ToolResult<string> {
  const trimmed = sql.trim();
  if (!trimmed) {
    return {
      ok: false,
      error: {
        title: "Empty SQL",
        reason: "Enter a SQL query or script.",
        action: "Paste SQL statements or click Sample.",
      },
    };
  }

  if (options.mode === "minify") {
    return minifySql(trimmed);
  }

  try {
    const formatted = formatSqlLib(trimmed, {
      language: (options.dialect ?? "sql") as SqlLanguage,
      tabWidth: options.tabWidth ?? 2,
      keywordCase: options.keywordCase ?? "upper",
      linesBetweenQueries: 2,
    });
    return {
      ok: true,
      data: formatted,
      meta: {
        statusNote: `Formatted ${(options.dialect ?? "sql").toUpperCase()} (${formatted.split("\n").length} lines)`,
      },
    };
  } catch (err) {
    return {
      ok: false,
      error: {
        title: "SQL syntax error",
        reason: err instanceof Error ? err.message : "Could not parse SQL input.",
        action: "Check quotes, parentheses, or try switching the SQL dialect.",
      },
    };
  }
}

export function minifySql(sql: string): ToolResult<string> {
  const trimmed = sql.trim();
  if (!trimmed) {
    return {
      ok: false,
      error: {
        title: "Empty SQL",
        reason: "Enter a SQL query to minify.",
        action: "Paste SQL statements or click Sample.",
      },
    };
  }

  let out = "";
  let i = 0;
  let quote: string | null = null;

  while (i < trimmed.length) {
    const ch = trimmed[i]!;
    const next = trimmed[i + 1] ?? "";

    if (quote) {
      out += ch;
      if (ch === "\\" && quote !== "`" && i + 1 < trimmed.length) {
        out += next;
        i += 2;
        continue;
      }
      if (ch === quote) {
        if (next === quote) {
          out += next;
          i += 2;
          continue;
        }
        quote = null;
      }
      i += 1;
      continue;
    }

    if (ch === "-" && next === "-") {
      while (i < trimmed.length && trimmed[i] !== "\n") i += 1;
      if (out && !out.endsWith(" ")) out += " ";
      continue;
    }

    if (ch === "/" && next === "*") {
      const end = trimmed.indexOf("*/", i + 2);
      if (end === -1) {
        return {
          ok: false,
          error: { title: "Unclosed block comment", reason: "Found /* without closing */.", action: "Add */ to close comment." },
        };
      }
      i = end + 2;
      if (out && !out.endsWith(" ")) out += " ";
      continue;
    }

    if (ch === "'" || ch === '"' || ch === "`") {
      quote = ch;
      out += ch;
      i += 1;
      continue;
    }

    if (/\s/.test(ch)) {
      if (out && !out.endsWith(" ") && !out.endsWith("(") && !out.endsWith(",")) {
        out += " ";
      }
      i += 1;
      while (i < trimmed.length && /\s/.test(trimmed[i]!)) i += 1;
      continue;
    }

    if ((ch === ")" || ch === "," || ch === ";") && out.endsWith(" ")) {
      out = out.slice(0, -1);
    }

    out += ch;
    i += 1;
  }

  if (quote) {
    return {
      ok: false,
      error: { title: "Unterminated SQL string", reason: `Unclosed ${quote} literal.`, action: "Close the quoted string or identifier." },
    };
  }

  const finalSql = out.trim();
  return {
    ok: true,
    data: finalSql,
    meta: { statusNote: `Minified SQL (${trimmed.length} -> ${finalSql.length} chars)` },
  };
}
