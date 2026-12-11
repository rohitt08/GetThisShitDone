import type { ToolResult } from "@backend/catalog/types";

export type RegexToolMode = "escape" | "split" | "extract";
export type RegexEscapeFlavor = "js" | "pcre" | "python";

export function escapeRegexLiteral(text: string, flavor: RegexEscapeFlavor = "js"): ToolResult<string> {
  if (!text) {
    return {
      ok: false,
      error: {
        title: "Empty input",
        reason: "Enter text containing literal characters to escape.",
        action: "Type literal text or click Sample.",
      },
    };
  }

  let escaped: string;
  if (flavor === "js") {
    escaped = text.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&");
  } else if (flavor === "python") {
    escaped = text.replace(/[.*+?^${}()|[\]\\#\s]/g, (ch) => {
      if (ch === "\n") return "\\n";
      if (ch === "\t") return "\\t";
      if (ch === "\r") return "\\r";
      if (ch === " ") return "\\ ";
      return `\\${ch}`;
    });
  } else {
    escaped = text.replace(/[.*+?^${}()|[\]\\#]/g, "\\$&");
  }

  return {
    ok: true,
    data: escaped,
    meta: { statusNote: `Escaped for ${flavor.toUpperCase()}` },
  };
}

export function splitByRegex(
  text: string,
  pattern: string,
  flags: string,
  trimItems: boolean,
  dropEmpty: boolean
): ToolResult<string[]> {
  if (!pattern) {
    return {
      ok: false,
      error: {
        title: "Empty pattern",
        reason: "Enter a regex delimiter pattern to split on.",
        action: "Try \\s*,\\s* or \\r?\\n.",
      },
    };
  }

  let re: RegExp;
  try {
    const cleanFlags = flags.replace(/g/g, "");
    re = new RegExp(pattern, cleanFlags);
  } catch (err) {
    return {
      ok: false,
      error: {
        title: "Invalid pattern",
        reason: err instanceof Error ? err.message : "Could not compile delimiter regex.",
        action: "Fix pattern syntax and try again.",
      },
    };
  }

  let parts = text.split(re);
  if (trimItems) parts = parts.map((p) => p.trim());
  if (dropEmpty) parts = parts.filter((p) => p.length > 0);

  return {
    ok: true,
    data: parts,
    meta: { statusNote: `${parts.length} segments` },
  };
}

export function extractRegexMatches(
  text: string,
  pattern: string,
  flags: string,
  groupIndex: number,
  deduplicate: boolean,
  sort: boolean
): ToolResult<string[]> {
  if (!pattern) {
    return {
      ok: false,
      error: {
        title: "Empty pattern",
        reason: "Enter a regular expression to extract matches.",
        action: "Try a pattern or click Sample.",
      },
    };
  }

  let re: RegExp;
  try {
    const withGlobal = flags.includes("g") ? flags : `${flags}g`;
    re = new RegExp(pattern, withGlobal);
  } catch (err) {
    return {
      ok: false,
      error: {
        title: "Invalid pattern",
        reason: err instanceof Error ? err.message : "Could not compile regex.",
        action: "Check brackets and escaping.",
      },
    };
  }

  const out: string[] = [];
  let m: RegExpExecArray | null;
  let guard = 0;
  while ((m = re.exec(text)) !== null && guard < 10000) {
    guard += 1;
    const val = m[groupIndex] ?? m[0] ?? "";
    out.push(val);
    if (m[0].length === 0) re.lastIndex += 1;
  }

  let result = deduplicate ? Array.from(new Set(out)) : out;
  if (sort) result = [...result].sort((a, b) => a.localeCompare(b));

  return {
    ok: true,
    data: result,
    meta: { statusNote: `Extracted ${result.length} matches` },
  };
}
