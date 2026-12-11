import type { ToolResult } from "@backend/catalog/types";

export interface CronScheduleInfo {
  expression: string;
  humanReadable: string;
  nextRunsIso: string[];
}

function parseCronField(field: string, min: number, max: number): ToolResult<Set<number>> {
  const set = new Set<number>();
  const parts = field.split(",");

  for (const part of parts) {
    const [rangePart, stepPart] = part.split("/");
    const step = stepPart === undefined ? 1 : Number(stepPart);
    if (!Number.isInteger(step) || step <= 0) {
      return { ok: false, error: { title: "Invalid Cron step", reason: `Step "/${stepPart}" must be >= 1.`, action: "Fix step interval." } };
    }

    let start = min;
    let end = max;
    if (rangePart !== "*") {
      if (rangePart?.includes("-")) {
        const [a, b] = rangePart.split("-").map(Number);
        if (!Number.isInteger(a) || !Number.isInteger(b) || a! < min || b! > max || a! > b!) {
          return { ok: false, error: { title: "Invalid Cron range", reason: `Range "${rangePart}" out of ${min}–${max}.`, action: "Fix field bounds." } };
        }
        start = a!;
        end = b!;
      } else {
        const val = Number(rangePart);
        if (!Number.isInteger(val) || val < min || val > max) {
          return { ok: false, error: { title: "Invalid Cron value", reason: `"${rangePart}" must be ${min}–${max}.`, action: "Use valid numbers or *." } };
        }
        start = val;
        end = stepPart ? max : val;
      }
    }

    for (let v = start; v <= end; v += step) set.add(v);
  }

  return { ok: true, data: set };
}

export function evaluateCron(expr: string, count = 8, startFrom = new Date()): ToolResult<CronScheduleInfo> {
  const clean = expr.trim().replace(/\s+/g, " ");
  const fields = clean.split(" ");
  if (fields.length !== 5) {
    return {
      ok: false,
      error: {
        title: "Expected 5-field Cron expression",
        reason: `Got ${fields.length} fields (minute hour day-of-month month day-of-week).`,
        action: 'Example: "*/15 9-17 * * 1-5"',
      },
    };
  }

  const mRes = parseCronField(fields[0]!, 0, 59);
  if (!mRes.ok) return mRes;
  const hRes = parseCronField(fields[1]!, 0, 23);
  if (!hRes.ok) return hRes;
  const domRes = parseCronField(fields[2]!, 1, 31);
  if (!domRes.ok) return domRes;
  const monRes = parseCronField(fields[3]!, 1, 12);
  if (!monRes.ok) return monRes;
  const dowRes = parseCronField(fields[4]!.replace(/\b7\b/g, "0"), 0, 6);
  if (!dowRes.ok) return dowRes;

  const cursor = new Date(startFrom.getTime());
  cursor.setSeconds(0, 0);
  cursor.setMinutes(cursor.getMinutes() + 1);

  const runs: string[] = [];
  const maxSteps = 525600;
  for (let i = 0; i < maxSteps && runs.length < count; i++) {
    if (
      monRes.data.has(cursor.getMonth() + 1) &&
      domRes.data.has(cursor.getDate()) &&
      dowRes.data.has(cursor.getDay()) &&
      hRes.data.has(cursor.getHours()) &&
      mRes.data.has(cursor.getMinutes())
    ) {
      runs.push(cursor.toISOString());
    }
    cursor.setMinutes(cursor.getMinutes() + 1);
  }

  const humanReadable = `Minute (${fields[0]}), Hour (${fields[1]}), Day (${fields[2]}), Month (${fields[3]}), Weekday (${fields[4]})`;

  return {
    ok: true,
    data: { expression: clean, humanReadable, nextRunsIso: runs },
    meta: { statusNote: `${runs.length} upcoming runs computed` },
  };
}
