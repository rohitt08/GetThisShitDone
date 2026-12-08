export type ImageEffectKind =
  | "none"
  | "grayscale"
  | "sepia"
  | "invert"
  | "duotone"
  | "posterize"
  | "threshold"
  | "emboss"
  | "edges"
  | "sketch"
  | "halftone"
  | "pixelate"
  | "colorize"
  | "vignette"
  | "grain"
  | "blur"
  | "sharpen"
  | "gamma"
  | "hue-saturation"
  | "solarize";

export type ColorBlindnessType = "normal" | "protanopia" | "deuteranopia" | "tritanopia" | "achromatopsia";

const CB_MATRICES: Record<Exclude<ColorBlindnessType, "normal">, number[]> = {
  protanopia: [0.567, 0.433, 0, 0.558, 0.442, 0, 0, 0.242, 0.758],
  deuteranopia: [0.625, 0.375, 0, 0.7, 0.3, 0, 0, 0.3, 0.7],
  tritanopia: [0.95, 0.05, 0, 0, 0.433, 0.567, 0, 0.475, 0.525],
  achromatopsia: [0.299, 0.587, 0.114, 0.299, 0.587, 0.114, 0.299, 0.587, 0.114],
};

function clamp(n: number): number {
  return n < 0 ? 0 : n > 255 ? 255 : Math.round(n);
}

function convolve3x3(src: ImageData, kernel: number[], divisor = 1, bias = 0): ImageData {
  const { width, height, data } = src;
  const out = new Uint8ClampedArray(data.length);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let r = 0, g = 0, b = 0;
      for (let ky = -1; ky <= 1; ky++) {
        for (let kx = -1; kx <= 1; kx++) {
          const sx = Math.max(0, Math.min(width - 1, x + kx));
          const sy = Math.max(0, Math.min(height - 1, y + ky));
          const idx = (sy * width + sx) * 4;
          const k = kernel[(ky + 1) * 3 + (kx + 1)]!;
          r += data[idx]! * k;
          g += data[idx + 1]! * k;
          b += data[idx + 2]! * k;
        }
      }
      const dstIdx = (y * width + x) * 4;
      out[dstIdx] = clamp(r / divisor + bias);
      out[dstIdx + 1] = clamp(g / divisor + bias);
      out[dstIdx + 2] = clamp(b / divisor + bias);
      out[dstIdx + 3] = data[dstIdx + 3]!;
    }
  }
  return new ImageData(out, width, height);
}

