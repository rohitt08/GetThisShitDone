"use client";

import { Plus, Send, Sparkles, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import {
  CopyButton,
  Input,
  InspectorSection,
  Textarea,
  ToolErrorBanner,
  ToolPage,
  useSyncToolStatus,
} from "@frontend/workspace";
import { WorkbenchPane } from "@frontend/workspace/WorkbenchPane";
import { Button } from "@frontend/components/Button";
import { Select } from "@frontend/components/Input";
import { Checkbox, SegmentedControl, type SegmentOption } from "@frontend/components/Toggle";
import type { ToolEngineProps, ToolErrorDetail } from "@backend/catalog/types";
import {
  generateRequestCode,
  parseCurlCommand,
  sendHttpRequest,
  type CodeTarget,
  type HttpHeaderPair,
  type HttpMethod,
  type HttpResponseResult,
} from "@backend/processors/http-client";

const METHODS: readonly HttpMethod[] = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD", "OPTIONS"];
const CODE_TARGETS: readonly SegmentOption<CodeTarget>[] = [
  { value: "curl", label: "cURL" },
  { value: "fetch", label: "fetch()" },
  { value: "axios", label: "Axios" },
  { value: "httpie", label: "HTTPie" },
];

const SAMPLE_CURL = `curl -X POST "https://jsonplaceholder.typicode.com/posts" -H "Content-Type: application/json" -d '{"title":"GetThisShitDone Local Request","body":"Zero proxy","userId":1}'`;

export default function HttpClientEngine({ preset, initialText }: ToolEngineProps) {
  const initialTarget: CodeTarget =
    preset?.target === "fetch" || preset?.target === "axios" || preset?.target === "httpie"
      ? (preset.target as CodeTarget)
      : "curl";

  const [tab, setTab] = useState<"builder" | "code" | "import">(() =>
    preset?.mode === "import" ? "import" : preset?.tab === "code" ? "code" : "builder"
  );
  const [method, setMethod] = useState<HttpMethod>("POST");
  const [url, setUrl] = useState("https://jsonplaceholder.typicode.com/posts");
  const [headers, setHeaders] = useState<HttpHeaderPair[]>([
    { key: "Content-Type", value: "application/json", enabled: true },
  ]);
  const [body, setBody] = useState(JSON.stringify({ service: "getthisshitdone", local: true }, null, 2));
  const [codeTarget, setCodeTarget] = useState<CodeTarget>(initialTarget);
  const [curlInput, setCurlInput] = useState(() => initialText ?? "");

  const [response, setResponse] = useState<HttpResponseResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<ToolErrorDetail | null>(null);
  const [statusNote, setStatusNote] = useState<string | null>("Ready — explicit Send only");

  const generatedCode = useMemo(
    () => generateRequestCode({ method, url, headers, body }, codeTarget),
    [body, codeTarget, headers, method, url]
  );

  useSyncToolStatus(statusNote, error, busy);

  const handleSend = async () => {
    setBusy(true);
    setError(null);
    const res = await sendHttpRequest({ method, url, headers, body });
    setBusy(false);
    if (res.ok) {
      setResponse(res.data);
      setStatusNote(res.meta?.statusNote ?? null);
    } else {
      setResponse(null);
      setError(res.error);
      setStatusNote(null);
    }
  };

  const handleImportCurl = () => {
    const res = parseCurlCommand(curlInput);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setError(null);
    setMethod(res.data.method);
    setUrl(res.data.url);
    setHeaders(res.data.headers.length > 0 ? res.data.headers : [{ key: "", value: "", enabled: true }]);
    setBody(res.data.body);
    setStatusNote(res.meta?.statusNote ?? null);
    setTab("code");
  };

  return (
    <ToolPage wide>
      <div className="flex flex-wrap items-center gap-2 rounded-[var(--r)] border border-[var(--edge)] bg-[var(--surface)] p-3">
        <Select
          aria-label="HTTP method"
          value={method}
          onChange={(e) => setMethod(e.target.value as HttpMethod)}
          className="h-9 w-28 font-mono text-[12.5px] font-bold"
        >
          {METHODS.map((m) => (
            <option key={m} value={m}>{m}</option>
          ))}
        </Select>
        <div className="min-w-[220px] flex-1">
          <Input
            aria-label="Request URL"
            monospace
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://api.example.com/v1/resource"
          />
        </div>
        <Button variant="primary" onClick={() => void handleSend()} disabled={busy}>
          <Send className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
          {busy ? "Sending…" : "Send"}
        </Button>
        <SegmentedControl
          ariaLabel="Client view"
          options={[
            { value: "builder", label: "Request & Response" },
            { value: "code", label: "Codegen" },
            { value: "import", label: "Import cURL" },
          ]}
          value={tab}
          onChange={setTab}
        />
      </div>

      <ToolErrorBanner error={error} />

      {tab === "import" ? (
        <WorkbenchPane
          title="Import cURL Command"
          actions={
            <div className="flex items-center gap-1.5">
              <Button size="sm" variant="secondary" onClick={() => setCurlInput(SAMPLE_CURL)}>
                <Sparkles className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                Sample
              </Button>
              <Button size="sm" variant="primary" onClick={handleImportCurl}>
                Parse cURL
              </Button>
            </div>
          }
        >
          <Textarea
            aria-label="cURL command input"
            monospace
            value={curlInput}
            onChange={(e) => setCurlInput(e.target.value)}
            placeholder='curl -X POST "https://api.example.com" -H "Content-Type: application/json" -d "{...}"'
            className="min-h-[180px] rounded-none border-0 shadow-none"
          />
        </WorkbenchPane>
      ) : null}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="space-y-4">
          <InspectorSection
            title="Headers"
            badge={`${headers.filter((h) => h.enabled && h.key).length}`}
            actions={
              <Button
                size="sm"
                variant="secondary"
                onClick={() => setHeaders([...headers, { key: "", value: "", enabled: true }])}
              >
                <Plus className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                Add
              </Button>
            }
          >
            <div className="space-y-2">
              {headers.map((h, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <Checkbox
                    checked={h.enabled}
                    onCheckedChange={(v) => {
                      const next = [...headers];
                      next[idx] = { ...h, enabled: v };
                      setHeaders(next);
                    }}
                    label=""
                  />
                  <Input
                    aria-label={`Header key ${idx + 1}`}
                    monospace
                    value={h.key}
                    onChange={(e) => {
                      const next = [...headers];
                      next[idx] = { ...h, key: e.target.value };
                      setHeaders(next);
                    }}
                    placeholder="Header name"
                  />
                  <Input
                    aria-label={`Header value ${idx + 1}`}
                    monospace
                    value={h.value}
                    onChange={(e) => {
                      const next = [...headers];
                      next[idx] = { ...h, value: e.target.value };
                      setHeaders(next);
                    }}
                    placeholder="Value"
                  />
                  <Button
                    size="icon"
                    variant="ghost"
                    aria-label="Delete header"
                    onClick={() => setHeaders(headers.filter((_, i) => i !== idx))}
                  >
                    <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                  </Button>
                </div>
              ))}
            </div>
          </InspectorSection>

          <WorkbenchPane title="Request Body" copyValue={body}>
            <Textarea
              aria-label="Request body"
              monospace
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder='{"key": "value"}'
              className="min-h-[160px] rounded-none border-0 shadow-none"
            />
          </WorkbenchPane>
        </div>

        <div className="space-y-4">
          <WorkbenchPane
            title="Generated Request Snippet"
            copyValue={generatedCode}
            actions={
              <SegmentedControl
                ariaLabel="Code target"
                options={CODE_TARGETS}
                value={codeTarget}
                onChange={setCodeTarget}
              />
            }
          >
            <Textarea
              aria-label="Generated client snippet"
              readOnly
              monospace
              value={generatedCode}
              className="min-h-[210px] rounded-none border-0 bg-[var(--surface-2)] shadow-none"
            />
          </WorkbenchPane>

          {response ? (
            <WorkbenchPane
              title={`Response ${response.status} ${response.statusText}`}
              badge={`${response.durationMs} ms · ${response.sizeBytes} B`}
              copyValue={response.body}
            >
              <Textarea
                aria-label="HTTP response body"
                readOnly
                monospace
                value={response.body}
                className="min-h-[180px] rounded-none border-0 bg-[var(--surface-2)] shadow-none"
              />
            </WorkbenchPane>
          ) : (
            <InspectorSection title="Direct Browser Execution" actions={<CopyButton value={generatedCode} label="Copy snippet" />}>
              <p className="text-[12.5px] leading-relaxed text-[var(--ink-2)]">
                Code generation & cURL parsing run 100% locally offline. Clicking <strong>Send</strong> sends the HTTP request directly from your browser with zero proxies or cookies (<code className="font-mono">credentials: &quot;omit&quot;</code>).
              </p>
            </InspectorSection>
          )}
        </div>
      </div>
    </ToolPage>
  );
}
