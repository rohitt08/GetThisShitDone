"use client";

import { useEffect, useMemo, useState } from "react";
import { Input, InspectorMetricGrid, InspectorValidatorLayout } from "@frontend/workspace";

const CITIES = [
  { label: "UTC", tz: "UTC" },
  { label: "New York (EST/EDT)", tz: "America/New_York" },
  { label: "San Francisco (PST/PDT)", tz: "America/Los_Angeles" },
  { label: "London (GMT/BST)", tz: "Europe/London" },
  { label: "Berlin (CET/CEST)", tz: "Europe/Berlin" },
  { label: "Mumbai / Delhi (IST)", tz: "Asia/Kolkata" },
  { label: "Singapore (SGT)", tz: "Asia/Singapore" },
  { label: "Tokyo (JST)", tz: "Asia/Tokyo" },
  { label: "Sydney (AEST)", tz: "Australia/Sydney" },
] as const;

export default function TimezoneConverterEngine() {
  const [dateTimeLocal, setDateTimeLocal] = useState("2026-12-08T14:00");
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 30000);
    return () => window.clearInterval(id);
  }, []);

  const baseDate = useMemo(() => {
    const d = new Date(dateTimeLocal);
    return Number.isNaN(d.getTime()) ? new Date(nowMs) : d;
  }, [dateTimeLocal, nowMs]);

  return (
    <InspectorValidatorLayout
      inputSection={
        <Input
          aria-label="Reference date and time"
          type="datetime-local"
          value={dateTimeLocal}
          onChange={(e) => setDateTimeLocal(e.target.value)}
        />
      }
      onSample={() => setDateTimeLocal(new Date().toISOString().slice(0, 16))}
      statusText={`Reference UTC: ${baseDate.toISOString()}`}
    >
      <InspectorMetricGrid
        metrics={CITIES.map((c) => {
          const val = new Intl.DateTimeFormat("en-US", {
            timeZone: c.tz,
            weekday: "short",
            month: "short",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
            hour12: true,
          }).format(baseDate);
          return { label: c.label, value: val, copyValue: `${c.label}: ${val}`, monospace: false };
        })}
      />
    </InspectorValidatorLayout>
  );
}
