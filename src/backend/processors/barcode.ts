import type { ToolResult } from "@backend/catalog/types";

// Pure EAN-13, UPC-A & Code128B SVG bar generators (zero external deps)
const L_CODES = ["0001101", "0011001", "0010011", "0111101", "0100011", "0110001", "0101111", "0111011", "0110111", "0001011"];
const G_CODES = ["0100111", "0110011", "0011011", "0100001", "0011101", "0111001", "0000101", "0010001", "0001001", "0010111"];
const R_CODES = ["1110010", "1100110", "1101100", "1000010", "1011100", "1001110", "1010000", "1000100", "1001000", "1110100"];
const PARITY = ["LLLLLL", "LLGLGG", "LLGGLG", "LLGGGL", "LGLLGG", "LGGLLG", "LGGGLL", "LGLGLG", "LGLGGL", "LGGLGL"];

const CODE128_PATTERNS = [
  "212222","222122","222221","121223","121322","131222","122213","122312","132212","221213",
  "221312","231212","112232","122132","122231","113222","123122","123221","223211","221132",
  "221231","213212","223112","312131","311222","321122","321221","312212","322112","322211",
  "212123","212321","232121","111323","131123","131321","112313","132113","132311","211313",
  "231113","231311","112133","112331","132131","113123","113321","133121","313121","211331",
  "231131","213113","213311","213131","311123","311321","331121","312113","312311","332111",
  "314111","221411","431111","111224","111422","121124","121421","141122","141221","112214",
  "112412","122114","122411","142112","142211","241211","221114","413111","241112","134111",
  "111242","121142","121241","114212","124112","124211","411212","421112","421211","212141",
  "214121","412121","111143","111341","131141","114113","114311","411113","411311","113141",
  "114131","311141","411131","211412","211214","211232","2331112"
];

function weightsToBits(weights: string): string {
  let bits = "";
  for (let i = 0; i < weights.length; i++) {
    const ch = i % 2 === 0 ? "1" : "0";
    bits += ch.repeat(Number(weights[i]));
  }
  return bits;
}

export function ean13CheckDigit(digits12: string): string {
  let sum = 0;
  for (let i = 0; i < 12; i++) {
    const d = Number(digits12[i]);
    sum += i % 2 === 0 ? d : d * 3;
  }
  return String((10 - (sum % 10)) % 10);
}

export function upcaCheckDigit(digits11: string): string {
  let sum = 0;
  for (let i = 0; i < 11; i++) {
    const d = Number(digits11[i]);
    sum += i % 2 === 0 ? d * 3 : d;
  }
  return String((10 - (sum % 10)) % 10);
}

export function encodeBarcodeBits(
  text: string,
  format: "code128" | "ean13" | "upca"
): ToolResult<{ bits: string; normalized: string }> {
  const clean = text.trim();
  if (!clean) {
    return { ok: false, error: { title: "Empty barcode value", reason: "Enter text or digits to encode.", action: "Provide valid barcode data." } };
  }

  if (format === "ean13") {
    if (!/^\d{12,13}$/.test(clean)) {
      return { ok: false, error: { title: "Invalid EAN-13", reason: "EAN-13 requires 12 digits (+ optional 13th check digit).", action: "Enter 12 or 13 digits." } };
    }
    const base12 = clean.slice(0, 12);
    const full13 = `${base12}${ean13CheckDigit(base12)}`;
    const parity = PARITY[Number(full13[0])]!;
    let bits = "101";
    for (let i = 1; i <= 6; i++) {
      const d = Number(full13[i]);
      bits += parity[i - 1] === "G" ? G_CODES[d]! : L_CODES[d]!;
    }
    bits += "01010";
    for (let i = 7; i <= 12; i++) bits += R_CODES[Number(full13[i])]!;
    bits += "101";
    return { ok: true, data: { bits, normalized: full13 } };
  }

  if (format === "upca") {
    if (!/^\d{11,12}$/.test(clean)) {
      return { ok: false, error: { title: "Invalid UPC-A", reason: "UPC-A requires 11 digits (+ optional 12th check digit).", action: "Enter 11 or 12 digits." } };
    }
    const base11 = clean.slice(0, 11);
    const full12 = `${base11}${upcaCheckDigit(base11)}`;
    let bits = "101";
    for (let i = 0; i < 6; i++) bits += L_CODES[Number(full12[i])]!;
    bits += "01010";
    for (let i = 6; i < 12; i++) bits += R_CODES[Number(full12[i])]!;
    bits += "101";
    return { ok: true, data: { bits, normalized: full12 } };
  }

  // Code 128 Set B (ASCII 32..127)
  const startCode = 104;
  let checksum = startCode;
  const codes = [startCode];
  for (let i = 0; i < clean.length; i++) {
    const code = clean.charCodeAt(i) - 32;
    if (code < 0 || code > 95) {
      return { ok: false, error: { title: "Unsupported character in Code128B", reason: `Character '${clean[i]}' is outside ASCII 32–127.`, action: "Use printable ASCII characters." } };
    }
    codes.push(code);
    checksum += code * (i + 1);
  }
  codes.push(checksum % 103);
  codes.push(106); // Stop
  const bits = codes.map((c) => weightsToBits(CODE128_PATTERNS[c]!)).join("");
  return { ok: true, data: { bits, normalized: clean } };
}
