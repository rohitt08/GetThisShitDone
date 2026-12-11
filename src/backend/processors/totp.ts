import type { ToolResult } from "@backend/catalog/types";
import { decodeBase32, encodeBase32 } from "./encoding";

export interface TotpOptions {
  secret: string;
  digits?: 6 | 7 | 8;
  period?: number;
  algorithm?: "SHA-1" | "SHA-256" | "SHA-512";
  timestampMs?: number;
}

export interface TotpOutput {
  code: string;
  remainingSeconds: number;
  period: number;
  otpauthUri: string;
}

export function generateRandomBase32Secret(byteLen = 20): string {
  const bytes = new Uint8Array(byteLen);
  crypto.getRandomValues(bytes);
  return encodeBase32(bytes).replace(/=+$/, "");
}

export async function generateTotpCode(
  options: TotpOptions,
  issuer = "GetThisShitDone",
  account = "user@getthisshitdone.com"
): Promise<ToolResult<TotpOutput>> {
  const cleanSecret = options.secret.trim().replace(/\s+/g, "").toUpperCase();
  if (!cleanSecret) {
    return {
      ok: false,
      error: { title: "Missing TOTP secret", reason: "Enter a Base32 TOTP secret.", action: "Paste a secret or click Generate secret." },
    };
  }

  const keyRes = decodeBase32(cleanSecret);
  if (!keyRes.ok) return keyRes;

  const digits = options.digits ?? 6;
  const period = Math.max(5, Math.min(300, Math.floor(options.period ?? 30)));
  const alg = options.algorithm ?? "SHA-1";
  const nowSec = Math.floor((options.timestampMs ?? Date.now()) / 1000);
  const counter = Math.floor(nowSec / period);
  const remainingSeconds = period - (nowSec % period);

  const counterBytes = new Uint8Array(8);
  let val = BigInt(counter);
  for (let i = 7; i >= 0; i--) {
    counterBytes[i] = Number(val & 0xffn);
    val >>= 8n;
  }

  const keyCopy = new Uint8Array(keyRes.data.length);
  keyCopy.set(keyRes.data);

  const cryptoKey = await crypto.subtle.importKey(
    "raw",
    keyCopy,
    { name: "HMAC", hash: alg },
    false,
    ["sign"]
  );
  const sig = new Uint8Array(await crypto.subtle.sign("HMAC", cryptoKey, counterBytes));
  const offset = sig[sig.length - 1]! & 0x0f;
  const binCode =
    ((sig[offset]! & 0x7f) << 24) |
    ((sig[offset + 1]! & 0xff) << 16) |
    ((sig[offset + 2]! & 0xff) << 8) |
    (sig[offset + 3]! & 0xff);

  const mod = 10 ** digits;
  const code = String(binCode % mod).padStart(digits, "0");

  const label = encodeURIComponent(`${issuer}:${account}`);
  const algParam = alg.replace("-", "");
  const otpauthUri = `otpauth://totp/${label}?secret=${cleanSecret}&issuer=${encodeURIComponent(issuer)}&algorithm=${algParam}&digits=${digits}&period=${period}`;

  return {
    ok: true,
    data: { code, remainingSeconds, period, otpauthUri },
    meta: { statusNote: `${digits}-digit TOTP (${remainingSeconds}s left)` },
  };
}
