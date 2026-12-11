import type { ToolResult } from "@backend/catalog/types";

export interface RgbaColor {
  r: number;
  g: number;
  b: number;
  a: number;
}

export interface ColorBreakdown {
  hex: string;
  rgb: string;
  hsl: string;
  hsv: string;
  cmyk: string;
  rgba: RgbaColor;
  luminance: number;
  harmonies: {
    complementary: string[];
    analogous: string[];
    triadic: string[];
    shades: string[];
  };
}

function clamp255(n: number): number {
  return Math.max(0, Math.min(255, Math.round(n)));
}

export function rgbToHex({ r, g, b }: RgbaColor): string {
  return (
    "#" +
    [r, g, b]
      .map((v) => clamp255(v).toString(16).padStart(2, "0"))
      .join("")
      .toUpperCase()
  );
}

export function rgbToHsl({ r, g, b }: RgbaColor): { h: number; s: number; l: number } {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0);
    else if (max === gn) h = (bn - rn) / d + 2;
    else h = (rn - gn) / d + 4;
    h /= 6;
  }
  return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
}

export function hslToHex(h: number, s: number, l: number): string {
  const sn = Math.max(0, Math.min(100, s)) / 100;
  const ln = Math.max(0, Math.min(100, l)) / 100;
  const hue = ((h % 360) + 360) % 360;
  const c = (1 - Math.abs(2 * ln - 1)) * sn;
  const x = c * (1 - Math.abs(((hue / 60) % 2) - 1));
  const m = ln - c / 2;
  let r1 = 0, g1 = 0, b1 = 0;
  if (hue < 60) [r1, g1, b1] = [c, x, 0];
  else if (hue < 120) [r1, g1, b1] = [x, c, 0];
  else if (hue < 180) [r1, g1, b1] = [0, c, x];
  else if (hue < 240) [r1, g1, b1] = [0, x, c];
  else if (hue < 300) [r1, g1, b1] = [x, 0, c];
  else [r1, g1, b1] = [c, 0, x];
  return rgbToHex({
    r: (r1 + m) * 255,
    g: (g1 + m) * 255,
    b: (b1 + m) * 255,
    a: 1,
  });
}

export function parseColorString(input: string): ToolResult<RgbaColor> {
  const s = input.trim();
  if (!s) {
    return { ok: false, error: { title: "Empty color", reason: "Enter HEX, rgb(), or hsl() color.", action: "Example: #4D6FFF" } };
  }

  const hexM = /^#?([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.exec(s);
  if (hexM) {
    const h = hexM[1]!;
    if (h.length === 3) {
      return {
        ok: true,
        data: {
          r: Number.parseInt(h[0]! + h[0]!, 16),
          g: Number.parseInt(h[1]! + h[1]!, 16),
          b: Number.parseInt(h[2]! + h[2]!, 16),
          a: 1,
        },
      };
    }
    return {
      ok: true,
      data: {
        r: Number.parseInt(h.slice(0, 2), 16),
        g: Number.parseInt(h.slice(2, 4), 16),
        b: Number.parseInt(h.slice(4, 6), 16),
        a: h.length === 8 ? Number((Number.parseInt(h.slice(6, 8), 16) / 255).toFixed(2)) : 1,
      },
    };
  }

  const rgbM = /^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,/\s]+([\d.]+%?))?\s*\)$/i.exec(s);
  if (rgbM) {
    return {
      ok: true,
      data: {
        r: clamp255(Number(rgbM[1])),
        g: clamp255(Number(rgbM[2])),
        b: clamp255(Number(rgbM[3])),
        a: rgbM[4] ? Number(rgbM[4].replace("%", "")) / (rgbM[4].endsWith("%") ? 100 : 1) : 1,
      },
    };
  }

  const hslM = /^hsla?\(\s*([\d.]+)(?:deg)?[,\s]+([\d.]+)%[,\s]+([\d.]+)%\s*\)$/i.exec(s);
  if (hslM) {
    const hex = hslToHex(Number(hslM[1]), Number(hslM[2]), Number(hslM[3]));
    return parseColorString(hex);
  }

  return {
    ok: false,
    error: { title: "Unrecognized color", reason: `Could not parse "${s}".`, action: "Try #4D6FFF, rgb(77, 111, 255), or hsl(228, 100%, 65%)." },
  };
}

export function relativeLuminance({ r, g, b }: RgbaColor): number {
  const conv = (v: number) => {
    const x = v / 255;
    return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * conv(r) + 0.7152 * conv(g) + 0.0722 * conv(b);
}

export function contrastRatio(c1: RgbaColor, c2: RgbaColor): number {
  const l1 = relativeLuminance(c1);
  const l2 = relativeLuminance(c2);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return Number(((lighter + 0.05) / (darker + 0.05)).toFixed(2));
}

export function analyzeColor(input: string): ToolResult<ColorBreakdown> {
  const parsed = parseColorString(input);
  if (!parsed.ok) return parsed;
  const rgba = parsed.data;
  const hex = rgbToHex(rgba);
  const { h, s, l } = rgbToHsl(rgba);

  const rn = rgba.r / 255;
  const gn = rgba.g / 255;
  const bn = rgba.b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const k = 1 - max;
  const c = k < 1 ? Math.round(((1 - rn - k) / (1 - k)) * 100) : 0;
  const m = k < 1 ? Math.round(((1 - gn - k) / (1 - k)) * 100) : 0;
  const y = k < 1 ? Math.round(((1 - bn - k) / (1 - k)) * 100) : 0;
  const v = Math.round(max * 100);
  const hsvS = max === 0 ? 0 : Math.round(((max - min) / max) * 100);

  return {
    ok: true,
    data: {
      hex,
      rgb: `rgb(${rgba.r}, ${rgba.g}, ${rgba.b})`,
      hsl: `hsl(${h}, ${s}%, ${l}%)`,
      hsv: `hsv(${h}, ${hsvS}%, ${v}%)`,
      cmyk: `cmyk(${c}%, ${m}%, ${y}%, ${Math.round(k * 100)}%)`,
      rgba,
      luminance: Number(relativeLuminance(rgba).toFixed(4)),
      harmonies: {
        complementary: [hex, hslToHex(h + 180, s, l)],
        analogous: [hslToHex(h - 30, s, l), hex, hslToHex(h + 30, s, l)],
        triadic: [hex, hslToHex(h + 120, s, l), hslToHex(h + 240, s, l)],
        shades: [90, 75, 60, 45, 30, 15].map((lv) => hslToHex(h, s, lv)),
      },
    },
    meta: { statusNote: `${hex} · hsl(${h}, ${s}%, ${l}%)` },
  };
}
