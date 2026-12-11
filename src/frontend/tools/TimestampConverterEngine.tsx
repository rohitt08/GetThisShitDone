"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Input,
  InspectorMetricGrid,
  InspectorValidatorLayout,
  Select,
} from "@frontend/workspace";
import { Button } from "@frontend/components/Button";
import type { ToolEngineProps } from "@backend/catalog/types";
import { parseTimestampInput } from "@backend/processors/timestamp";

const ZONES = ["UTC", "America/New_York", "America/Los_Angeles", "Europe/London", "Asia/Tokyo", "Asia/Kolkata", "Australia/Sydney"] as const;

export default function TimestampConverterEngine({ initialText }: ToolEngineProps) {
  const [nowSec, setNowSec] = useState(() => Math.floor(Date.now() / 1000));
  const [input, setInput] = useState<string>(() => initialText ?? String(Math.floor(Date.now() / 1000)));
  const [timeZone, setTimeZone] = useState<string>("UTC");

  useEffect(() => {
    const t = window.setInterval(() => setNowSec(Math.floor(Date.now() / 1000)), 1000);
    return () => window.clearInterval(t);
  }, []);

  const result = useMemo(
    () => (input.trim() ? parseTimestampInput(input, timeZone, nowSec * 1000) : null),
    [input, nowSec, timeZone]
  );

  return (
    <InspectorValidatorLayout
      controls={
        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm" variant="secondary" onClick={() => setInput(String(Math.floor(Date.now() / 1000)))}>
            Now ({nowSec})
          </Button>
          <Select aria-label="Target timezone" value={timeZone} onChange={(e) => setTimeZone(e.target.value)} className="h-8 w-48 text-[12px]">
            {ZONES.map((z) => (
              <option key={z} value={z}>{z}</option>
            ))}
          </Select>
        </div>
      }
      inputSection={
        <Input
          aria-label="Unix timestamp or ISO date"
          monospace
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="1796750000 or 2026-12-08T20:00:00Z"
        />
      }
      onSample={() => setInput("2026-12-08T15:30:00Z")}
      onClear={() => setInput("")}
      copyValue={result?.ok ? result.data.iso8601 : ""}
      error={result && !result.ok ? result.error : null}
      statusText={result?.ok ? result.data.relative : "Ready"}
    >
      {result?.ok ? (
        <InspectorMetricGrid
          metrics={[
            { label: "Unix Seconds", value: String(result.data.unixSeconds), copyValue: String(result.data.unixSeconds) },
            { label: "Unix Milliseconds", value: String(result.data.unixMillis), copyValue: String(result.data.unixMillis) },
            { label: "ISO 8601", value: result.data.iso8601, copyValue: result.data.iso8601 },
            { label: `${timeZone}`, value: result.data.timezoneString, copyValue: result.data.timezoneString },
            { label: "UTC / RFC 2822", value: result.data.utcString, copyValue: result.data.utcString },
            { label: "Relative Delta", value: result.data.relative, monospace: false },
          ]}
        />
      ) : null}
    </InspectorValidatorLayout>
  );
}
