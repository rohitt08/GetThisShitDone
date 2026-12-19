import type { ToolResult } from "@backend/catalog/types";

const DIGITS = "0123456789abcdefghijklmnopqrstuvwxyz";

export function convertNumberBase(
  input: string,
  fromBase: number
): ToolResult<{ dec: string; bin: string; oct: string; hex: string; custom?: string }> {
  const clean = input.trim().toLowerCase().replace(/[\s_]/g, "");
  if (!clean) {
    return { ok: false, error: { title: "Empty number", reason: "Enter an integer to convert.", action: "Example: 255, 0xff, or 11111111" } };
  }
  if (fromBase < 2 || fromBase > 36) {
    return { ok: false, error: { title: "Unsupported radix", reason: `Base ${fromBase} must be 2–36.`, action: "Pick a base between 2 and 36." } };
  }

  let body = clean;
  let negative = false;
  if (body.startsWith("-")) {
    negative = true;
    body = body.slice(1);
  }
  if (fromBase === 16 && body.startsWith("0x")) body = body.slice(2);
  if (fromBase === 2 && body.startsWith("0b")) body = body.slice(2);
  if (fromBase === 8 && body.startsWith("0o")) body = body.slice(2);

  let val = 0n;
  const bigBase = BigInt(fromBase);
  for (const ch of body) {
    const idx = DIGITS.indexOf(ch);
    if (idx === -1 || idx >= fromBase) {
      return {
        ok: false,
        error: {
          title: `Invalid digit for base ${fromBase}`,
          reason: `Character '${ch}' is invalid in radix ${fromBase}.`,
          action: "Use valid digits or change input base.",
        },
      };
    }
    val = val * bigBase + BigInt(idx);
  }
  if (negative) val = -val;

  return {
    ok: true,
    data: {
      dec: val.toString(10),
      bin: val.toString(2),
      oct: val.toString(8),
      hex: val.toString(16).toUpperCase(),
    },
    meta: { statusNote: `Decimal ${val.toString(10)}` },
  };
}

const ROMAN_PAIRS: ReadonlyArray<[number, string]> = [
  [1000, "M"], [900, "CM"], [500, "D"], [400, "CD"],
  [100, "C"], [90, "XC"], [50, "L"], [40, "XL"],
  [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"],
];

const ROMAN_MAP: Record<string, number> = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };

export function toRomanNumeral(num: number): ToolResult<string> {
  if (!Number.isInteger(num) || num < 1 || num > 3999) {
    return {
      ok: false,
      error: { title: "Roman range is 1–3999", reason: `Got ${num}.`, action: "Enter an integer from 1 to 3999." },
    };
  }
  let rem = num;
  let out = "";
  for (const [val, sym] of ROMAN_PAIRS) {
    while (rem >= val) {
      out += sym;
      rem -= val;
    }
  }
  return { ok: true, data: out };
}

export function fromRomanNumeral(roman: string): ToolResult<number> {
  const s = roman.trim().toUpperCase();
  if (!s || !/^[MDCLXVI]+$/.test(s)) {
    return { ok: false, error: { title: "Invalid Roman numeral", reason: `"${roman}" contains invalid characters.`, action: "Use I, V, X, L, C, D, M." } };
  }
  let total = 0;
  for (let i = 0; i < s.length; i++) {
    const cur = ROMAN_MAP[s[i]!]!;
    const next = ROMAN_MAP[s[i + 1] ?? ""] ?? 0;
    total += cur < next ? -cur : cur;
  }
  const canonical = toRomanNumeral(total);
  if (!canonical.ok || canonical.data !== s) {
    return { ok: false, error: { title: "Non-standard Roman numeral", reason: `Canonical representation of ${total} is ${canonical.ok ? canonical.data : "unknown"}.`, action: "Check subtractive notation." } };
  }
  return { ok: true, data: total };
}

const ONES = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
const SCALES = ["", "thousand", "million", "billion", "trillion"];

function chunkToWords(n: number): string {
  const parts: string[] = [];
  if (n >= 100) {
    parts.push(`${ONES[Math.floor(n / 100)]} hundred`);
    n %= 100;
  }
  if (n >= 20) {
    const t = TENS[Math.floor(n / 10)]!;
    const o = ONES[n % 10]!;
    parts.push(o ? `${t}-${o}` : t);
  } else if (n > 0) {
    parts.push(ONES[n]!);
  }
  return parts.join(" ");
}

export function integerToWords(n: number): string {
  if (n === 0) return "zero";
  if (!Number.isFinite(n)) return "";
  const neg = n < 0;
  let rem = Math.floor(Math.abs(n));
  const groups: string[] = [];
  let scaleIdx = 0;
  while (rem > 0 && scaleIdx < SCALES.length) {
    const chunk = rem % 1000;
    if (chunk > 0) {
      const words = chunkToWords(chunk);
      groups.unshift(SCALES[scaleIdx] ? `${words} ${SCALES[scaleIdx]}` : words);
    }
    rem = Math.floor(rem / 1000);
    scaleIdx += 1;
  }
  return `${neg ? "minus " : ""}${groups.join(" ")}`;
}

export function amountToChequeWords(raw: string, currency = "rupees"): ToolResult<string> {
  const num = Number(raw.replace(/[,$₹\s]/g, ""));
  if (!Number.isFinite(num) || num < 0 || num > 999999999999.99) {
    return { ok: false, error: { title: "Invalid amount", reason: "Enter a non-negative number up to 999B.", action: "Example: 1245.50" } };
  }
  const whole = Math.floor(num);
  const cents = Math.round((num - whole) * 100);
  const wholeWords = integerToWords(whole);
  const cap = wholeWords[0]!.toUpperCase() + wholeWords.slice(1);
  const subunit = currency.toLowerCase().includes("rupee") ? "paise" : "cents";
  if (cents === 0) return { ok: true, data: `${cap} ${currency} only` };
  return { ok: true, data: `${cap} ${currency} and ${integerToWords(cents)} ${subunit}` };
}
