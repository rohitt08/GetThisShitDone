import type { ToolResult } from "@backend/catalog/types";

export type PathStep =
  | { type: "root" }
  | { type: "wildcard"; recursive: boolean }
  | { type: "key"; key: string; recursive: boolean }
  | { type: "index"; index: number }
  | { type: "union"; items: Array<string | number> }
  | { type: "slice"; start?: number; end?: number; step?: number }
  | { type: "filter"; expr: string };

function readQuoted(src: string, start: number): { value: string; next: number } | null {
  const quote = src[start];
  if (quote !== "'" && quote !== '"') return null;
  let out = "";
  let i = start + 1;
  while (i < src.length) {
    const ch = src[i]!;
    if (ch === "\\") {
      const next = src[i + 1];
      if (next === undefined) return null;
      out += next;
      i += 2;
      continue;
    }
    if (ch === quote) return { value: out, next: i + 1 };
    out += ch;
    i += 1;
  }
  return null;
}

function findBracketEnd(src: string, start: number): number {
  let depth = 0;
  let inQuote: string | null = null;
  for (let i = start; i < src.length; i += 1) {
    const ch = src[i]!;
    if (inQuote) {
      if (ch === "\\") i += 1;
      else if (ch === inQuote) inQuote = null;
      continue;
    }
    if (ch === "'" || ch === '"') inQuote = ch;
    else if (ch === "[") depth += 1;
    else if (ch === "]") {
      depth -= 1;
      if (depth === 0) return i;
    }
  }
  return -1;
}

function parseBracketContent(content: string): PathStep | null {
  const trimmed = content.trim();
  if (!trimmed) return null;
  if (trimmed === "*") return { type: "wildcard", recursive: false };
  if (trimmed.startsWith("?(") && trimmed.endsWith(")")) {
    return { type: "filter", expr: trimmed.slice(2, -1).trim() };
  }

  if (trimmed.includes(":")) {
    const parts = trimmed.split(":");
    if (parts.length > 3) return null;
    const parseOpt = (s: string | undefined): number | undefined | null => {
      if (s === undefined) return undefined;
      const t = s.trim();
      if (!t) return undefined;
      const n = Number(t);
      return Number.isInteger(n) ? n : null;
    };
    const start = parseOpt(parts[0]);
    const end = parseOpt(parts[1]);
    const step = parseOpt(parts[2]);
    if (start === null || end === null || step === null || step === 0) return null;
    return { type: "slice", start, end, step };
  }

  if (trimmed.includes(",")) {
    const items: Array<string | number> = [];
    for (const rawPart of trimmed.split(",")) {
      const part = rawPart.trim();
      if (!part) return null;
      const q = readQuoted(part, 0);
      if (q && q.next === part.length) items.push(q.value);
      else if (/^-?\d+$/.test(part)) items.push(Number(part));
      else return null;
    }
    return { type: "union", items };
  }

  const quoted = readQuoted(trimmed, 0);
  if (quoted && quoted.next === trimmed.length) {
    return { type: "key", key: quoted.value, recursive: false };
  }
  if (/^-?\d+$/.test(trimmed)) return { type: "index", index: Number(trimmed) };
  return null;
}

export function parseJsonPath(expr: string): ToolResult<PathStep[]> {
  const raw = expr.trim();
  if (!raw) {
    return {
      ok: false,
      error: {
        title: "Empty JSONPath",
        reason: "Enter a JSONPath expression such as $.store.book[*].title.",
        action: "Type a valid path starting with $.",
      },
    };
  }

  const normalized = raw.startsWith("$")
    ? raw
    : raw.startsWith(".") || raw.startsWith("[")
      ? `$${raw}`
      : `$.${raw}`;
  const steps: PathStep[] = [{ type: "root" }];
  let i = 1;

  while (i < normalized.length) {
    if (normalized.startsWith("..", i)) {
      i += 2;
      if (normalized[i] === "*") {
        steps.push({ type: "wildcard", recursive: true });
        i += 1;
        continue;
      }
      if (normalized[i] === "[") {
        const end = findBracketEnd(normalized, i);
        if (end === -1) {
          return {
            ok: false,
            error: { title: "Invalid JSONPath", reason: "Unclosed bracket after '..'.", action: "Add a matching closing ']'." },
          };
        }
        const parsed = parseBracketContent(normalized.slice(i + 1, end));
        if (!parsed || parsed.type !== "key") {
          return {
            ok: false,
            error: { title: "Invalid JSONPath", reason: "Unsupported recursive bracket expression.", action: "Use ..['key'] or ..key syntax." },
          };
        }
        steps.push({ ...parsed, recursive: true });
        i = end + 1;
        continue;
      }
      const match = /^[A-Za-z0-9_$-]+/.exec(normalized.slice(i));
      if (!match) {
        return {
          ok: false,
          error: { title: "Invalid JSONPath", reason: `Unexpected token after '..' at position ${i + 1}.`, action: "Provide a property name or wildcard after '..'." },
        };
      }
      steps.push({ type: "key", key: match[0], recursive: true });
      i += match[0].length;
      continue;
    }

    if (normalized[i] === ".") {
      i += 1;
      if (normalized[i] === "*") {
        steps.push({ type: "wildcard", recursive: false });
        i += 1;
        continue;
      }
      const match = /^[A-Za-z0-9_$-]+/.exec(normalized.slice(i));
      if (!match) {
        return {
          ok: false,
          error: { title: "Invalid JSONPath", reason: `Expected property name after '.' at position ${i + 1}.`, action: "Provide a valid property name or '*'." },
        };
      }
      steps.push({ type: "key", key: match[0], recursive: false });
      i += match[0].length;
      continue;
    }

    if (normalized[i] === "[") {
      const end = findBracketEnd(normalized, i);
      if (end === -1) {
        return {
          ok: false,
          error: { title: "Invalid JSONPath", reason: `Unclosed '[' at position ${i + 1}.`, action: "Add a matching closing ']'." },
        };
      }
      const step = parseBracketContent(normalized.slice(i + 1, end));
      if (!step) {
        return {
          ok: false,
          error: { title: "Invalid JSONPath", reason: `Invalid bracket expression [${normalized.slice(i + 1, end)}].`, action: "Use indices [0], slices [0:3], ['key'], [*], or filters [?(@.k == v)]." },
        };
      }
      steps.push(step);
      i = end + 1;
      continue;
    }

    return {
      ok: false,
      error: { title: "Invalid JSONPath", reason: `Unexpected character '${normalized[i]}' at position ${i + 1}.`, action: "Separate path segments using '.' or '[...]'." },
    };
  }

  return { ok: true, data: steps };
}
