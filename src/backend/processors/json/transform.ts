import type { ToolResult } from "@backend/catalog/types";
import { evaluateJsonPath } from "./jsonpath";
import { indentValue, parseJsonInput, sortJsonKeysDeep, type JsonIndent } from "./parse";
import { jsonToTypeScript } from "./ts-codegen";

export type JsonTransformOp =
  | "minify"
  | "sort"
  | "flatten"
  | "unflatten"
  | "escape"
  | "unescape"
  | "path"
  | "typescript";

export type FlattenSeparator = "." | "_" | "/";

export interface JsonTransformOptions {
  op: JsonTransformOp;
  indent?: 2 | 4;
  separator?: FlattenSeparator;
  jsonPath?: string;
  tsRootName?: string;
}

export interface JsonTransformMeta {
  op: JsonTransformOp;
  matchCount?: number;
  statusNote?: string;
}

const UNSAFE_KEYS = new Set(["__proto__", "constructor", "prototype"]);

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

export function flattenJson(
  value: unknown,
  separator: FlattenSeparator = "."
): Record<string, unknown> {
  const out: Record<string, unknown> = {};

  function walk(node: unknown, prefix: string) {
    if (Array.isArray(node)) {
      if (node.length === 0) {
        if (prefix) out[prefix] = [];
        return;
      }
      node.forEach((item, idx) => {
        const nextKey = prefix ? `${prefix}${separator}${idx}` : String(idx);
        walk(item, nextKey);
      });
      return;
    }

    if (isPlainObject(node)) {
      const entries = Object.entries(node);
      if (entries.length === 0) {
        if (prefix) out[prefix] = {};
        return;
      }
      for (const [k, v] of entries) {
        const nextKey = prefix ? `${prefix}${separator}${k}` : k;
        walk(v, nextKey);
      }
      return;
    }

    if (prefix) {
      out[prefix] = node;
    }
  }

  if (isPlainObject(value) && Object.keys(value).length === 0) {
    return {};
  }
  walk(value, "");
  return out;
}

export function unflattenJson(
  input: unknown,
  separator: FlattenSeparator = "."
): ToolResult<unknown> {
  if (!isPlainObject(input)) {
    return {
      ok: false,
      error: {
        title: "Expected JSON object",
        reason: "Unflatten requires a flat JSON object whose keys represent paths.",
        action: "Provide a JSON object such as { \"user.name\": \"Ada\" }.",
      },
    };
  }

  const root: Record<string, unknown> = {};
  const entries = Object.entries(input);

  for (const [flatKey, val] of entries) {
    const segments = flatKey.split(separator).filter((s) => s.length > 0);
    if (segments.length === 0) continue;

    for (const seg of segments) {
      if (UNSAFE_KEYS.has(seg)) {
        return {
          ok: false,
          error: {
            title: "Blocked unsafe key",
            reason: `Key segment "${seg}" is blocked to prevent prototype pollution.`,
            action: "Rename or remove prototype-related keys before unflattening.",
          },
        };
      }
    }

    let cursor: Record<string, unknown> | unknown[] = root;
    for (let i = 0; i < segments.length; i += 1) {
      const seg = segments[i]!;
      const isLast = i === segments.length - 1;
      const nextSeg = segments[i + 1];
      const nextIsIndex = nextSeg !== undefined && /^\d+$/.test(nextSeg);

      if (Array.isArray(cursor)) {
        if (!/^\d+$/.test(seg)) {
          return {
            ok: false,
            error: {
              title: "Path structure conflict",
              reason: `Expected numeric array index before "${seg}" in key "${flatKey}".`,
              action: "Check that array and object paths do not collide.",
            },
          };
        }
        const idx = Number(seg);
        if (isLast) cursor[idx] = val;
        else {
          if (cursor[idx] === null || typeof cursor[idx] !== "object") cursor[idx] = nextIsIndex ? [] : {};
          cursor = cursor[idx] as Record<string, unknown> | unknown[];
        }
      } else if (isLast) {
        Object.defineProperty(cursor, seg, { value: val, enumerable: true, writable: true, configurable: true });
      } else {
        const existing = Object.prototype.hasOwnProperty.call(cursor, seg) ? cursor[seg] : undefined;
        if (existing === undefined || existing === null || typeof existing !== "object") {
          Object.defineProperty(cursor, seg, { value: nextIsIndex ? [] : {}, enumerable: true, writable: true, configurable: true });
        }
        cursor = cursor[seg] as Record<string, unknown> | unknown[];
      }
    }
  }

  return { ok: true, data: root };
}

