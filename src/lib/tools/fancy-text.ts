export type FancyStyle =
  | "bold"
  | "italic"
  | "bold-italic"
  | "script"
  | "monospace"
  | "double-struck"
  | "small-caps"
  | "circled"
  | "strikethrough"
  | "underline"
  | "upside-down";

function mapOffset(
  text: string,
  upperStart: number,
  lowerStart: number,
  digitStart?: number,
  exceptions: Record<string, string> = {}
): string {
  return Array.from(text)
    .map((ch) => {
      if (exceptions[ch]) return exceptions[ch];
      const cp = ch.codePointAt(0) ?? 0;
      if (cp >= 65 && cp <= 90) return String.fromCodePoint(upperStart + (cp - 65));
      if (cp >= 97 && cp <= 122) return String.fromCodePoint(lowerStart + (cp - 97));
      if (digitStart !== undefined && cp >= 48 && cp <= 57) {
        return String.fromCodePoint(digitStart + (cp - 48));
      }
      return ch;
    })
    .join("");
}

const SMALL_CAPS_MAP: Record<string, string> = {
  a: "ᴀ", b: "ʙ", c: "ᴄ", d: "ᴅ", e: "ᴇ", f: "ғ", g: "ɢ", h: "ʜ", i: "ɪ", j: "ᴊ", k: "ᴋ", l: "ʟ", m: "ᴍ",
  n: "ɴ", o: "ᴏ", p: "ᴘ", q: "ǫ", r: "ʀ", s: "s", t: "ᴛ", u: "ᴜ", v: "ᴠ", w: "ᴡ", x: "x", y: "ʏ", z: "ᴢ",
};

const UPSIDE_DOWN_MAP: Record<string, string> = {
  a: "ɐ", b: "q", c: "ɔ", d: "p", e: "ǝ", f: "ɟ", g: "ƃ", h: "ɥ", i: "ᴉ", j: "ɾ", k: "ʞ", l: "l", m: "ɯ",
  n: "u", o: "o", p: "d", q: "b", r: "ɹ", s: "s", t: "ʇ", u: "n", v: "ʌ", w: "ʍ", x: "x", y: "ʎ", z: "z",
  A: "∀", B: "𐐒", C: "Ɔ", D: "ᗡ", E: "Ǝ", F: "Ⅎ", G: "פ", H: "H", I: "I", J: "ſ", K: "ʞ", L: "˥", M: "W",
  N: "N", O: "O", P: "Ԁ", Q: "Ό", R: "ᴚ", S: "S", T: "⊥", U: "∩", V: "Λ", W: "M", X: "X", Y: "⅄", Z: "Z",
  "1": "Ɩ", "2": "ᄅ", "3": "Ɛ", "4": "ㄣ", "5": "ϛ", "6": "9", "7": "ㄥ", "8": "8", "9": "6", "0": "0",
  ".": "˙", ",": "'", "?": "¿", "!": "¡", "(": ")", ")": "(", "[": "]", "]": "[", "{": "}", "}": "{",
};

const REVERSE_PLAIN_MAP = new Map<string, string>();
for (const style of ["bold", "italic", "bold-italic", "script", "monospace", "double-struck", "circled"] as const) {
  for (let c = 65; c <= 90; c++) {
    const ch = String.fromCharCode(c);
    REVERSE_PLAIN_MAP.set(renderFancyStyle(ch, style), ch);
  }
  for (let c = 97; c <= 122; c++) {
    const ch = String.fromCharCode(c);
    REVERSE_PLAIN_MAP.set(renderFancyStyle(ch, style), ch);
  }
}
for (const [plain, styled] of Object.entries(SMALL_CAPS_MAP)) REVERSE_PLAIN_MAP.set(styled, plain);

export function renderFancyStyle(text: string, style: FancyStyle): string {
  switch (style) {
    case "bold":
      return mapOffset(text, 0x1d400, 0x1d41a, 0x1d7ce);
    case "italic":
      return mapOffset(text, 0x1d434, 0x1d44e, undefined, { h: "ℎ" });
    case "bold-italic":
      return mapOffset(text, 0x1d468, 0x1d482);
    case "script":
      return mapOffset(text, 0x1d49c, 0x1d4b6, undefined, {
        B: "ℬ", E: "ℰ", F: "ℱ", H: "ℋ", I: "ℐ", L: "ℒ", M: "ℳ", R: "ℛ", e: "ℯ", g: "ℊ", o: "ℴ",
      });
    case "monospace":
      return mapOffset(text, 0x1d670, 0x1d68a, 0x1d7f6);
    case "double-struck":
      return mapOffset(text, 0x1d538, 0x1d552, 0x1d7d8, {
        C: "ℂ", H: "ℍ", N: "ℕ", P: "ℙ", Q: "ℚ", R: "ℝ", Z: "ℤ",
      });
    case "circled":
      return Array.from(text, (ch) => {
        const cp = ch.codePointAt(0) ?? 0;
        if (cp >= 65 && cp <= 90) return String.fromCodePoint(0x24b6 + cp - 65);
        if (cp >= 97 && cp <= 122) return String.fromCodePoint(0x24d0 + cp - 97);
        if (cp >= 49 && cp <= 57) return String.fromCodePoint(0x2460 + cp - 49);
        if (ch === "0") return "⓪";
        return ch;
      }).join("");
    case "small-caps":
      return Array.from(text, (ch) => SMALL_CAPS_MAP[ch.toLowerCase()] ?? ch).join("");
    case "strikethrough":
      return Array.from(text, (ch) => (ch === "\n" ? ch : `${ch}\u0336`)).join("");
    case "underline":
      return Array.from(text, (ch) => (ch === "\n" ? ch : `${ch}\u0332`)).join("");
    case "upside-down":
      return Array.from(text)
        .reverse()
        .map((ch) => UPSIDE_DOWN_MAP[ch] ?? ch)
        .join("");
  }
}

export function fancyToPlainText(text: string): string {
  const stripped = text.replace(/[\u0336\u0332\u0335]/g, "");
  return Array.from(stripped, (ch) => REVERSE_PLAIN_MAP.get(ch) ?? ch).join("").normalize("NFKC");
}
