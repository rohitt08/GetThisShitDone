import type { ToolResult } from "@backend/catalog/types";

const NAMED_TO_CHAR: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: "\u00A0",
  copy: "©",
  reg: "®",
  trade: "™",
  hellip: "…",
  mdash: "—",
  ndash: "–",
  lsquo: "‘",
  rsquo: "’",
  ldquo: "“",
  rdquo: "”",
  bull: "•",
  middot: "·",
  laquo: "«",
  raquo: "»",
  euro: "€",
  pound: "£",
  yen: "¥",
  cent: "¢",
  times: "×",
  divide: "÷",
  plusmn: "±",
  deg: "°",
  larr: "←",
  uarr: "↑",
  rarr: "→",
  darr: "↓",
  check: "✓",
  cross: "✗",
};

const CHAR_TO_NAMED: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

export type HtmlEntityEncodeMode = "minimal" | "named-and-nonascii" | "hex-all";

export function encodeHtmlEntities(
  input: string,
  mode: HtmlEntityEncodeMode = "named-and-nonascii"
): ToolResult<string> {
  if (!input) return { ok: true, data: "", meta: { statusNote: "Ready" } };

  let out = "";
  for (const ch of input) {
    const cp = ch.codePointAt(0) ?? 0;
    if (mode === "minimal") {
      out += CHAR_TO_NAMED[ch] ?? ch;
    } else if (mode === "hex-all") {
      out += `&#x${cp.toString(16).toUpperCase()};`;
    } else {
      if (CHAR_TO_NAMED[ch]) {
        out += CHAR_TO_NAMED[ch];
      } else if (cp > 127) {
        const namedEntry = Object.entries(NAMED_TO_CHAR).find(([, val]) => val === ch);
        out += namedEntry ? `&${namedEntry[0]};` : `&#${cp};`;
      } else {
        out += ch;
      }
    }
  }

  return {
    ok: true,
    data: out,
    meta: { statusNote: `Encoded (${out.length} chars)` },
  };
}

export function decodeHtmlEntities(input: string): ToolResult<string> {
  if (!input) return { ok: true, data: "", meta: { statusNote: "Ready" } };

  const out = input.replace(
    /&(#x[0-9a-fA-F]+|#\d+|[a-zA-Z0-9]+);/g,
    (full, entity: string) => {
      if (entity.startsWith("#x") || entity.startsWith("#X")) {
        const cp = Number.parseInt(entity.slice(2), 16);
        return Number.isFinite(cp) && cp <= 0x10ffff ? String.fromCodePoint(cp) : full;
      }
      if (entity.startsWith("#")) {
        const cp = Number.parseInt(entity.slice(1), 10);
        return Number.isFinite(cp) && cp <= 0x10ffff ? String.fromCodePoint(cp) : full;
      }
      return NAMED_TO_CHAR[entity] ?? full;
    }
  );

  return {
    ok: true,
    data: out,
    meta: { statusNote: `Decoded (${out.length} chars)` },
  };
}
