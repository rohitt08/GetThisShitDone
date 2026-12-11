import type { ToolResult } from "@backend/catalog/types";

export interface DigestResult {
  md5: string;
  sha1: string;
  sha256: string;
  sha384: string;
  sha512: string;
  crc32: string;
  byteLength: number;
}

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[i] = c >>> 0;
  }
  return table;
})();

export function computeCrc32(bytes: Uint8Array): string {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc = CRC_TABLE[(crc ^ bytes[i]!) & 0xff]! ^ (crc >>> 8);
  }
  return ((crc ^ 0xffffffff) >>> 0).toString(16).padStart(8, "0");
}

function add32(x: number, y: number): number {
  return (x + y) | 0;
}

function rotl(num: number, cnt: number): number {
  return (num << cnt) | (num >>> (32 - cnt));
}

export function computeMd5Hex(input: Uint8Array): string {
  const len = input.length;
  const bitLen = len * 8;
  const paddedLen = (((len + 8) >> 6) + 1) << 6;
  const buf = new Uint8Array(paddedLen);
  buf.set(input);
  buf[len] = 0x80;
  const view = new DataView(buf.buffer);
  view.setUint32(paddedLen - 8, bitLen >>> 0, true);
  view.setUint32(paddedLen - 4, Math.floor(bitLen / 0x100000000) >>> 0, true);

  let a0 = 0x67452301 | 0;
  let b0 = 0xefcdab89 | 0;
  let c0 = 0x98badcfe | 0;
  let d0 = 0x10325476 | 0;

  const S = [
    7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22,
    5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20,
    4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23,
    6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21,
  ];
  const K = new Int32Array(64);
  for (let i = 0; i < 64; i++) {
    K[i] = Math.floor(Math.abs(Math.sin(i + 1)) * 0x100000000) | 0;
  }

  for (let offset = 0; offset < paddedLen; offset += 64) {
    const M = new Int32Array(16);
    for (let j = 0; j < 16; j++) M[j] = view.getInt32(offset + j * 4, true);

    let A = a0;
    let B = b0;
    let C = c0;
    let D = d0;

    for (let i = 0; i < 64; i++) {
      let f = 0;
      let g = 0;
      if (i < 16) {
        f = (B & C) | (~B & D);
        g = i;
      } else if (i < 32) {
        f = (D & B) | (~D & C);
        g = (5 * i + 1) % 16;
      } else if (i < 48) {
        f = B ^ C ^ D;
        g = (3 * i + 5) % 16;
      } else {
        f = C ^ (B | ~D);
        g = (7 * i) % 16;
      }
      const temp = D;
      D = C;
      C = B;
      B = add32(B, rotl(add32(add32(A, f), add32(K[i]!, M[g]!)), S[i]!));
      A = temp;
    }

    a0 = add32(a0, A);
    b0 = add32(b0, B);
    c0 = add32(c0, C);
    d0 = add32(d0, D);
  }

  const out = new Uint8Array(16);
  const outView = new DataView(out.buffer);
  outView.setInt32(0, a0, true);
  outView.setInt32(4, b0, true);
  outView.setInt32(8, c0, true);
  outView.setInt32(12, d0, true);
  return Array.from(out, (b) => b.toString(16).padStart(2, "0")).join("");
}

function toHex(buf: ArrayBuffer): string {
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
}

export async function computeAllHashes(bytes: Uint8Array): Promise<ToolResult<DigestResult>> {
  const copy = new Uint8Array(bytes.length);
  copy.set(bytes);

  const [sha1, sha256, sha384, sha512] = await Promise.all([
    crypto.subtle.digest("SHA-1", copy),
    crypto.subtle.digest("SHA-256", copy),
    crypto.subtle.digest("SHA-384", copy),
    crypto.subtle.digest("SHA-512", copy),
  ]);

  return {
    ok: true,
    data: {
      md5: computeMd5Hex(bytes),
      crc32: computeCrc32(bytes),
      sha1: toHex(sha1),
      sha256: toHex(sha256),
      sha384: toHex(sha384),
      sha512: toHex(sha512),
      byteLength: bytes.length,
    },
    meta: { statusNote: `Hashed ${bytes.length} bytes` },
  };
}

export async function computeHmacHex(
  text: string,
  secret: string,
  alg: "SHA-256" | "SHA-384" | "SHA-512" | "SHA-1"
): Promise<ToolResult<string>> {
  if (!secret) {
    return {
      ok: false,
      error: { title: "Missing HMAC key", reason: "Enter a secret key to compute HMAC.", action: "Provide an HMAC key." },
    };
  }
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: alg },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, encoder.encode(text));
  return {
    ok: true,
    data: toHex(sig),
    meta: { statusNote: `HMAC-${alg}` },
  };
}
