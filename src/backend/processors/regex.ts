import type { ToolResult } from "@backend/catalog/types";

export interface RegexMatchGroup {
  index: number;
  name?: string;
  value: string;
}

export interface RegexMatchItem {
  matchNumber: number;
  start: number;
  end: number;
  fullMatch: string;
  groups: RegexMatchGroup[];
}

export interface RegexRunResult {
  matches: RegexMatchItem[];
  replacedText: string;
  matchCount: number;
  durationMs: number;
}

export interface RegexPresetItem {
  id: string;
  name: string;
  category: string;
  pattern: string;
  flags: string;
  sampleText: string;
  description: string;
}

export const REGEX_PATTERNS: readonly RegexPresetItem[] = [
  {
    id: "email",
    name: "Email Address",
    category: "Contact",
    pattern: "([\\w.+-]+)@([\\w.-]+\\.[a-zA-Z]{2,})",
    flags: "g",
    sampleText: "Contact: ada@example.com, grace.hopper@navy.mil\nSupport: help+vip@getthisshitdone.com",
    description: "Matches standard email addresses with local-part and domain capture groups.",
  },
  {
    id: "url",
    name: "HTTP / HTTPS URL",
    category: "Web",
    pattern: "https?:\\/\\/([\\w.-]+)(:\\d+)?(\\/[^\\s?#]*)?(\\?[^\\s#]*)?(#[^\\s]*)?",
    flags: "g",
    sampleText: "Visit https://getthisshitdone.com/developer/?tab=regex#test or http://localhost:3000/api",
    description: "Captures protocol host, optional port, path, query string, and hash fragment.",
  },
  {
    id: "iso-date",
    name: "ISO 8601 Date",
    category: "Date/Time",
    pattern: "\\b(\\d{4})-(0[1-9]|1[0-2])-(0[1-9]|[12]\\d|3[01])\\b",
    flags: "g",
    sampleText: "Events: due 2026-03-14 or 2026-12-08 (invalid: 2026-13-40).",
    description: "Matches YYYY-MM-DD dates with capture groups for year, month, and day.",
  },
  {
    id: "semver",
    name: "Semantic Version",
    category: "Code",
    pattern: "\\bv?(0|[1-9]\\d*)\\.(0|[1-9]\\d*)\\.(0|[1-9]\\d*)(?:-([0-9A-Za-z-.]+))?(?:\\+([0-9A-Za-z-.]+))?\\b",
    flags: "gm",
    sampleText: "v1.0.0\n2.14.3-beta.1+build.42\n0.1.0",
    description: "Matches SemVer 2.0.0 strings with major, minor, patch, pre-release, and metadata.",
  },
  {
    id: "uuid",
    name: "UUID (v1–v7)",
    category: "Data",
    pattern: "\\b[0-9a-f]{8}-[0-9a-f]{4}-[1-7][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\\b",
    flags: "gi",
    sampleText: "Primary: 550e8400-e29b-41d4-a716-446655440000\nBackup: 0195a3d2-81c4-7a10-910b-123456789abc",
    description: "Matches canonical 36-character RFC 4122/9562 hyphenated UUIDs.",
  },
  {
    id: "ipv4",
    name: "IPv4 Address",
    category: "Network",
    pattern: "\\b((25[0-5]|2[0-4]\\d|1\\d{2}|[1-9]?\\d)\\.){3}(25[0-5]|2[0-4]\\d|1\\d{2}|[1-9]?\\d)\\b",
    flags: "g",
    sampleText: "Hosts: 192.168.1.1, 10.0.0.255, invalid 256.1.1.1",
    description: "Strict octet-validated IPv4 matcher (0.0.0.0 – 255.255.255.255).",
  },
  {
    id: "hex-color",
    name: "Hex Color",
    category: "Design",
    pattern: "#([0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})\\b",
    flags: "g",
    sampleText: "Palette: #4d6fff #ffd84d #111 #ffffff80",
    description: "Matches 3, 4, 6, and 8-digit CSS hex colors.",
  },
  {
    id: "jwt",
    name: "JWT Token",
    category: "Security",
    pattern: "\\beyJ[A-Za-z0-9_-]+\\.[A-Za-z0-9_-]+\\.[A-Za-z0-9_-]*\\b",
    flags: "g",
    sampleText: "Authorization: Bearer eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxMjMifQ.signature123",
    description: "Matches compact three-part base64url JSON Web Tokens.",
  },
  {
    id: "slug",
    name: "URL Slug",
    category: "Web",
    pattern: "^[a-z0-9]+(?:-[a-z0-9]+)*$",
    flags: "gm",
    sampleText: "regex-tester\njson-studio\nInvalid_Slug",
    description: "Validates lowercase hyphen-separated slugs.",
  },
];

const MAX_MATCHES = 5000;

export function runRegexMatch(
  pattern: string,
  flags: string,
  text: string,
  replacement?: string
): ToolResult<RegexRunResult> {
  if (!pattern) {
    return {
      ok: true,
      data: { matches: [], replacedText: text, matchCount: 0, durationMs: 0 },
      meta: { statusNote: "Enter a pattern" },
    };
  }

  let re: RegExp;
  try {
    re = new RegExp(pattern, flags);
  } catch (err) {
    return {
      ok: false,
      error: {
        title: "Invalid Regular Expression",
        reason: err instanceof Error ? err.message : "Syntax error in pattern.",
        action: "Check escaping, brackets, or flags.",
      },
    };
  }

  const startMs = typeof performance !== "undefined" ? performance.now() : Date.now();
  const matches: RegexMatchItem[] = [];

  if (re.global) {
    re.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = re.exec(text)) !== null) {
      if (matches.length >= MAX_MATCHES) break;
      const groups: RegexMatchGroup[] = [];
      for (let i = 1; i < m.length; i++) {
        groups.push({ index: i, value: m[i] ?? "" });
      }
      if (m.groups) {
        for (const [name, val] of Object.entries(m.groups)) {
          const hit = groups.find((g) => g.value === (val ?? "") && !g.name);
          if (hit) hit.name = name;
        }
      }
      matches.push({
        matchNumber: matches.length + 1,
        start: m.index,
        end: m.index + m[0].length,
        fullMatch: m[0],
        groups,
      });
      if (m[0].length === 0) {
        re.lastIndex += 1;
        if (re.lastIndex > text.length) break;
      }
    }
  } else {
    const m = re.exec(text);
    if (m) {
      const groups: RegexMatchGroup[] = [];
      for (let i = 1; i < m.length; i++) {
        groups.push({ index: i, value: m[i] ?? "" });
      }
      matches.push({
        matchNumber: 1,
        start: m.index,
        end: m.index + m[0].length,
        fullMatch: m[0],
        groups,
      });
    }
  }

  let replacedText = text;
  if (replacement !== undefined) {
    try {
      replacedText = text.replace(new RegExp(pattern, flags), replacement);
    } catch {
      replacedText = text;
    }
  }

  const endMs = typeof performance !== "undefined" ? performance.now() : Date.now();
  const durationMs = Math.max(0.1, Number((endMs - startMs).toFixed(1)));

  return {
    ok: true,
    data: {
      matches,
      replacedText,
      matchCount: matches.length,
      durationMs,
    },
    meta: {
      statusNote: `${matches.length} ${matches.length === 1 ? "match" : "matches"} · ${durationMs} ms`,
    },
  };
}
