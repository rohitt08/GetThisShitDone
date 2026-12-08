import type { ToolResult } from "@/lib/registry/types";

export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE" | "HEAD" | "OPTIONS";
export type CodeTarget = "curl" | "fetch" | "axios" | "httpie";

export interface HttpHeaderPair {
  key: string;
  value: string;
  enabled: boolean;
}

export interface HttpRequestSpec {
  method: HttpMethod;
  url: string;
  headers: HttpHeaderPair[];
  body: string;
}

export interface HttpResponseResult {
  status: number;
  statusText: string;
  durationMs: number;
  sizeBytes: number;
  headers: Array<{ key: string; value: string }>;
  body: string;
}

function tokenizeShellArgs(command: string): string[] {
  const args: string[] = [];
  let current = "";
  let quote: "'" | '"' | null = null;
  let i = 0;
  const normalized = command.replace(/\\\r?\n/g, " ").trim();

  while (i < normalized.length) {
    const ch = normalized[i]!;
    if (quote) {
      if (ch === "\\" && quote === '"' && i + 1 < normalized.length) {
        current += normalized[i + 1]!;
        i += 2;
        continue;
      }
      if (ch === quote) quote = null;
      else current += ch;
      i += 1;
      continue;
    }
    if (ch === "'" || ch === '"') {
      quote = ch;
      i += 1;
      continue;
    }
    if (ch === "\\" && i + 1 < normalized.length) {
      current += normalized[i + 1]!;
      i += 2;
      continue;
    }
    if (/\s/.test(ch)) {
      if (current) {
        args.push(current);
        current = "";
      }
      i += 1;
      continue;
    }
    current += ch;
    i += 1;
  }
  if (current) args.push(current);
  return args;
}

export function parseCurlCommand(raw: string): ToolResult<HttpRequestSpec> {
  const trimmed = raw.trim();
  if (!trimmed) {
    return {
      ok: false,
      error: { title: "Empty cURL command", reason: "Paste a cURL command to import.", action: 'Example: curl -X POST https://api.example.com -H "Content-Type: application/json"' },
    };
  }
  const tokens = tokenizeShellArgs(trimmed);
  if (tokens.length === 0) {
    return { ok: false, error: { title: "Invalid cURL command", reason: "No arguments parsed.", action: "Paste a valid curl command." } };
  }

  let method: HttpMethod | null = null;
  let url = "";
  const headers: HttpHeaderPair[] = [];
  const dataParts: string[] = [];

  for (let i = 0; i < tokens.length; i++) {
    const tok = tokens[i]!;
    if (i === 0 && tok === "curl") continue;
    if ((tok === "-X" || tok === "--request") && tokens[i + 1]) {
      const m = tokens[++i]!.toUpperCase();
      if (["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD", "OPTIONS"].includes(m)) {
        method = m as HttpMethod;
      }
    } else if ((tok === "-H" || tok === "--header") && tokens[i + 1]) {
      const h = tokens[++i]!;
      const colon = h.indexOf(":");
      if (colon > 0) {
        headers.push({ key: h.slice(0, colon).trim(), value: h.slice(colon + 1).trim(), enabled: true });
      }
    } else if ((tok === "-d" || tok === "--data" || tok === "--data-raw" || tok === "--data-binary") && tokens[i + 1]) {
      dataParts.push(tokens[++i]!);
    } else if ((tok === "-u" || tok === "--user") && tokens[i + 1]) {
      headers.push({ key: "Authorization", value: `Basic ${btoa(tokens[++i]!)}`, enabled: true });
    } else if (tok === "--url" && tokens[i + 1]) {
      url = tokens[++i]!;
    } else if (!tok.startsWith("-") && !url) {
      url = tok;
    }
  }

  if (!url) {
    return {
      ok: false,
      error: { title: "No URL found in cURL", reason: "Could not locate a target URL in arguments.", action: "Include https://... in the curl command." },
    };
  }

  const body = dataParts.join("&");
  return {
    ok: true,
    data: {
      method: method ?? (body ? "POST" : "GET"),
      url,
      headers,
      body,
    },
    meta: { statusNote: "Parsed cURL command" },
  };
}

