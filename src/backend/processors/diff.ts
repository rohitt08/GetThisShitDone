import { createTwoFilesPatch, diffLines, diffWordsWithSpace } from "diff";
import type { ToolResult } from "@backend/catalog/types";

export type DiffMode = "text" | "json" | "markdown";

export interface DiffLineEntry {
  kind: "added" | "removed" | "context";
  text: string;
  leftLine?: number;
  rightLine?: number;
}

export interface DiffResult {
  lines: DiffLineEntry[];
  unifiedPatch: string;
  addedCount: number;
  removedCount: number;
  unchangedCount: number;
  jsonChanges?: string[];
}

function canonicalizeJson(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(canonicalizeJson);
  if (value !== null && typeof value === "object") {
    const sorted: Record<string, unknown> = {};
    for (const key of Object.keys(value as Record<string, unknown>).sort()) {
      sorted[key] = canonicalizeJson((value as Record<string, unknown>)[key]);
    }
    return sorted;
  }
  return value;
}

function collectJsonDiff(a: unknown, b: unknown, prefix = "$", out: string[] = []): string[] {
  if (Object.is(a, b)) return out;
  if (
    a === null ||
    b === null ||
    typeof a !== "object" ||
    typeof b !== "object" ||
    Array.isArray(a) !== Array.isArray(b)
  ) {
    out.push(`~ ${prefix}: ${JSON.stringify(a)} -> ${JSON.stringify(b)}`);
    return out;
  }

  if (Array.isArray(a) && Array.isArray(b)) {
    const maxLen = Math.max(a.length, b.length);
    for (let i = 0; i < maxLen; i++) {
      if (i >= a.length) out.push(`+ ${prefix}[${i}]: ${JSON.stringify(b[i])}`);
      else if (i >= b.length) out.push(`- ${prefix}[${i}]: ${JSON.stringify(a[i])}`);
      else collectJsonDiff(a[i], b[i], `${prefix}[${i}]`, out);
    }
    return out;
  }

  const objA = a as Record<string, unknown>;
  const objB = b as Record<string, unknown>;
  const keys = Array.from(new Set([...Object.keys(objA), ...Object.keys(objB)])).sort();
  for (const k of keys) {
    const path = `${prefix}.${k}`;
    if (!(k in objA)) out.push(`+ ${path}: ${JSON.stringify(objB[k])}`);
    else if (!(k in objB)) out.push(`- ${path}: ${JSON.stringify(objA[k])}`);
    else collectJsonDiff(objA[k], objB[k], path, out);
  }
  return out;
}

export function computeDiff(
  leftInput: string,
  rightInput: string,
  options: {
    mode?: DiffMode;
    ignoreWhitespace?: boolean;
    ignoreCase?: boolean;
  } = {}
): ToolResult<DiffResult> {
  let left = leftInput;
  let right = rightInput;
  let jsonChanges: string[] | undefined;

  if (options.mode === "json") {
    let parsedA: unknown;
    let parsedB: unknown;
    try {
      parsedA = JSON.parse(leftInput || "{}");
      parsedB = JSON.parse(rightInput || "{}");
    } catch (err) {
      return {
        ok: false,
        error: {
          title: "Invalid JSON in diff input",
          reason: err instanceof Error ? err.message : "Could not parse JSON.",
          action: "Ensure both Left and Right panes contain valid JSON.",
        },
      };
    }
    jsonChanges = collectJsonDiff(parsedA, parsedB);
    left = JSON.stringify(canonicalizeJson(parsedA), null, 2);
    right = JSON.stringify(canonicalizeJson(parsedB), null, 2);
  }

  if (options.ignoreCase) {
    left = left.toLowerCase();
    right = right.toLowerCase();
  }

  const parts = diffLines(left, right, {
    ignoreWhitespace: options.ignoreWhitespace,
  });

  const lines: DiffLineEntry[] = [];
  let lNum = 1;
  let rNum = 1;
  let addedCount = 0;
  let removedCount = 0;
  let unchangedCount = 0;

  for (const part of parts) {
    const rawLines = part.value.replace(/\n$/, "").split("\n");
    if (part.value === "") continue;
    for (const lineText of rawLines) {
      if (part.added) {
        addedCount += 1;
        lines.push({ kind: "added", text: lineText, rightLine: rNum++ });
      } else if (part.removed) {
        removedCount += 1;
        lines.push({ kind: "removed", text: lineText, leftLine: lNum++ });
      } else {
        unchangedCount += 1;
        lines.push({ kind: "context", text: lineText, leftLine: lNum++, rightLine: rNum++ });
      }
    }
  }

  const unifiedPatch = createTwoFilesPatch("original.txt", "modified.txt", left, right, "", "", {
    context: 3,
  });

  return {
    ok: true,
    data: {
      lines,
      unifiedPatch,
      addedCount,
      removedCount,
      unchangedCount,
      jsonChanges,
    },
    meta: {
      statusNote: `+${addedCount} / -${removedCount} lines · ${unchangedCount} unchanged`,
    },
  };
}

export function diffWordTokens(left: string, right: string) {
  return diffWordsWithSpace(left, right);
}
