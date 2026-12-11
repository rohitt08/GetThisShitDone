import type { ToolResult } from "@backend/catalog/types";

export interface Base64EncodeOptions {
  urlSafe?: boolean;
  wrap76?: boolean;
}

export interface DataUrlDecoded {
  mimeType: string;
  byteLength: number;
  textPreview: string | null;
  bytes: Uint8Array;
}

export function bytesToBase64(bytes: Uint8Array, urlSafe = false): string {
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  const b64 = btoa(binary);
  if (!urlSafe) return b64;
  return b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function base64ToBytes(encoded: string): ToolResult<Uint8Array> {
  const cleaned = encoded.trim().replace(/\s+/g, "");
  if (!cleaned) {
    return {
      ok: false,
      error: {
        title: "Empty Base64 input",
        reason: "Enter Base64 text to decode.",
        action: "Paste valid Base64 or a Data URL.",
      },
    };
  }

  let payload = cleaned;
  const dataUrlMatch = /^data:[^,]*;base64,(.+)$/i.exec(cleaned);
  if (dataUrlMatch) payload = dataUrlMatch[1]!;

  const normalized = payload.replace(/-/g, "+").replace(/_/g, "/");
  if (!/^[A-Za-z0-9+/]*={0,2}$/.test(normalized)) {
    return {
      ok: false,
      error: {
        title: "Invalid Base64 characters",
        reason: "Input contains characters outside the Base64 alphabet.",
        action: "Remove invalid symbols or check padding.",
      },
    };
  }

  const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "=");
  try {
    const binary = atob(padded);
    const out = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      out[i] = binary.charCodeAt(i);
    }
    return { ok: true, data: out };
  } catch (err) {
    return {
      ok: false,
      error: {
        title: "Invalid Base64 padding",
        reason: err instanceof Error ? err.message : "Could not decode Base64 string.",
        action: "Ensure input length is valid Base64.",
      },
    };
  }
}

export function encodeTextBase64(text: string, opts: Base64EncodeOptions = {}): ToolResult<string> {
  const bytes = new TextEncoder().encode(text);
  let out = bytesToBase64(bytes, opts.urlSafe);
  if (opts.wrap76) {
    out = out.match(/.{1,76}/g)?.join("\n") ?? out;
  }
  return {
    ok: true,
    data: out,
    meta: { statusNote: `${bytes.length} bytes -> ${out.length} chars` },
  };
}

export function decodeTextBase64(encoded: string): ToolResult<string> {
  const res = base64ToBytes(encoded);
  if (!res.ok) return res;
  try {
    const decoded = new TextDecoder("utf-8", { fatal: true }).decode(res.data);
    return {
      ok: true,
      data: decoded,
      meta: { statusNote: `Decoded ${res.data.length} UTF-8 bytes` },
    };
  } catch {
    const lossy = new TextDecoder("utf-8", { fatal: false }).decode(res.data);
    return {
      ok: true,
      data: lossy,
      meta: { statusNote: `Decoded ${res.data.length} bytes (binary/lossy UTF-8)` },
    };
  }
}
