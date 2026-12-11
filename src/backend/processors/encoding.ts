import type { ToolResult } from "@backend/catalog/types";

export type EncodingCodec =
  | "hex"
  | "binary"
  | "decimal"
  | "octal"
  | "unicode-escape"
  | "codepoints"
  | "base32"
  | "rot13"
  | "morse";

const BASE32_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

const MORSE_MAP: Record<string, string> = {
  A: ".-", B: "-...", C: "-.-.", D: "-..", E: ".", F: "..-.", G: "--.", H: "....",
  I: "..", J: ".---", K: "-.-", L: ".-..", M: "--", N: "-.", O: "---", P: ".--.",
  Q: "--.-", R: ".-.", S: "...", T: "-", U: "..-", V: "...-", W: ".--", X: "-..-",
  Y: "-.--", Z: "--..",
  "0": "-----", "1": ".----", "2": "..---", "3": "...--", "4": "....-",
  "5": ".....", "6": "-....", "7": "--...", "8": "---..", "9": "----.",
  ".": ".-.-.-", ",": "--..--", "?": "..--..", "'": ".----.", "!": "-.-.--",
  "/": "-..-.", "(": "-.--.", ")": "-.--.-", "&": ".-...", ":": "---...",
  ";": "-.-.-.", "=": "-...-", "+": ".-.-.", "-": "-....-", _: "..--.-",
  '"': ".-..-.", "$": "...-..-", "@": ".--.-.",
};

const REVERSE_MORSE = new Map(Object.entries(MORSE_MAP).map(([k, v]) => [v, k]));

export function encodeBase32(bytes: Uint8Array): string {
  let bits = 0;
  let value = 0;
  let output = "";
  for (const b of bytes) {
    value = (value << 8) | b;
    bits += 8;
    while (bits >= 5) {
      output += BASE32_ALPHABET[(value >>> (bits - 5)) & 31]!;
      bits -= 5;
    }
  }
  if (bits > 0) {
    output += BASE32_ALPHABET[(value << (5 - bits)) & 31]!;
  }
  while (output.length % 8 !== 0) output += "=";
  return output;
}

export function decodeBase32(input: string): ToolResult<Uint8Array> {
  const clean = input.toUpperCase().replace(/\s+/g, "").replace(/=+$/, "");
  if (!clean) return { ok: true, data: new Uint8Array() };
  let bits = 0;
  let value = 0;
  const out: number[] = [];
  for (const ch of clean) {
    const idx = BASE32_ALPHABET.indexOf(ch);
    if (idx === -1) {
      return {
        ok: false,
        error: {
          title: "Invalid Base32 input",
          reason: `Unexpected character '${ch}'. Base32 only allows A–Z and 2–7.`,
          action: "Remove invalid characters or check padding.",
        },
      };
    }
    value = (value << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      out.push((value >>> (bits - 8)) & 0xff);
      bits -= 8;
    }
  }
  return { ok: true, data: new Uint8Array(out) };
}

export function rot13Transform(text: string): string {
  return text.replace(/[a-zA-Z]/g, (c) => {
    const base = c <= "Z" ? 65 : 97;
    return String.fromCharCode(((c.charCodeAt(0) - base + 13) % 26) + base);
  });
}

