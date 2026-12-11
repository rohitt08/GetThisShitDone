import type { ToolResult } from "@backend/catalog/types";

export interface TimestampBreakdown {
  unixSeconds: number;
  unixMillis: number;
  iso8601: string;
  utcString: string;
  localString: string;
  relative: string;
  timezoneString: string;
}

export function formatRelativeDelta(msDiff: number): string {
  const abs = Math.abs(msDiff);
  const suffix = msDiff < 0 ? "ago" : "from now";
  if (abs < 1000) return "just now";
  const sec = Math.floor(abs / 1000);
  if (sec < 60) return `${sec}s ${suffix}`;
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min}m ${suffix}`;
  const hr = Math.floor(min / 60);
  if (hr < 48) return `${hr}h ${suffix}`;
  const days = Math.floor(hr / 24);
  if (days < 365) return `${days}d ${suffix}`;
  return `${Math.floor(days / 365)}y ${suffix}`;
}

export function parseTimestampInput(
  raw: string,
  timeZone = "UTC",
  nowMs = Date.now()
): ToolResult<TimestampBreakdown> {
  const trimmed = raw.trim();
  if (!trimmed) {
    return {
      ok: false,
      error: { title: "Empty timestamp", reason: "Enter Unix seconds/milliseconds or an ISO date string.", action: "Click Now or Sample." },
    };
  }

  let date: Date;
  if (/^-?\d+(\.\d+)?$/.test(trimmed)) {
    const n = Number(trimmed);
    const ms = Math.abs(n) > 1e14 ? Math.round(n / 1000) : Math.abs(n) >= 1e11 ? Math.round(n) : Math.round(n * 1000);
    date = new Date(ms);
  } else {
    date = new Date(trimmed);
  }

  if (Number.isNaN(date.getTime())) {
    return {
      ok: false,
      error: {
        title: "Invalid date or timestamp",
        reason: `Could not interpret "${trimmed}".`,
        action: "Try Unix seconds (1796750000), milliseconds, or 2026-12-08T12:00:00Z.",
      },
    };
  }

  let timezoneString = date.toISOString();
  try {
    timezoneString = new Intl.DateTimeFormat("en-CA", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
      timeZoneName: "short",
    }).format(date);
  } catch {
    timezoneString = date.toUTCString();
  }

  return {
    ok: true,
    data: {
      unixSeconds: Math.floor(date.getTime() / 1000),
      unixMillis: date.getTime(),
      iso8601: date.toISOString(),
      utcString: date.toUTCString(),
      localString: date.toString(),
      relative: formatRelativeDelta(date.getTime() - nowMs),
      timezoneString,
    },
    meta: { statusNote: date.toISOString() },
  };
}
