import type { ToolResult } from "@backend/catalog/types";

export type JwtHmacAlg = "HS256" | "HS384" | "HS512";

export interface DecodedJwt {
  header: Record<string, unknown>;
  payload: Record<string, unknown>;
  signature: string;
  signingInput: string;
  algorithm: string;
  expiresAt?: string;
  isExpired?: boolean;
  issuedAt?: string;
  notBefore?: string;
}

function base64UrlToUint8(b64u: string): Uint8Array {
  const norm = b64u.replace(/-/g, "+").replace(/_/g, "/");
  const padded = norm.padEnd(Math.ceil(norm.length / 4) * 4, "=");
  const bin = atob(padded);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

function uint8ToBase64Url(bytes: Uint8Array): string {
  let bin = "";
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]!);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function formatClaimTimestamp(val: unknown): string | undefined {
  if (typeof val !== "number" || !Number.isFinite(val)) return undefined;
  return new Date(val * 1000).toISOString();
}

export function decodeJwt(token: string): ToolResult<DecodedJwt> {
  const cleaned = token.trim().replace(/^Bearer\s+/i, "");
  if (!cleaned) {
    return {
      ok: false,
      error: { title: "Empty token", reason: "Paste a JWT string (header.payload.signature).", action: "Enter a JWT or click Sample." },
    };
  }

  const parts = cleaned.split(".");
  if (parts.length !== 3) {
    return {
      ok: false,
      error: {
        title: "Invalid JWT structure",
        reason: `Expected 3 dot-separated parts, got ${parts.length}.`,
        action: "Verify header, payload, and signature segments.",
      },
    };
  }

  try {
    const decoder = new TextDecoder("utf-8", { fatal: true });
    const headerJson = decoder.decode(base64UrlToUint8(parts[0]!));
    const payloadJson = decoder.decode(base64UrlToUint8(parts[1]!));
    const header = JSON.parse(headerJson) as Record<string, unknown>;
    const payload = JSON.parse(payloadJson) as Record<string, unknown>;
    const exp = typeof payload.exp === "number" ? payload.exp : undefined;
    const isExpired = exp !== undefined ? Date.now() > exp * 1000 : undefined;

    return {
      ok: true,
      data: {
        header,
        payload,
        signature: parts[2]!,
        signingInput: `${parts[0]}.${parts[1]}`,
        algorithm: typeof header.alg === "string" ? header.alg : "none",
        expiresAt: formatClaimTimestamp(payload.exp),
        isExpired,
        issuedAt: formatClaimTimestamp(payload.iat),
        notBefore: formatClaimTimestamp(payload.nbf),
      },
      meta: {
        statusNote: `${typeof header.alg === "string" ? header.alg : "none"}${isExpired === true ? " · EXPIRED" : isExpired === false ? " · active" : ""}`,
      },
    };
  } catch (err) {
    return {
      ok: false,
      error: {
        title: "Malformed JWT segment",
        reason: err instanceof Error ? err.message : "Could not decode Base64Url JSON.",
        action: "Ensure header and payload are valid Base64Url-encoded JSON objects.",
      },
    };
  }
}

const HASH_MAP: Record<JwtHmacAlg, "SHA-256" | "SHA-384" | "SHA-512"> = {
  HS256: "SHA-256",
  HS384: "SHA-384",
  HS512: "SHA-512",
};

export async function signJwtHmac(
  payload: Record<string, unknown>,
  secret: string,
  alg: JwtHmacAlg = "HS256"
): Promise<ToolResult<string>> {
  if (!secret) {
    return {
      ok: false,
      error: { title: "Missing secret", reason: "Enter an HMAC signing secret.", action: "Provide a secret key." },
    };
  }
  const encoder = new TextEncoder();
  const headerPart = uint8ToBase64Url(encoder.encode(JSON.stringify({ alg, typ: "JWT" })));
  const payloadPart = uint8ToBase64Url(encoder.encode(JSON.stringify(payload)));
  const signingInput = `${headerPart}.${payloadPart}`;

  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: HASH_MAP[alg] },
    false,
    ["sign"]
  );
  const sigBuf = await crypto.subtle.sign("HMAC", key, encoder.encode(signingInput));
  const sigPart = uint8ToBase64Url(new Uint8Array(sigBuf));
  return {
    ok: true,
    data: `${signingInput}.${sigPart}`,
    meta: { statusNote: `Signed ${alg}` },
  };
}

export async function verifyJwtHmac(
  token: string,
  secret: string
): Promise<{ valid: boolean; reason: string }> {
  if (!secret) return { valid: false, reason: "Enter secret to verify" };
  const decoded = decodeJwt(token);
  if (!decoded.ok) return { valid: false, reason: decoded.error.reason };

  const alg = decoded.data.algorithm;
  if (alg !== "HS256" && alg !== "HS384" && alg !== "HS512") {
    return { valid: false, reason: `Signature check supports HMAC (HS256/384/512); token uses ${alg}` };
  }

  try {
    const encoder = new TextEncoder();
    const key = await crypto.subtle.importKey(
      "raw",
      encoder.encode(secret),
      { name: "HMAC", hash: HASH_MAP[alg] },
      false,
      ["verify"]
    );
    const sigBytes = base64UrlToUint8(decoded.data.signature);
    const sigCopy = new Uint8Array(sigBytes.length);
    sigCopy.set(sigBytes);
    const inputBytes = encoder.encode(decoded.data.signingInput);
    const ok = await crypto.subtle.verify("HMAC", key, sigCopy, inputBytes);
    return {
      valid: ok,
      reason: ok ? `Valid ${alg} signature` : `Signature mismatch for ${alg}`,
    };
  } catch (err) {
    return {
      valid: false,
      reason: err instanceof Error ? err.message : "Verification error",
    };
  }
}