export function transformEncoding(
  input: string,
  codec: EncodingCodec,
  dir: "encode" | "decode"
): ToolResult<string> {
  if (!input && dir === "decode") {
    return { ok: true, data: "", meta: { statusNote: "Ready" } };
  }

  const encoder = new TextEncoder();
  const decoder = new TextDecoder("utf-8", { fatal: false });

  if (dir === "encode") {
    const bytes = encoder.encode(input);
    switch (codec) {
      case "hex":
        return { ok: true, data: Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join(" ") };
      case "binary":
        return { ok: true, data: Array.from(bytes, (b) => b.toString(2).padStart(8, "0")).join(" ") };
      case "decimal":
        return { ok: true, data: Array.from(bytes, (b) => String(b)).join(" ") };
      case "octal":
        return { ok: true, data: Array.from(bytes, (b) => b.toString(8).padStart(3, "0")).join(" ") };
      case "base32":
        return { ok: true, data: encodeBase32(bytes) };
      case "rot13":
        return { ok: true, data: rot13Transform(input) };
      case "unicode-escape":
        return {
          ok: true,
          data: Array.from(input, (ch) => {
            const cp = ch.codePointAt(0) ?? 0;
            return cp <= 0xffff
              ? `\\u${cp.toString(16).padStart(4, "0")}`
              : `\\u{${cp.toString(16)}}`;
          }).join(""),
        };
      case "codepoints":
        return {
          ok: true,
          data: Array.from(input, (ch) => {
            const cp = ch.codePointAt(0) ?? 0;
            return `U+${cp.toString(16).toUpperCase().padStart(4, "0")}`;
          }).join(" "),
        };
      case "morse": {
        const tokens = Array.from(input.toUpperCase()).map((ch) => {
          if (ch === " " || ch === "\n") return "/";
          return MORSE_MAP[ch] ?? ch;
        });
        return { ok: true, data: tokens.join(" ").replace(/\s*\/\s*/g, " / ") };
      }
    }
  }

  switch (codec) {
    case "hex": {
      const hex = input.replace(/^0x/i, "").replace(/[\s,:-]+/g, "");
      if (hex.length % 2 !== 0 || !/^[0-9a-fA-F]*$/.test(hex)) {
        return {
          ok: false,
          error: { title: "Invalid hex string", reason: "Hex input must have an even count of 0-9 / A-F digits.", action: "Fix invalid digits or spacing." },
        };
      }
      const out = new Uint8Array(hex.length / 2);
      for (let i = 0; i < hex.length; i += 2) out[i / 2] = Number.parseInt(hex.slice(i, i + 2), 16);
      return { ok: true, data: decoder.decode(out) };
    }
    case "binary": {
      const tokens = input.trim().split(/[\s,]+/).filter(Boolean);
      const bytes: number[] = [];
      for (const tok of tokens) {
        if (!/^[01]{1,8}$/.test(tok)) {
          return {
            ok: false,
            error: { title: "Invalid binary token", reason: `"${tok}" is not valid 8-bit binary.`, action: "Use space-separated groups of 0 and 1." },
          };
        }
        bytes.push(Number.parseInt(tok, 2));
      }
      return { ok: true, data: decoder.decode(new Uint8Array(bytes)) };
    }
    case "decimal": {
      const tokens = input.trim().split(/[\s,]+/).filter(Boolean);
      const bytes: number[] = [];
      for (const tok of tokens) {
        if (!/^\d+$/.test(tok)) {
          return {
            ok: false,
            error: { title: "Invalid ASCII code", reason: `"${tok}" is not a decimal integer.`, action: "Enter space-separated integers (0–255)." },
          };
        }
        const n = Number(tok);
        if (n > 0x10ffff) {
          return { ok: false, error: { title: "Code out of range", reason: `${n} exceeds Unicode range.`, action: "Use values 0–255 or valid code points." } };
        }
        bytes.push(n);
      }
      if (bytes.some((b) => b > 255)) {
        return { ok: true, data: bytes.map((cp) => String.fromCodePoint(cp)).join("") };
      }
      return { ok: true, data: decoder.decode(new Uint8Array(bytes)) };
    }
    case "octal": {
      const tokens = input.trim().split(/[\s,]+/).filter(Boolean);
      const bytes: number[] = [];
      for (const tok of tokens) {
        if (!/^[0-7]{1,3}$/.test(tok)) {
          return {
            ok: false,
            error: { title: "Invalid octal byte", reason: `"${tok}" is not valid octal (000–377).`, action: "Use digits 0–7 separated by spaces." },
          };
        }
        const v = Number.parseInt(tok, 8);
        if (v > 255) {
          return { ok: false, error: { title: "Octal out of byte range", reason: `Octal ${tok} > 377 (255).`, action: "Keep octal bytes <= 377." } };
        }
        bytes.push(v);
      }
      return { ok: true, data: decoder.decode(new Uint8Array(bytes)) };
    }
    case "base32": {
      const res = decodeBase32(input);
      if (!res.ok) return res;
      return { ok: true, data: decoder.decode(res.data) };
    }
    case "rot13":
      return { ok: true, data: rot13Transform(input) };
    case "unicode-escape": {
      try {
        const out = input.replace(/\\u\{([0-9a-fA-F]+)\}|\\u([0-9a-fA-F]{4})/g, (_, braced: string, hex4: string) => {
          const cp = Number.parseInt(braced || hex4, 16);
          return String.fromCodePoint(cp);
        });
        return { ok: true, data: out };
      } catch (err) {
        return {
          ok: false,
          error: { title: "Invalid Unicode escape", reason: err instanceof Error ? err.message : "Bad \\u escape sequence.", action: "Use \\uXXXX or \\u{XXXXX}." },
        };
      }
    }
    case "codepoints": {
      const tokens = input.trim().split(/[\s,]+/).filter(Boolean);
      const chars: string[] = [];
      for (const tok of tokens) {
        const clean = tok.replace(/^U\+/i, "").replace(/^0x/i, "");
        if (!/^[0-9a-fA-F]{1,6}$/.test(clean)) {
          return {
            ok: false,
            error: { title: "Invalid code point", reason: `Could not parse "${tok}".`, action: "Use format U+0041 U+1F680." },
          };
        }
        const cp = Number.parseInt(clean, 16);
        if (cp > 0x10ffff) {
          return { ok: false, error: { title: "Out of range", reason: `${tok} exceeds U+10FFFF.`, action: "Keep code points <= U+10FFFF." } };
        }
        chars.push(String.fromCodePoint(cp));
      }
      return { ok: true, data: chars.join("") };
    }
    case "morse": {
      const words = input.trim().split(/\s*\/\s*/);
      const decoded = words
        .map((w) =>
          w
            .trim()
            .split(/\s+/)
            .filter(Boolean)
            .map((sym) => REVERSE_MORSE.get(sym) ?? "?")
            .join("")
        )
        .join(" ");
      return { ok: true, data: decoded };
    }
  }
}

export interface UnicodeCharInfo {
  index: number;
  char: string;
  codePoint: string;
  decimal: number;
  utf8Hex: string;
  utf16Hex: string;
  htmlEntity: string;
}

export function inspectUnicodeCharacters(text: string): UnicodeCharInfo[] {
  const encoder = new TextEncoder();
  return Array.from(text).slice(0, 500).map((char, index) => {
    const cp = char.codePointAt(0) ?? 0;
    const utf8Bytes = encoder.encode(char);
    const utf16Units: string[] = [];
    for (let i = 0; i < char.length; i++) {
      utf16Units.push(char.charCodeAt(i).toString(16).toUpperCase().padStart(4, "0"));
    }
    return {
      index,
      char: char === "\n" ? "↵" : char === "\t" ? "→" : char === " " ? "·" : char,
      codePoint: `U+${cp.toString(16).toUpperCase().padStart(4, "0")}`,
      decimal: cp,
      utf8Hex: Array.from(utf8Bytes, (b) => b.toString(16).toUpperCase().padStart(2, "0")).join(" "),
      utf16Hex: utf16Units.join(" "),
      htmlEntity: `&#x${cp.toString(16).toUpperCase()};`,
    };
  });
}