export function applyImageEffect(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  effect: ImageEffectKind,
  intensity = 60
) {
  if (effect === "none") return;
  const amt = Math.max(0, Math.min(100, intensity)) / 100;
  const img = ctx.getImageData(0, 0, width, height);
  const d = img.data;

  if (effect === "sharpen") {
    const out = convolve3x3(img, [0, -amt, 0, -amt, 1 + 4 * amt, -amt, 0, -amt, 0]);
    ctx.putImageData(out, 0, 0);
    return;
  }
  if (effect === "emboss") {
    const out = convolve3x3(img, [-2, -1, 0, -1, 1, 1, 0, 1, 2], 1, 128);
    ctx.putImageData(out, 0, 0);
    return;
  }
  if (effect === "edges" || effect === "sketch") {
    const out = convolve3x3(img, [-1, -1, -1, -1, 8, -1, -1, -1, -1], 1, 0);
    if (effect === "sketch") {
      for (let i = 0; i < out.data.length; i += 4) {
        const l = 255 - Math.min(255, (out.data[i]! + out.data[i + 1]! + out.data[i + 2]!) / 3);
        out.data[i] = l;
        out.data[i + 1] = l;
        out.data[i + 2] = l;
      }
    }
    ctx.putImageData(out, 0, 0);
    return;
  }
  if (effect === "blur") {
    const out = convolve3x3(img, [1, 2, 1, 2, 4, 2, 1, 2, 1], 16, 0);
    ctx.putImageData(out, 0, 0);
    return;
  }
  if (effect === "pixelate" || effect === "halftone") {
    const block = Math.max(3, Math.round(amt * 20));
    for (let y = 0; y < height; y += block) {
      for (let x = 0; x < width; x += block) {
        const idx = (y * width + x) * 4;
        const r = d[idx]!;
        const g = d[idx + 1]!;
        const b = d[idx + 2]!;
        if (effect === "pixelate") {
          ctx.fillStyle = `rgb(${r},${g},${b})`;
          ctx.fillRect(x, y, block, block);
        } else {
          const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(x, y, block, block);
          ctx.fillStyle = "#111111";
          ctx.beginPath();
          ctx.arc(x + block / 2, y + block / 2, Math.max(0.5, (1 - lum) * (block * 0.52)), 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
    return;
  }

  for (let i = 0; i < d.length; i += 4) {
    let r = d[i]!;
    let g = d[i + 1]!;
    let b = d[i + 2]!;
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;

    switch (effect) {
      case "grayscale":
        r = g = b = lum;
        break;
      case "sepia": {
        const sr = 0.393 * r + 0.769 * g + 0.189 * b;
        const sg = 0.349 * r + 0.686 * g + 0.168 * b;
        const sb = 0.272 * r + 0.534 * g + 0.131 * b;
        r = clamp(sr); g = clamp(sg); b = clamp(sb);
        break;
      }
      case "invert":
        r = 255 - r; g = 255 - g; b = 255 - b;
        break;
      case "threshold": {
        const t = lum >= 255 * amt ? 255 : 0;
        r = g = b = t;
        break;
      }
      case "posterize": {
        const levels = Math.max(2, Math.round(2 + (1 - amt) * 10));
        const step = 255 / (levels - 1);
        r = Math.round(Math.round(r / step) * step);
        g = Math.round(Math.round(g / step) * step);
        b = Math.round(Math.round(b / step) * step);
        break;
      }
      case "solarize":
        r = r > 128 ? 255 - r : r;
        g = g > 128 ? 255 - g : g;
        b = b > 128 ? 255 - b : b;
        break;
      case "gamma": {
        const invG = 1 / Math.max(0.2, 0.4 + amt * 1.6);
        r = clamp(255 * (r / 255) ** invG);
        g = clamp(255 * (g / 255) ** invG);
        b = clamp(255 * (b / 255) ** invG);
        break;
      }
      case "duotone": {
        const t = lum / 255;
        r = clamp(22 * (1 - t) + 77 * t);
        g = clamp(21 * (1 - t) + 111 * t);
        b = clamp(45 * (1 - t) + 255 * t);
        break;
      }
      case "colorize":
        r = clamp(lum * 0.35 + 77 * 0.65);
        g = clamp(lum * 0.35 + 111 * 0.65);
        b = clamp(lum * 0.35 + 255 * 0.65);
        break;
      case "grain": {
        const n = (Math.random() - 0.5) * amt * 90;
        r = clamp(r + n); g = clamp(g + n); b = clamp(b + n);
        break;
      }
      case "hue-saturation": {
        r = clamp(lum + (r - lum) * (1 + amt));
        g = clamp(lum + (g - lum) * (1 + amt));
        b = clamp(lum + (b - lum) * (1 + amt));
        break;
      }
      case "vignette": {
        const px = (i / 4) % width;
        const py = Math.floor(i / 4 / width);
        const dx = (px - width / 2) / (width / 2);
        const dy = (py - height / 2) / (height / 2);
        const factor = Math.max(0, 1 - Math.sqrt(dx * dx + dy * dy) * amt * 0.85);
        r = clamp(r * factor); g = clamp(g * factor); b = clamp(b * factor);
        break;
      }
    }
    d[i] = r;
    d[i + 1] = g;
    d[i + 2] = b;
  }
  ctx.putImageData(img, 0, 0);
}

export function simulateColorBlindness(img: ImageData, kind: ColorBlindnessType): ImageData {
  if (kind === "normal") return img;
  const m = CB_MATRICES[kind];
  const d = new Uint8ClampedArray(img.data);
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i]!, g = d[i + 1]!, b = d[i + 2]!;
    d[i] = clamp(r * m[0]! + g * m[1]! + b * m[2]!);
    d[i + 1] = clamp(r * m[3]! + g * m[4]! + b * m[5]!);
    d[i + 2] = clamp(r * m[6]! + g * m[7]! + b * m[8]!);
  }
  return new ImageData(d, img.width, img.height);
}

export function extractDominantColors(img: ImageData, count = 8): string[] {
  const counts = new Map<string, number>();
  const d = img.data;
  const step = Math.max(4, Math.floor(d.length / 4 / 8000) * 4);
  for (let i = 0; i < d.length; i += step) {
    if (d[i + 3]! < 128) continue;
    const rq = Math.round(d[i]! / 24) * 24;
    const gq = Math.round(d[i + 1]! / 24) * 24;
    const bq = Math.round(d[i + 2]! / 24) * 24;
    const hex = `#${[rq, gq, bq].map((v) => clamp(v).toString(16).padStart(2, "0")).join("").toUpperCase()}`;
    counts.set(hex, (counts.get(hex) ?? 0) + 1);
  }
  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, count)
    .map(([hex]) => hex);
}

export function removeBackgroundPixels(
  img: ImageData,
  mode: "white" | "chroma-green" | "corner-flood",
  tolerance = 40
): ImageData {
  const { width, height, data } = img;
  const out = new Uint8ClampedArray(data);
  let targetR = 255, targetG = 255, targetB = 255;

  if (mode === "corner-flood") {
    targetR = data[0]!;
    targetG = data[1]!;
    targetB = data[2]!;
  } else if (mode === "chroma-green") {
    targetR = 0; targetG = 200; targetB = 0;
  }

  for (let i = 0; i < out.length; i += 4) {
    const r = out[i]!, g = out[i + 1]!, b = out[i + 2]!;
    if (mode === "chroma-green") {
      if (g > r + tolerance && g > b + tolerance) out[i + 3] = 0;
    } else {
      const dist = Math.sqrt((r - targetR) ** 2 + (g - targetG) ** 2 + (b - targetB) ** 2);
      if (dist <= tolerance) out[i + 3] = 0;
    }
  }
  return new ImageData(out, width, height);
}
