import type { ToolResult } from "@backend/catalog/types";

export interface StatsSummary {
  count: number;
  sum: number;
  mean: number;
  median: number;
  mode: string;
  min: number;
  max: number;
  range: number;
  variancePop: number;
  varianceSample: number;
  stdDevPop: number;
  stdDevSample: number;
  q1: number;
  q3: number;
  iqr: number;
  percentileValue: number;
  percentileK: number;
}

function linearPercentile(sorted: number[], p: number): number {
  if (sorted.length === 0) return 0;
  if (sorted.length === 1) return sorted[0]!;
  const rank = (p / 100) * (sorted.length - 1);
  const lo = Math.floor(rank);
  const hi = Math.ceil(rank);
  const frac = rank - lo;
  return sorted[lo]! * (1 - frac) + sorted[hi]! * frac;
}

export function computeStatistics(rawInput: string, percentileK = 95): ToolResult<StatsSummary> {
  const tokens = rawInput
    .split(/[\s,;]+/)
    .map((t) => t.trim())
    .filter(Boolean);

  if (tokens.length === 0) {
    return { ok: false, error: { title: "No numbers found", reason: "Enter numbers separated by commas, spaces, or newlines.", action: "Example: 12, 18, 24, 30" } };
  }

  const nums: number[] = [];
  for (const t of tokens) {
    const n = Number(t);
    if (!Number.isFinite(n)) {
      return { ok: false, error: { title: "Invalid numeric value", reason: `"${t}" is not a finite number.`, action: "Remove text labels or invalid symbols." } };
    }
    nums.push(n);
  }

  const sorted = [...nums].sort((a, b) => a - b);
  const count = sorted.length;
  const sum = nums.reduce((a, b) => a + b, 0);
  const mean = sum / count;
  const median = linearPercentile(sorted, 50);

  const freq = new Map<number, number>();
  let maxFreq = 0;
  for (const n of nums) {
    const f = (freq.get(n) ?? 0) + 1;
    freq.set(n, f);
    if (f > maxFreq) maxFreq = f;
  }
  const modes = Array.from(freq.entries())
    .filter(([, f]) => f === maxFreq && maxFreq > 1)
    .map(([v]) => v);
  const mode = modes.length > 0 ? modes.join(", ") : "None (all unique)";

  const sqDiff = nums.reduce((s, n) => s + (n - mean) ** 2, 0);
  const variancePop = sqDiff / count;
  const varianceSample = count > 1 ? sqDiff / (count - 1) : 0;
  const q1 = linearPercentile(sorted, 25);
  const q3 = linearPercentile(sorted, 75);
  const clampedP = Math.max(0, Math.min(100, percentileK));

  return {
    ok: true,
    data: {
      count,
      sum,
      mean,
      median,
      mode,
      min: sorted[0]!,
      max: sorted[count - 1]!,
      range: sorted[count - 1]! - sorted[0]!,
      variancePop,
      varianceSample,
      stdDevPop: Math.sqrt(variancePop),
      stdDevSample: Math.sqrt(varianceSample),
      q1,
      q3,
      iqr: q3 - q1,
      percentileValue: linearPercentile(sorted, clampedP),
      percentileK: clampedP,
    },
    meta: { statusNote: `${count} values · μ=${Number(mean.toFixed(4))} · σ=${Number(Math.sqrt(variancePop).toFixed(4))}` },
  };
}
