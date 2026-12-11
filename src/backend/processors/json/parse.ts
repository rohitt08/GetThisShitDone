import { utf8ByteLength } from "@backend/files/clipboard";
import type { ToolErrorDetail, ToolResult } from "@backend/catalog/types";

export type JsonIndent = 2 | 4 | "tab";

export interface JsonParseMeta {
  isJsonLines: boolean;
  rootType: string;
  itemCount: number;
  depth: number;
  byteLength: number;
  lineCount: number;
}

export function indentValue(indent: JsonIndent = 2): number | string {
  return indent === "tab" ? "\t" : indent;
}

export function indexToLineColumn(
  source: string,
  index: number
): { line: number; column: number } {
  const clamped = Math.max(0, Math.min(index, source.length));
  let line = 1;
  let lastBreak = -1;
  for (let i = 0; i < clamped; i += 1) {
    if (source.charCodeAt(i) === 10) {
      line += 1;
      lastBreak = i;
    }
  }
  return { line, column: clamped - lastBreak };
}

function inferJsonErrorAction(source: string, message: string): string {
  if (/,\s*[}\]]/.test(source)) {
    return "Remove the trailing comma before the closing bracket or brace.";
  }
  if (/[']/.test(source) && /property name|Unexpected token/i.test(message)) {
    return "Use double quotes (\") for all JSON keys and strings instead of single quotes.";
  }
  if (/Unexpected end of JSON|Unterminated/i.test(message)) {
    return "Check for a missing closing quote, brace (}), or bracket (]).";
  }
  return "Fix the JSON syntax error at the highlighted line and column.";
}

export function parseJsonErrorLocation(source: string, err: unknown): ToolErrorDetail {
  const message = err instanceof Error ? err.message : "Invalid JSON syntax";
  const lineColMatch = /line\s+(\d+)\s+column\s+(\d+)/i.exec(message);
  let line: number | undefined;
  let column: number | undefined;

  if (lineColMatch?.[1] && lineColMatch[2]) {
    line = Number(lineColMatch[1]);
    column = Number(lineColMatch[2]);
  } else {
    const posMatch = /position\s+(\d+)/i.exec(message);
    if (posMatch?.[1]) {
      const coords = indexToLineColumn(source, Number(posMatch[1]));
      line = coords.line;
      column = coords.column;
    } else if (/Unexpected end of JSON/i.test(message)) {
      const coords = indexToLineColumn(source, source.length);
      line = coords.line;
      column = coords.column;
    }
  }

  return {
    title: "Invalid JSON",
    reason: message,
    action: inferJsonErrorAction(source, message),
    line,
    column,
  };
}

function computeJsonDepth(root: unknown): number {
  const stack: Array<{ val: unknown; depth: number }> = [{ val: root, depth: 1 }];
  let maxDepth = 0;

  while (stack.length > 0) {
    const current = stack.pop()!;
    if (current.depth > maxDepth) maxDepth = current.depth;
    const { val, depth } = current;
    if (Array.isArray(val)) {
      for (let i = 0; i < val.length; i += 1) {
        if (val[i] !== null && typeof val[i] === "object") {
          stack.push({ val: val[i], depth: depth + 1 });
        } else if (depth + 1 > maxDepth) {
          maxDepth = depth + 1;
        }
      }
    } else if (val !== null && typeof val === "object") {
      const entries = Object.values(val as Record<string, unknown>);
      for (let i = 0; i < entries.length; i += 1) {
        if (entries[i] !== null && typeof entries[i] === "object") {
          stack.push({ val: entries[i], depth: depth + 1 });
        } else if (depth + 1 > maxDepth) {
          maxDepth = depth + 1;
        }
      }
    }
  }

  return maxDepth;
}

function describeRoot(value: unknown): { rootType: string; itemCount: number } {
  if (value === null) return { rootType: "null", itemCount: 1 };
  if (Array.isArray(value)) return { rootType: "array", itemCount: value.length };
  if (typeof value === "object") {
    return { rootType: "object", itemCount: Object.keys(value).length };
  }
  return { rootType: typeof value, itemCount: 1 };
}

export function parseJsonInput(
  input: string,
  options: { jsonLines?: boolean } = {}
): ToolResult<unknown, JsonParseMeta> {
  const { jsonLines = false } = options;
  if (!input.trim()) {
    return {
      ok: false,
      error: {
        title: "Empty input",
        reason: "No JSON content was provided.",
        action: "Paste JSON, open a .json file, or click Sample.",
      },
    };
  }

  const byteLength = utf8ByteLength(input);
  const lineCount = input.split(/\r\n|\r|\n/).length;

  if (!jsonLines) {
    try {
      const parsed: unknown = JSON.parse(input);
      const { rootType, itemCount } = describeRoot(parsed);
      return {
        ok: true,
        data: parsed,
        meta: {
          isJsonLines: false,
          rootType,
          itemCount,
          depth: computeJsonDepth(parsed),
          byteLength,
          lineCount,
        },
      };
    } catch (err) {
      return { ok: false, error: parseJsonErrorLocation(input, err) };
    }
  }

  const rawLines = input.split(/\r\n|\r|\n/);
  const items: unknown[] = [];
  for (let idx = 0; idx < rawLines.length; idx += 1) {
    const raw = rawLines[idx] ?? "";
    if (!raw.trim()) continue;
    try {
      items.push(JSON.parse(raw));
    } catch (err) {
      const detail = parseJsonErrorLocation(raw, err);
      return {
        ok: false,
        error: {
          ...detail,
          title: "Invalid JSON Lines",
          line: idx + 1,
        },
      };
    }
  }

  if (items.length === 0) {
    return {
      ok: false,
      error: {
        title: "Empty JSON Lines",
        reason: "No valid JSON records were found on any line.",
        action: "Provide one JSON value per line.",
      },
    };
  }

  return {
    ok: true,
    data: items,
    meta: {
      isJsonLines: true,
      rootType: "jsonl",
      itemCount: items.length,
      depth: computeJsonDepth(items),
      byteLength,
      lineCount,
    },
  };
}

export function sortJsonKeysDeep(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map((item) => sortJsonKeysDeep(item));
  }
  if (value !== null && typeof value === "object") {
    const record = value as Record<string, unknown>;
    const sorted: Record<string, unknown> = {};
    for (const key of Object.keys(record).sort((a, b) => a.localeCompare(b))) {
      Object.defineProperty(sorted, key, {
        value: sortJsonKeysDeep(record[key]),
        enumerable: true,
        writable: true,
        configurable: true,
      });
    }
    return sorted;
  }
  return value;
}

export function formatJson(
  input: string,
  options: {
    indent?: JsonIndent;
    minify?: boolean;
    sortKeys?: boolean;
    jsonLines?: boolean;
  } = {}
): ToolResult<string, JsonParseMeta> {
  const { indent = 2, minify = false, sortKeys = false, jsonLines = false } = options;
  const parsed = parseJsonInput(input, { jsonLines });
  if (!parsed.ok) return parsed;

  const value = sortKeys ? sortJsonKeysDeep(parsed.data) : parsed.data;
  const spacing = minify ? undefined : indentValue(indent);

  if (jsonLines && Array.isArray(value)) {
    const formattedLines = value.map((item) =>
      minify ? JSON.stringify(item) : JSON.stringify(item, null, spacing)
    );
    return {
      ok: true,
      data: formattedLines.join("\n"),
      meta: parsed.meta,
    };
  }

  return {
    ok: true,
    data: JSON.stringify(value, null, spacing),
    meta: parsed.meta,
  };
}
