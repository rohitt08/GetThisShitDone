import type { ToolResult } from "@backend/catalog/types";
import { base64ToBytes, bytesToBase64 } from "./base64";

const MAGIC = new Uint8Array([0x47, 0x54, 0x31, 0x00]); // GT1\0

async function deriveAesKey(passphrase: string, salt: Uint8Array): Promise<CryptoKey> {
  const raw = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(passphrase),
    "PBKDF2",
    false,
    ["deriveKey"]
  );
  const saltCopy = new Uint8Array(new ArrayBuffer(salt.length));
  saltCopy.set(salt);
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", salt: saltCopy, iterations: 250000, hash: "SHA-256" },
    raw,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );
}

export async function encryptBytesAesGcm(plain: Uint8Array, passphrase: string): Promise<ToolResult<Uint8Array>> {
  if (!passphrase) {
    return { ok: false, error: { title: "Missing password", reason: "Enter an encryption passphrase.", action: "Provide a strong password." } };
  }
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveAesKey(passphrase, salt);
  const plainCopy = new Uint8Array(new ArrayBuffer(plain.length));
  plainCopy.set(plain);
  const cipher = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, plainCopy));
  const out = new Uint8Array(MAGIC.length + salt.length + iv.length + cipher.length);
  out.set(MAGIC, 0);
  out.set(salt, MAGIC.length);
  out.set(iv, MAGIC.length + salt.length);
  out.set(cipher, MAGIC.length + salt.length + iv.length);
  return { ok: true, data: out, meta: { statusNote: `Encrypted ${out.length} bytes (AES-256-GCM)` } };
}

export async function decryptBytesAesGcm(payload: Uint8Array, passphrase: string): Promise<ToolResult<Uint8Array>> {
  if (!passphrase) {
    return { ok: false, error: { title: "Missing password", reason: "Enter decryption passphrase.", action: "Provide the password used to encrypt." } };
  }
  if (payload.length < 33 || payload[0] !== 0x47 || payload[1] !== 0x54 || payload[2] !== 0x31) {
    return { ok: false, error: { title: "Unrecognized encrypted format", reason: "Missing GetThisShitDone AES-GCM envelope header.", action: "Use ciphertext encrypted with GetThisShitDone." } };
  }
  const salt = new Uint8Array(new ArrayBuffer(16));
  salt.set(payload.subarray(4, 20));
  const iv = new Uint8Array(new ArrayBuffer(12));
  iv.set(payload.subarray(20, 32));
  const cipher = payload.subarray(32);
  try {
    const key = await deriveAesKey(passphrase, salt);
    const cipherCopy = new Uint8Array(new ArrayBuffer(cipher.length));
    cipherCopy.set(cipher);
    const plain = new Uint8Array(await crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, cipherCopy));
    return { ok: true, data: plain, meta: { statusNote: `Decrypted ${plain.length} bytes` } };
  } catch {
    return { ok: false, error: { title: "Decryption failed", reason: "Wrong password or tampered ciphertext.", action: "Verify your passphrase and entire payload." } };
  }
}

export async function encryptTextAesGcm(plainText: string, passphrase: string): Promise<ToolResult<string>> {
  if (!plainText) {
    return { ok: false, error: { title: "Empty plaintext", reason: "Enter text to encrypt.", action: "Type plaintext or click Sample." } };
  }
  const res = await encryptBytesAesGcm(new TextEncoder().encode(plainText), passphrase);
  if (!res.ok) return res;
  return { ok: true, data: `GTSD1:${bytesToBase64(res.data, true)}`, meta: res.meta };
}

export async function decryptTextAesGcm(armored: string, passphrase: string): Promise<ToolResult<string>> {
  const clean = armored.trim().replace(/^GTSD1:/, "");
  const bytesRes = base64ToBytes(clean);
  if (!bytesRes.ok) return bytesRes;
  const plainRes = await decryptBytesAesGcm(bytesRes.data, passphrase);
  if (!plainRes.ok) return plainRes;
  return {
    ok: true,
    data: new TextDecoder("utf-8", { fatal: false }).decode(plainRes.data),
    meta: plainRes.meta,
  };
}
