import DOMPurify from "dompurify";
import type { ToolResult } from "@backend/catalog/types";

export function sanitizeSvg(rawSvg: string): string {
  if (typeof window === "undefined") {
    return rawSvg
      .replace(/<(script|foreignObject|iframe|object|embed)\b[\s\S]*?<\/\1>/gi, "")
      .replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
      .replace(/(href|xlink:href)\s*=\s*(["'])\s*javascript:[\s\S]*?\2/gi, "");
  }
  return DOMPurify.sanitize(rawSvg, { USE_PROFILES: { svg: true, svgFilters: true } });
}

export function optimizeSvgMarkup(rawSvg: string): ToolResult<{ optimized: string; width: string; height: string; viewBox: string; nodeCount: number }> {
  const trimmed = rawSvg.trim();
  if (!trimmed || !trimmed.includes("<svg")) {
    return { ok: false, error: { title: "Invalid SVG", reason: "Input does not contain an <svg> root element.", action: "Paste valid SVG markup or click Sample." } };
  }

  const safe = sanitizeSvg(trimmed);
  const optimized = safe
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<\?xml[\s\S]*?\?>/gi, "")
    .replace(/<metadata[\s\S]*?<\/metadata>/gi, "")
    .replace(/>\s+</g, "><")
    .replace(/\s{2,}/g, " ")
    .trim();

  const wMatch = /\bwidth=["']([^"']+)["']/i.exec(optimized);
  const hMatch = /\bheight=["']([^"']+)["']/i.exec(optimized);
  const vbMatch = /\bviewBox=["']([^"']+)["']/i.exec(optimized);
  const nodeCount = (optimized.match(/<[a-zA-Z0-9:-]+/g) ?? []).length;

  return {
    ok: true,
    data: {
      optimized,
      width: wMatch?.[1] ?? vbMatch?.[1]?.split(/\s+/)[2] ?? "auto",
      height: hMatch?.[1] ?? vbMatch?.[1]?.split(/\s+/)[3] ?? "auto",
      viewBox: vbMatch?.[1] ?? "none",
      nodeCount,
    },
    meta: { statusNote: `Optimized SVG (${trimmed.length} -> ${optimized.length} bytes)` },
  };
}

export function buildBlobSvgPath(pointsCount: number, seed: number, radius = 90): string {
  const cx = 120;
  const cy = 120;
  const n = Math.max(5, Math.min(14, pointsCount));
  const coords: Array<[number, number]> = [];
  for (let i = 0; i < n; i++) {
    const angle = (i / n) * Math.PI * 2;
    const wobble = 0.78 + 0.36 * Math.abs(Math.sin(seed * 1.7 + i * 2.3));
    const r = radius * wobble;
    coords.push([cx + Math.cos(angle) * r, cy + Math.sin(angle) * r]);
  }
  const mid = (a: [number, number], b: [number, number]): [number, number] => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const start = mid(coords[n - 1]!, coords[0]!);
  let d = `M ${start[0].toFixed(1)} ${start[1].toFixed(1)}`;
  for (let i = 0; i < n; i++) {
    const p = coords[i]!;
    const next = coords[(i + 1) % n]!;
    const m = mid(p, next);
    d += ` Q ${p[0].toFixed(1)} ${p[1].toFixed(1)} ${m[0].toFixed(1)} ${m[1].toFixed(1)}`;
  }
  return `${d} Z`;
}
