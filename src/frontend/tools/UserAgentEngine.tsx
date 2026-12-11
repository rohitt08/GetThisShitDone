"use client";

import { useMemo, useState } from "react";
import { InspectorMetricGrid, InspectorValidatorLayout, Textarea } from "@frontend/workspace";
import type { ToolEngineProps } from "@backend/catalog/types";
import { parseUserAgent } from "@backend/processors/user-agent";

const DEFAULT_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

export default function UserAgentEngine({ initialText }: ToolEngineProps) {
  const [ua, setUa] = useState<string>(() =>
    initialText ?? (typeof navigator !== "undefined" ? navigator.userAgent : DEFAULT_UA)
  );

  const parsed = useMemo(() => parseUserAgent(ua), [ua]);

  return (
    <InspectorValidatorLayout
      inputSection={
        <Textarea
          aria-label="User-Agent string"
          monospace
          value={ua}
          onChange={(e) => setUa(e.target.value)}
          placeholder="Mozilla/5.0 ..."
          className="min-h-[90px]"
        />
      }
      onSample={() => setUa(DEFAULT_UA)}
      onClear={() => setUa("")}
      copyValue={JSON.stringify(parsed, null, 2)}
      statusText={`${parsed.browser} ${parsed.browserVersion} on ${parsed.os}`}
    >
      <InspectorMetricGrid
        metrics={[
          { label: "Browser", value: `${parsed.browser}${parsed.browserVersion ? ` ${parsed.browserVersion}` : ""}`, monospace: false },
          { label: "Engine", value: parsed.engine, monospace: false },
          { label: "Operating System", value: parsed.os, monospace: false },
          { label: "Device Type", value: parsed.deviceType, monospace: false },
          { label: "Bot Detected", value: parsed.isBot ? "Yes" : "No", tone: parsed.isBot ? "warning" : "success", monospace: false },
        ]}
      />
    </InspectorValidatorLayout>
  );
}
