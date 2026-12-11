"use client";

import { Plus, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import {
  CopyButton,
  Input,
  InspectorMetricGrid,
  InspectorSection,
  InspectorValidatorLayout,
} from "@frontend/workspace";
import { Button } from "@frontend/components/Button";
import { SegmentedControl, type SegmentOption } from "@frontend/components/Toggle";
import type { ToolEngineProps } from "@backend/catalog/types";
import {
  buildUrlWithParams,
  cleanTrackingUrl,
  parseUrlDetails,
} from "@backend/processors/url-tools";

type UrlMode = "parse" | "clean" | "query" | "utm";

const MODE_OPTIONS: readonly SegmentOption<UrlMode>[] = [
  { value: "parse", label: "Parse URL" },
  { value: "clean", label: "Strip Trackers" },
  { value: "query", label: "Query Builder" },
  { value: "utm", label: "UTM Builder" },
];

const SAMPLE_TRACKED_URL =
  "https://getthisshitdone.com/developer/?tool=regex&utm_source=newsletter&utm_medium=email&fbclid=IwAR12345#results";

export default function UrlToolsEngine({ preset, initialText }: ToolEngineProps) {
  const initialMode: UrlMode =
    preset?.mode === "clean" || preset?.mode === "query" || preset?.mode === "utm"
      ? (preset.mode as UrlMode)
      : "parse";

  const [mode, setMode] = useState<UrlMode>(initialMode);
  const [urlInput, setUrlInput] = useState<string>(() => initialText ?? "");
  const [baseUrl, setBaseUrl] = useState("https://getthisshitdone.com/developer/");
  const [queryRows, setQueryRows] = useState<Array<{ key: string; value: string }>>([
    { key: "utm_source", value: "newsletter" },
    { key: "utm_medium", value: "email" },
    { key: "utm_campaign", value: "launch_2026" },
  ]);

  const parsed = useMemo(() => (urlInput.trim() ? parseUrlDetails(urlInput) : null), [urlInput]);
  const cleaned = useMemo(() => (urlInput.trim() ? cleanTrackingUrl(urlInput) : null), [urlInput]);
  const built = useMemo(() => buildUrlWithParams(baseUrl, queryRows), [baseUrl, queryRows]);

  const activeCopy =
    mode === "clean" && cleaned?.ok
      ? cleaned.data.cleaned
      : (mode === "query" || mode === "utm") && built.ok
        ? built.data
        : parsed?.ok
          ? JSON.stringify(parsed.data, null, 2)
          : "";

  return (
    <InspectorValidatorLayout
      controls={<SegmentedControl ariaLabel="URL mode" options={MODE_OPTIONS} value={mode} onChange={setMode} />}
      inputSection={
        mode === "query" || mode === "utm" ? (
          <div className="space-y-3">
            <Input
              aria-label="Base URL"
              monospace
              value={baseUrl}
              onChange={(e) => setBaseUrl(e.target.value)}
              placeholder="https://example.com/page"
            />
            <div className="space-y-2">
              {queryRows.map((row, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <Input
                    aria-label={`Parameter key ${idx + 1}`}
                    monospace
                    value={row.key}
                    onChange={(e) => {
                      const next = [...queryRows];
                      next[idx] = { ...row, key: e.target.value };
                      setQueryRows(next);
                    }}
                    placeholder="key"
                  />
                  <Input
                    aria-label={`Parameter value ${idx + 1}`}
                    monospace
                    value={row.value}
                    onChange={(e) => {
                      const next = [...queryRows];
                      next[idx] = { ...row, value: e.target.value };
                      setQueryRows(next);
                    }}
                    placeholder="value"
                  />
                  <Button
                    size="icon"
                    variant="ghost"
                    aria-label="Remove row"
                    onClick={() => setQueryRows(queryRows.filter((_, i) => i !== idx))}
                  >
                    <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                  </Button>
                </div>
              ))}
              <Button
                size="sm"
                variant="secondary"
                onClick={() => setQueryRows([...queryRows, { key: "", value: "" }])}
              >
                <Plus className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                Add parameter
              </Button>
            </div>
          </div>
        ) : (
          <Input
            aria-label="URL input"
            monospace
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder="https://example.com/path?utm_source=x#hash"
          />
        )
      }
      onSample={() => {
        if (mode === "query" || mode === "utm") {
          setBaseUrl("https://getthisshitdone.com/developer/");
          setQueryRows([
            { key: "utm_source", value: "github" },
            { key: "utm_medium", value: "readme" },
            { key: "utm_campaign", value: "v1_release" },
          ]);
        } else {
          setUrlInput(SAMPLE_TRACKED_URL);
        }
      }}
      onClear={() => {
        setUrlInput("");
        if (mode === "query" || mode === "utm") setQueryRows([]);
      }}
      copyValue={activeCopy}
      error={
        mode === "query" || mode === "utm"
          ? built.ok
            ? null
            : built.error
          : parsed && !parsed.ok
            ? parsed.error
            : null
      }
      statusText={
        mode === "clean" && cleaned?.ok
          ? cleaned.meta?.statusNote ?? null
          : mode === "parse" && parsed?.ok
            ? parsed.meta?.statusNote ?? null
            : built.ok
              ? "Ready"
              : null
      }
    >
      {mode === "clean" && cleaned?.ok ? (
        <InspectorSection title="Cleaned URL" badge={`${cleaned.data.removedCount} trackers removed`} copyValue={cleaned.data.cleaned}>
          <p className="break-all font-mono text-[13px] font-semibold text-[var(--ink)]">{cleaned.data.cleaned}</p>
          {cleaned.data.removedKeys.length > 0 ? (
            <p className="mt-2 text-[12px] text-[var(--ink-3)]">
              Removed parameters: {cleaned.data.removedKeys.join(", ")}
            </p>
          ) : null}
        </InspectorSection>
      ) : null}

      {mode === "parse" && parsed?.ok ? (
        <>
          <InspectorMetricGrid
            metrics={[
              { label: "Protocol", value: parsed.data.protocol, monospace: true },
              { label: "Host", value: parsed.data.hostname, monospace: true, copyValue: parsed.data.hostname },
              { label: "Path", value: parsed.data.pathname, monospace: true, copyValue: parsed.data.pathname },
              { label: "Hash", value: parsed.data.hash || "—", monospace: true },
            ]}
          />
          <InspectorSection title="Query Parameters" badge={`${parsed.data.params.length}`}>
            {parsed.data.params.length === 0 ? (
              <p className="text-[12.5px] text-[var(--ink-3)]">No query string parameters found.</p>
            ) : (
              <div className="divide-y divide-[var(--line-soft)] font-mono text-[12.5px]">
                {parsed.data.params.map((p, idx) => (
                  <div key={`${p.key}-${idx}`} className="flex items-center justify-between gap-3 py-1.5">
                    <span className="font-bold text-[var(--ink)]">
                      {p.key}
                      {p.tracking ? (
                        <span className="ml-2 rounded-[var(--r-xs)] bg-[var(--accent)] px-1.5 py-0.5 font-sans text-[10px] font-semibold text-[var(--accent-fg)]">
                          tracker
                        </span>
                      ) : null}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="break-all text-[var(--ink-2)]">{p.value}</span>
                      <CopyButton value={p.value} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </InspectorSection>
        </>
      ) : null}

      {(mode === "query" || mode === "utm") && built.ok ? (
        <InspectorSection title="Generated URL" copyValue={built.data}>
          <p className="break-all font-mono text-[13px] font-semibold text-[var(--ink)]">{built.data}</p>
        </InspectorSection>
      ) : null}
    </InspectorValidatorLayout>
  );
}
