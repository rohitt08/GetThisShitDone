import { generateUuidV4 } from "./uuid";

export type MockFieldType =
  | "id"
  | "uuid"
  | "fullName"
  | "email"
  | "role"
  | "company"
  | "country"
  | "city"
  | "ipv4"
  | "boolean"
  | "amount"
  | "isoDate";

export interface MockFieldSpec {
  name: string;
  type: MockFieldType;
}

const FIRST_NAMES = ["Ada", "Grace", "Alan", "Margaret", "Linus", "Katherine", "Tim", "Radia", "Ken", "Barbara", "Donald", "Frances"];
const LAST_NAMES = ["Lovelace", "Hopper", "Turing", "Hamilton", "Torvalds", "Johnson", "Berners-Lee", "Perlman", "Thompson", "Liskov", "Knuth", "Allen"];
const ROLES = ["Engineer", "Designer", "Product Lead", "Security Analyst", "Staff SRE", "Data Architect"];
const COMPANIES = ["Acme Labs", "Northstar Data", "Orbit Cloud", "Paperclip Studio", "Cobalt Systems", "Atlas AI"];
const CITIES = ["London", "Tokyo", "San Francisco", "Berlin", "Toronto", "Singapore", "Austin", "Zurich"];
const COUNTRIES = ["UK", "JP", "US", "DE", "CA", "SG", "CH"];

function pick<T>(arr: readonly T[], rng: () => number): T {
  return arr[Math.floor(rng() * arr.length)]!;
}

function makeSeededRng(seed: number): () => number {
  let state = seed >>> 0 || 123456789;
  return () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return ((state >>> 0) % 1000000) / 1000000;
  };
}

export function generateMockRecords(
  fields: readonly MockFieldSpec[],
  rows: number,
  seed?: number
): Array<Record<string, unknown>> {
  const safeRows = Math.max(1, Math.min(500, rows));
  const rng = seed !== undefined ? makeSeededRng(seed) : () => {
    const arr = new Uint32Array(1);
    crypto.getRandomValues(arr);
    return arr[0]! / 0x100000000;
  };

  const out: Array<Record<string, unknown>> = [];
  for (let i = 0; i < safeRows; i++) {
    const first = pick(FIRST_NAMES, rng);
    const last = pick(LAST_NAMES, rng);
    const record: Record<string, unknown> = {};
    for (const f of fields) {
      if (!f.name.trim()) continue;
      switch (f.type) {
        case "id":
          record[f.name] = i + 1;
          break;
        case "uuid":
          record[f.name] = generateUuidV4();
          break;
        case "fullName":
          record[f.name] = `${first} ${last}`;
          break;
        case "email":
          record[f.name] = `${first.toLowerCase()}.${last.toLowerCase()}${i + 1}@example.com`;
          break;
        case "role":
          record[f.name] = pick(ROLES, rng);
          break;
        case "company":
          record[f.name] = pick(COMPANIES, rng);
          break;
        case "city":
          record[f.name] = pick(CITIES, rng);
          break;
        case "country":
          record[f.name] = pick(COUNTRIES, rng);
          break;
        case "ipv4":
          record[f.name] = `${Math.floor(rng() * 200) + 10}.${Math.floor(rng() * 255)}.${Math.floor(rng() * 255)}.${Math.floor(rng() * 250) + 1}`;
          break;
        case "boolean":
          record[f.name] = rng() > 0.35;
          break;
        case "amount":
          record[f.name] = Number((rng() * 950 + 15).toFixed(2));
          break;
        case "isoDate":
          record[f.name] = new Date(Date.now() - Math.floor(rng() * 90 * 86400 * 1000)).toISOString();
          break;
      }
    }
    out.push(record);
  }
  return out;
}

export function recordsToCsv(records: Array<Record<string, unknown>>): string {
  if (records.length === 0) return "";
  const headers = Object.keys(records[0]!);
  const esc = (v: unknown) => {
    const s = String(v ?? "");
    return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const lines = [headers.map(esc).join(",")];
  for (const r of records) {
    lines.push(headers.map((h) => esc(r[h])).join(","));
  }
  return lines.join("\n");
}