export function escapeJsonString(raw: string): string {
  return JSON.stringify(raw);
}

export function unescapeJsonString(raw: string): ToolResult<string> {
  if (!raw.length) {
    return {
      ok: false,
      error: {
        title: "Empty input",
        reason: "No escaped string was provided.",
        action: "Paste an escaped JSON string literal or click Sample.",
      },
    };
  }

  const trimmed = raw.trim();
  if (trimmed.startsWith('"') && trimmed.endsWith('"') && trimmed.length >= 2) {
    try {
      const parsed: unknown = JSON.parse(trimmed);
      if (typeof parsed === "string") {
        return { ok: true, data: parsed };
      }
    } catch (err) {
      return {
        ok: false,
        error: {
          title: "Invalid escaped string",
          reason: err instanceof Error ? err.message : "Could not parse JSON string literal.",
          action: "Verify backslashes and escape sequences (e.g. \\n, \\\", \\u0041).",
        },
      };
    }
  }

  try {
    const escapedQuotes = raw.replace(/(?<!\\)"/g, '\\"');
    const parsed: unknown = JSON.parse(`"${escapedQuotes}"`);
    return { ok: true, data: typeof parsed === "string" ? parsed : String(parsed) };
  } catch (err) {
    return {
      ok: false,
      error: {
        title: "Invalid escape sequence",
        reason: err instanceof Error ? err.message : "Malformed JSON escape sequence.",
        action: "Check \\uXXXX hex digits or stray trailing backslashes.",
      },
    };
  }
}

export function runJsonTransform(
  input: string,
  options: JsonTransformOptions
): ToolResult<string, JsonTransformMeta> {
  const indent: JsonIndent = options.indent ?? 2;
  const separator: FlattenSeparator = options.separator ?? ".";

  if (options.op === "escape") {
    if (!input.length) {
      return {
        ok: false,
        error: {
          title: "Empty input",
          reason: "Enter text to escape as a JSON string literal.",
          action: "Type or paste text, or click Sample.",
        },
      };
    }
    return { ok: true, data: escapeJsonString(input), meta: { op: "escape" } };
  }

  if (options.op === "unescape") {
    const unescaped = unescapeJsonString(input);
    return unescaped.ok
      ? { ok: true, data: unescaped.data, meta: { op: "unescape" } }
      : unescaped;
  }

  const parsed = parseJsonInput(input);
  if (!parsed.ok) return parsed;

  if (options.op === "minify") {
    return {
      ok: true,
      data: JSON.stringify(parsed.data),
      meta: { op: "minify" },
    };
  }

  if (options.op === "sort") {
    return {
      ok: true,
      data: JSON.stringify(sortJsonKeysDeep(parsed.data), null, indentValue(indent)),
      meta: { op: "sort", statusNote: "Keys sorted recursively" },
    };
  }

  if (options.op === "flatten") {
    const flat = flattenJson(parsed.data, separator);
    return {
      ok: true,
      data: JSON.stringify(flat, null, indentValue(indent)),
      meta: { op: "flatten", statusNote: `${Object.keys(flat).length} flattened keys` },
    };
  }

  if (options.op === "unflatten") {
    const unflat = unflattenJson(parsed.data, separator);
    if (!unflat.ok) return unflat;
    return {
      ok: true,
      data: JSON.stringify(unflat.data, null, indentValue(indent)),
      meta: { op: "unflatten" },
    };
  }

  if (options.op === "path") {
    const expr = options.jsonPath ?? "$";
    const res = evaluateJsonPath(parsed.data, expr);
    if (!res.ok) return res;
    return {
      ok: true,
      data: JSON.stringify(res.data.matches, null, indentValue(indent)),
      meta: {
        op: "path",
        matchCount: res.data.matches.length,
        statusNote: `${res.data.matches.length} ${res.data.matches.length === 1 ? "match" : "matches"}`,
      },
    };
  }

  const tsCode = jsonToTypeScript(parsed.data, {
    rootName: options.tsRootName,
    indent: options.indent ?? 2,
  });
  return {
    ok: true,
    data: tsCode,
    meta: { op: "typescript", statusNote: "TypeScript interfaces generated" },
  };
}