export function generateRequestCode(spec: HttpRequestSpec, target: CodeTarget): string {
  const activeHeaders = spec.headers.filter((h) => h.enabled && h.key.trim());
  const url = spec.url.trim() || "https://api.example.com/v1/items";
  const hasBody = spec.body.trim().length > 0 && spec.method !== "GET" && spec.method !== "HEAD";

  if (target === "curl") {
    const lines = [`curl -X ${spec.method} "${url}"`];
    for (const h of activeHeaders) {
      lines.push(`  -H "${h.key}: ${h.value.replace(/"/g, '\\"')}"`);
    }
    if (hasBody) {
      lines.push(`  -d '${spec.body.replace(/'/g, "'\\''")}'`);
    }
    return lines.join(" \\\n");
  }

  if (target === "httpie") {
    const lines = [`http ${spec.method} "${url}"`];
    for (const h of activeHeaders) lines.push(`  "${h.key}:${h.value}"`);
    if (hasBody) lines.push(`  <<< '${spec.body.replace(/'/g, "'\\''")}'`);
    return lines.join(" \\\n");
  }

  const headerObj = Object.fromEntries(activeHeaders.map((h) => [h.key, h.value]));

  if (target === "axios") {
    const cfg: Record<string, unknown> = { method: spec.method.toLowerCase(), url };
    if (activeHeaders.length > 0) cfg.headers = headerObj;
    if (hasBody) {
      try {
        cfg.data = JSON.parse(spec.body);
      } catch {
        cfg.data = spec.body;
      }
    }
    return `import axios from "axios";\n\nconst response = await axios(${JSON.stringify(cfg, null, 2)});\nconsole.log(response.data);`;
  }

  const init: Record<string, unknown> = { method: spec.method };
  if (activeHeaders.length > 0) init.headers = headerObj;
  if (hasBody) init.body = spec.body;
  return `const response = await fetch(${JSON.stringify(url)}, ${JSON.stringify(init, null, 2)});\nconst data = await response.text();\nconsole.log(response.status, data);`;
}

export async function sendHttpRequest(
  spec: HttpRequestSpec,
  signal?: AbortSignal
): Promise<ToolResult<HttpResponseResult>> {
  const url = spec.url.trim();
  if (!url) {
    return { ok: false, error: { title: "Missing URL", reason: "Enter an HTTP or HTTPS URL.", action: "Provide a target endpoint URL." } };
  }
  let normalizedUrl: string;
  try {
    normalizedUrl = new URL(/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(url) ? url : `https://${url}`).toString();
  } catch (err) {
    return {
      ok: false,
      error: { title: "Invalid URL", reason: err instanceof Error ? err.message : "Malformed URL.", action: "Check protocol and host." },
    };
  }

  const headers = new Headers();
  for (const h of spec.headers) {
    if (h.enabled && h.key.trim()) headers.append(h.key.trim(), h.value);
  }

  const start = performance.now();
  try {
    const hasBody = spec.body.length > 0 && spec.method !== "GET" && spec.method !== "HEAD";
    const res = await fetch(normalizedUrl, {
      method: spec.method,
      headers,
      body: hasBody ? spec.body : undefined,
      credentials: "omit",
      signal,
    });
    const text = await res.text();
    const durationMs = Math.round(performance.now() - start);
    const resHeaders: Array<{ key: string; value: string }> = [];
    res.headers.forEach((value, key) => resHeaders.push({ key, value }));
    return {
      ok: true,
      data: {
        status: res.status,
        statusText: res.statusText,
        durationMs,
        sizeBytes: new TextEncoder().encode(text).length,
        headers: resHeaders,
        body: text,
      },
      meta: { statusNote: `${res.status} ${res.statusText} · ${durationMs} ms` },
    };
  } catch (err) {
    return {
      ok: false,
      error: {
        title: "Request blocked or failed",
        reason: err instanceof Error ? err.message : "Network or CORS error.",
        action: "Browser requests require CORS headers on the target server (or generate a cURL command instead).",
      },
    };
  }
}
