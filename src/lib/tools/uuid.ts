export type IdKind = "uuid-v4" | "uuid-v7" | "nanoid" | "ulid";

function randomBytes(len: number): Uint8Array {
  const arr = new Uint8Array(len);
  crypto.getRandomValues(arr);
  return arr;
}

export function generateUuidV4(): string {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const b = randomBytes(16);
  b[6] = (b[6]! & 0x0f) | 0x40;
  b[8] = (b[8]! & 0x3f) | 0x80;
  const hex = Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

export function generateUuidV7(): string {
  const b = randomBytes(16);
  const ts = BigInt(Date.now());
  b[0] = Number((ts >> 40n) & 0xffn);
  b[1] = Number((ts >> 32n) & 0xffn);
  b[2] = Number((ts >> 24n) & 0xffn);
  b[3] = Number((ts >> 16n) & 0xffn);
  b[4] = Number((ts >> 8n) & 0xffn);
  b[5] = Number(ts & 0xffn);
  b[6] = (b[6]! & 0x0f) | 0x70;
  b[8] = (b[8]! & 0x3f) | 0x80;
  const hex = Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

const CROCKFORD = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";

export function generateUlid(): string {
  let ts = Date.now();
  let timePart = "";
  for (let i = 0; i < 10; i++) {
    timePart = CROCKFORD[ts % 32]! + timePart;
    ts = Math.floor(ts / 32);
  }
  const rnd = randomBytes(16);
  let randPart = "";
  for (let i = 0; i < 16; i++) {
    randPart += CROCKFORD[rnd[i]! & 31]!;
  }
  return timePart + randPart;
}

export const DEFAULT_NANOID_ALPHABET = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ_abcdefghijklmnopqrstuvwxyz-";

export function generateNanoId(size = 21, alphabet = DEFAULT_NANOID_ALPHABET): string {
  const cleanAlpha = alphabet.length >= 2 ? alphabet : DEFAULT_NANOID_ALPHABET;
  const mask = (2 << Math.floor(Math.log2(cleanAlpha.length - 1))) - 1;
  const step = Math.ceil((1.6 * mask * size) / cleanAlpha.length);
  let id = "";
  while (id.length < size) {
    const bytes = randomBytes(step);
    for (let i = 0; i < bytes.length && id.length < size; i++) {
      const idx = bytes[i]! & mask;
      if (idx < cleanAlpha.length) id += cleanAlpha[idx]!;
    }
  }
  return id;
}

export function generateIdsBatch(
  kind: IdKind,
  count: number,
  options: { nanoLength?: number; nanoAlphabet?: string; uppercase?: boolean; noHyphens?: boolean } = {}
): string[] {
  const safeCount = Math.max(1, Math.min(200, count));
  const out: string[] = [];
  for (let i = 0; i < safeCount; i++) {
    let id =
      kind === "uuid-v7"
        ? generateUuidV7()
        : kind === "ulid"
          ? generateUlid()
          : kind === "nanoid"
            ? generateNanoId(options.nanoLength ?? 21, options.nanoAlphabet)
            : generateUuidV4();
    if (options.noHyphens && (kind === "uuid-v4" || kind === "uuid-v7")) id = id.replace(/-/g, "");
    if (options.uppercase && kind !== "nanoid") id = id.toUpperCase();
    out.push(id);
  }
  return out;
}
