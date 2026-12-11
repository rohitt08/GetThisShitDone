import type { ToolResult } from "@backend/catalog/types";

export type KeyAlgorithm = "rsa-2048" | "rsa-3072" | "rsa-4096" | "ecdsa-p256" | "ed25519";

export interface GeneratedKeyPair {
  algorithmLabel: string;
  publicPem: string;
  privatePem: string;
  sshPublicKey: string;
  jwkPublic: string;
  jwkPrivate: string;
  fingerprintSha256: string;
}

function arrayBufferToBase64(buf: ArrayBuffer): string {
  const bytes = new Uint8Array(buf);
  let bin = "";
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]!);
  return btoa(bin);
}

function formatPem(label: string, der: ArrayBuffer): string {
  const b64 = arrayBufferToBase64(der);
  const lines = b64.match(/.{1,64}/g) ?? [b64];
  return `-----BEGIN ${label}-----\n${lines.join("\n")}\n-----END ${label}-----`;
}

function encodeSshUint32(n: number): Uint8Array {
  const buf = new Uint8Array(4);
  new DataView(buf.buffer).setUint32(0, n, false);
  return buf;
}

function encodeSshString(data: Uint8Array | string): Uint8Array {
  const raw = typeof data === "string" ? new TextEncoder().encode(data) : data;
  const out = new Uint8Array(4 + raw.length);
  out.set(encodeSshUint32(raw.length), 0);
  out.set(raw, 4);
  return out;
}

function encodeSshMpint(b64Url: string): Uint8Array {
  const norm = b64Url.replace(/-/g, "+").replace(/_/g, "/");
  const bin = atob(norm.padEnd(Math.ceil(norm.length / 4) * 4, "="));
  const raw = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) raw[i] = bin.charCodeAt(i);
  const needsZero = (raw[0] ?? 0) & 0x80;
  const finalBytes = needsZero ? new Uint8Array([0, ...raw]) : raw;
  return encodeSshString(finalBytes);
}

function concatUint8(chunks: Uint8Array[]): Uint8Array {
  const total = chunks.reduce((s, c) => s + c.length, 0);
  const out = new Uint8Array(total);
  let offset = 0;
  for (const c of chunks) {
    out.set(c, offset);
    offset += c.length;
  }
  return out;
}

export async function generateCryptoKeyPair(
  alg: KeyAlgorithm,
  comment = "user@getthisshitdone.com"
): Promise<ToolResult<GeneratedKeyPair>> {
  try {
    let keyPair: CryptoKeyPair;
    let algorithmLabel = "";

    if (alg.startsWith("rsa-")) {
      const modulusLength = alg === "rsa-4096" ? 4096 : alg === "rsa-3072" ? 3072 : 2048;
      algorithmLabel = `RSA-${modulusLength}`;
      keyPair = await crypto.subtle.generateKey(
        {
          name: "RSASSA-PKCS1-v1_5",
          modulusLength,
          publicExponent: new Uint8Array([1, 0, 1]),
          hash: "SHA-256",
        },
        true,
        ["sign", "verify"]
      );
    } else if (alg === "ecdsa-p256") {
      algorithmLabel = "ECDSA P-256";
      keyPair = await crypto.subtle.generateKey(
        { name: "ECDSA", namedCurve: "P-256" },
        true,
        ["sign", "verify"]
      );
    } else {
      try {
        algorithmLabel = "Ed25519";
        keyPair = (await crypto.subtle.generateKey(
          { name: "Ed25519" },
          true,
          ["sign", "verify"]
        )) as CryptoKeyPair;
      } catch {
        algorithmLabel = "ECDSA P-256 (Ed25519 fallback)";
        keyPair = await crypto.subtle.generateKey(
          { name: "ECDSA", namedCurve: "P-256" },
          true,
          ["sign", "verify"]
        );
      }
    }

    const [spki, pkcs8, jwkPub, jwkPriv] = await Promise.all([
      crypto.subtle.exportKey("spki", keyPair.publicKey),
      crypto.subtle.exportKey("pkcs8", keyPair.privateKey),
      crypto.subtle.exportKey("jwk", keyPair.publicKey),
      crypto.subtle.exportKey("jwk", keyPair.privateKey),
    ]);

    const digest = await crypto.subtle.digest("SHA-256", spki);
    const fingerprintSha256 = `SHA256:${arrayBufferToBase64(digest).replace(/=+$/, "")}`;

    let sshPublicKey = "";
    if (jwkPub.kty === "RSA" && jwkPub.e && jwkPub.n) {
      const blob = concatUint8([
        encodeSshString("ssh-rsa"),
        encodeSshMpint(jwkPub.e),
        encodeSshMpint(jwkPub.n),
      ]);
      const copy = new ArrayBuffer(blob.byteLength);
      new Uint8Array(copy).set(blob);
      sshPublicKey = `ssh-rsa ${arrayBufferToBase64(copy)} ${comment}`;
    } else if (jwkPub.kty === "EC" && jwkPub.x && jwkPub.y) {
      const normX = encodeSshMpint(jwkPub.x);
      const normY = encodeSshMpint(jwkPub.y);
      const xRaw = normX.slice(4);
      const yRaw = normY.slice(4);
      const q = new Uint8Array([0x04, ...xRaw.slice(-32), ...yRaw.slice(-32)]);
      const blob = concatUint8([
        encodeSshString("ecdsa-sha2-nistp256"),
        encodeSshString("nistp256"),
        encodeSshString(q),
      ]);
      const copy = new ArrayBuffer(blob.byteLength);
      new Uint8Array(copy).set(blob);
      sshPublicKey = `ecdsa-sha2-nistp256 ${arrayBufferToBase64(copy)} ${comment}`;
    } else if (jwkPub.kty === "OKP" && jwkPub.x) {
      const norm = jwkPub.x.replace(/-/g, "+").replace(/_/g, "/");
      const bin = atob(norm.padEnd(Math.ceil(norm.length / 4) * 4, "="));
      const raw = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) raw[i] = bin.charCodeAt(i);
      const blob = concatUint8([encodeSshString("ssh-ed25519"), encodeSshString(raw)]);
      const copy = new ArrayBuffer(blob.byteLength);
      new Uint8Array(copy).set(blob);
      sshPublicKey = `ssh-ed25519 ${arrayBufferToBase64(copy)} ${comment}`;
    }

    return {
      ok: true,
      data: {
        algorithmLabel,
        publicPem: formatPem("PUBLIC KEY", spki),
        privatePem: formatPem("PRIVATE KEY", pkcs8),
        sshPublicKey,
        jwkPublic: JSON.stringify(jwkPub, null, 2),
        jwkPrivate: JSON.stringify(jwkPriv, null, 2),
        fingerprintSha256,
      },
      meta: { statusNote: `Generated ${algorithmLabel}` },
    };
  } catch (err) {
    return {
      ok: false,
      error: {
        title: "Key generation failed",
        reason: err instanceof Error ? err.message : "Web Crypto could not generate keys.",
        action: "Try RSA-2048 or ECDSA P-256.",
      },
    };
  }
}
