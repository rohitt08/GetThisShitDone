import type { ToolResult } from "@backend/catalog/types";

export const TRACKING_PARAMS = new Set([
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
  "utm_id",
  "fbclid",
  "gclid",
  "dclid",
  "gbraid",
  "wbraid",
  "msclkid",
  "mc_cid",
  "mc_eid",
  "igshid",
  "ref_src",
  "_hsenc",
  "_hsmi",
  "mkt_tok",
  "yclid",
]);

export function encodeUrlText(input: string, fullUri = false): ToolResult<string> {
  try {
    const out = fullUri ? encodeURI(input) : encodeURIComponent(input);
    return { ok: true, data: out, meta: { statusNote: `${out.length} chars` } };
  } catch (err) {
    return {
      ok: false,
      error: {
        title: "URL encode error",
        reason: err instanceof Error ? err.message : "Invalid UTF-16 sequence.",
        action: "Check surrogate characters in input.",
      },
    };
  }
}

export function decodeUrlText(input: string, plusAsSpace = true): ToolResult<string> {
  try {
    const normalized = plusAsSpace ? input.replace(/\+/g, " ") : input;
    const out = decodeURIComponent(normalized);
    return { ok: true, data: out, meta: { statusNote: `${out.length} chars` } };
  } catch {
    return {
      ok: false,
      error: {
        title: "Malformed URL encoding",
        reason: "Input contains an incomplete or invalid %XX escape sequence.",
        action: "Verify hexadecimal escapes like %20 or %2F.",
      },
    };
  }
}

export interface ParsedUrlInfo {
  href: string;
  protocol: string;
  origin: string;
  username: string;
  password: string;
  hostname: string;
  port: string;
  pathname: string;
  hash: string;
  params: Array<{ key: string; value: string; tracking: boolean }>;
}

export function parseUrlDetails(rawUrl: string): ToolResult<ParsedUrlInfo> {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return {
      ok: false,
      error: { title: "Empty URL", reason: "Enter a URL to inspect.", action: "Paste https://example.com/... or click Sample." },
    };
  }

  try {
    const candidate = /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed) ? trimmed : `https://${trimmed}`;
    const url = new URL(candidate);
    const params: ParsedUrlInfo["params"] = [];
    url.searchParams.forEach((value, key) => {
      params.push({
        key,
        value,
        tracking: TRACKING_PARAMS.has(key.toLowerCase()),
      });
    });

    return {
      ok: true,
      data: {
        href: url.href,
        protocol: url.protocol,
        origin: url.origin,
        username: url.username,
        password: url.password,
        hostname: url.hostname,
        port: url.port,
        pathname: url.pathname,
        hash: url.hash,
        params,
      },
      meta: { statusNote: `${params.length} query params` },
    };
  } catch (err) {
    return {
      ok: false,
      error: {
        title: "Invalid URL",
        reason: err instanceof Error ? err.message : "Could not parse URL.",
        action: "Include a valid domain or protocol (e.g. https://getthisshitdone.com).",
      },
    };
  }
}

export function cleanTrackingUrl(rawUrl: string): ToolResult<{ cleaned: string; removedCount: number; removedKeys: string[] }> {
  const parsed = parseUrlDetails(rawUrl);
  if (!parsed.ok) return parsed;
  const u = new URL(parsed.data.href);
  const removedKeys: string[] = [];
  for (const key of Array.from(u.searchParams.keys())) {
    const lower = key.toLowerCase();
    if (TRACKING_PARAMS.has(lower) || lower.startsWith("utm_")) {
      u.searchParams.delete(key);
      removedKeys.push(key);
    }
  }
  return {
    ok: true,
    data: {
      cleaned: u.toString(),
      removedCount: removedKeys.length,
      removedKeys,
    },
    meta: { statusNote: `Removed ${removedKeys.length} tracking params` },
  };
}

export function buildUrlWithParams(
  baseUrl: string,
  pairs: ReadonlyArray<{ key: string; value: string; enabled?: boolean }>
): ToolResult<string> {
  const trimmed = baseUrl.trim() || "https://example.com/";
  try {
    const u = new URL(/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed) ? trimmed : `https://${trimmed}`);
    u.search = "";
    for (const row of pairs) {
      if (row.enabled === false) continue;
      if (!row.key.trim()) continue;
      u.searchParams.append(row.key.trim(), row.value);
    }
    return { ok: true, data: u.toString(), meta: { statusNote: "Built URL" } };
  } catch (err) {
    return {
      ok: false,
      error: {
        title: "Invalid base URL",
        reason: err instanceof Error ? err.message : "Could not construct URL.",
        action: "Provide a valid base URL.",
      },
    };
  }
}
