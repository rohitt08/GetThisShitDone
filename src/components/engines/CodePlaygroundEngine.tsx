"use client";

import { Play, RotateCcw, Sparkles, Terminal, Trash2 } from "lucide-react";
import { useEffect, useId, useMemo, useState } from "react";
import { DownloadButton, ToolActionBar, ToolPage, useSyncToolStatus } from "@/components/tool";
import { WorkbenchPane } from "@/components/tool/WorkbenchPane";
import { Button } from "@/components/ui/Button";
import { CopyButton } from "@/components/ui/CopyButton";
import { Textarea } from "@/components/ui/Input";
import { SegmentedControl, type SegmentOption } from "@/components/ui/Toggle";
import type { ToolEngineProps } from "@/lib/registry/types";
import {
  buildPlaygroundSrcDoc,
  PLAYGROUND_DEFAULT_SAMPLE,
  type PlaygroundFocus,
} from "@/lib/tools/code-playground";

const TAB_OPTIONS: readonly SegmentOption<PlaygroundFocus>[] = [
  { value: "html", label: "HTML" },
  { value: "css", label: "CSS" },
  { value: "js", label: "JavaScript" },
];

interface ConsoleLine {
  id: number;
  level: string;
  text: string;
}

export default function CodePlaygroundEngine({
  preset,
  initialText,
}: ToolEngineProps) {
  const initialFocus: PlaygroundFocus =
    preset?.focus === "css" ? "css" : preset?.focus === "js" ? "js" : "html";

  const [focus, setFocus] = useState<PlaygroundFocus>(initialFocus);
  const [html, setHtml] = useState<string>(() =>
    initialFocus === "html" && initialText ? initialText : PLAYGROUND_DEFAULT_SAMPLE.html
  );
  const [css, setCss] = useState<string>(() =>
    initialFocus === "css" && initialText ? initialText : PLAYGROUND_DEFAULT_SAMPLE.css
  );
  const [js, setJs] = useState<string>(() =>
    initialFocus === "js" && initialText ? initialText : PLAYGROUND_DEFAULT_SAMPLE.js
  );
  const [runVersion, setRunVersion] = useState(0);
  const [logs, setLogs] = useState<ConsoleLine[]>([]);
  const channelId = useId();

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      const data = event.data as
        | { __unikitPlayground?: boolean; channel?: string; level?: string; text?: string }
        | null;
      if (!data || !data.__unikitPlayground || data.channel !== channelId) return;
      setLogs((prev) => [
        ...prev.slice(-99),
        { id: Date.now() + prev.length, level: data.level ?? "log", text: data.text ?? "" },
      ]);
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [channelId]);

  const srcDoc = useMemo(
    () => buildPlaygroundSrcDoc(html, css, js, `${channelId}-${runVersion}`),
    [channelId, css, html, js, runVersion]
  );

  useEffect(() => {
    const onMsgRun = (event: MessageEvent) => {
      const data = event.data as
        | { __unikitPlayground?: boolean; channel?: string; level?: string; text?: string }
        | null;
      if (!data || !data.__unikitPlayground) return;
      if (data.channel === `${channelId}-${runVersion}`) {
        setLogs((prev) => [
          ...prev.slice(-99),
          { id: Date.now() + Math.random(), level: data.level ?? "log", text: data.text ?? "" },
        ]);
      }
    };
    window.addEventListener("message", onMsgRun);
    return () => window.removeEventListener("message", onMsgRun);
  }, [channelId, runVersion]);

  const statusText = `Sandboxed preview · ${logs.length} console ${logs.length === 1 ? "line" : "lines"}`;
  useSyncToolStatus(statusText, null, false);

  const handleRerun = () => {
    setLogs([]);
    setRunVersion((v) => v + 1);
  };

  const handleResetSample = () => {
    setHtml(PLAYGROUND_DEFAULT_SAMPLE.html);
    setCss(PLAYGROUND_DEFAULT_SAMPLE.css);
    setJs(PLAYGROUND_DEFAULT_SAMPLE.js);
    setLogs([]);
    setRunVersion((v) => v + 1);
  };

  const activeCode = focus === "html" ? html : focus === "css" ? css : js;
  const setActiveCode = (val: string) => {
    if (focus === "html") setHtml(val);
    else if (focus === "css") setCss(val);
    else setJs(val);
  };

  return (
    <ToolPage wide>
      <ToolActionBar>
        <div className="flex flex-wrap items-center gap-2">
          <SegmentedControl
            ariaLabel="Editor file"
            options={TAB_OPTIONS}
            value={focus}
            onChange={setFocus}
          />
          <Button size="sm" variant="primary" onClick={handleRerun}>
            <Play className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />
            Run
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <Button size="sm" variant="secondary" onClick={handleResetSample}>
            <Sparkles className="h-3.5 w-3.5" strokeWidth={2.25} aria-hidden="true" />
            Sample
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => {
              setHtml("");
              setCss("");
              setJs("");
              setLogs([]);
            }}
          >
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={2.25} aria-hidden="true" />
            Clear
          </Button>
          <CopyButton value={activeCode} label={`Copy ${focus.toUpperCase()}`} />
          <DownloadButton value={srcDoc} filename="playground.html" mimeType="text/html" />
        </div>
      </ToolActionBar>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <WorkbenchPane
          title={`${focus.toUpperCase()} Editor`}
          badge={`${activeCode.split("\n").length} lines`}
          copyValue={activeCode}
        >
          <Textarea
            aria-label={`${focus.toUpperCase()} code editor`}
            monospace
            spellCheck={false}
            value={activeCode}
            onChange={(e) => setActiveCode(e.target.value)}
            className="min-h-[380px] flex-1 rounded-none border-0 shadow-none focus:shadow-none"
          />
        </WorkbenchPane>

        <div className="flex flex-col gap-4">
          <WorkbenchPane title="Live Preview" badge="sandboxed iframe">
            <iframe
              key={runVersion}
              title="Live Playground Preview"
              sandbox="allow-scripts"
              srcDoc={srcDoc}
              className="min-h-[260px] w-full flex-1 bg-white"
            />
          </WorkbenchPane>

          <section aria-label="Console output" className="card overflow-hidden">
            <div className="flex items-center justify-between border-b border-[var(--edge)] bg-[var(--surface-2)] px-3.5 py-2">
              <div className="flex items-center gap-2 text-[12.5px] font-bold text-[var(--ink)]">
                <Terminal className="h-3.5 w-3.5" strokeWidth={2.25} aria-hidden="true" />
                Console ({logs.length})
              </div>
              <Button size="sm" variant="ghost" onClick={() => setLogs([])} disabled={logs.length === 0}>
                <Trash2 className="h-3 w-3" strokeWidth={2.25} aria-hidden="true" />
                Clear
              </Button>
            </div>
            <div className="max-h-[140px] min-h-[96px] overflow-y-auto p-2.5 font-mono text-[12px]">
              {logs.length === 0 ? (
                <p className="text-[var(--ink-3)]">Console messages appear here…</p>
              ) : (
                logs.map((entry) => (
                  <div
                    key={entry.id}
                    className={`border-b border-[var(--line-soft)] py-1 last:border-b-0 ${
                      entry.level === "error"
                        ? "text-[var(--danger)]"
                        : entry.level === "warn"
                          ? "text-[var(--warning)]"
                          : "text-[var(--ink)]"
                    }`}
                  >
                    <span className="mr-2 font-bold uppercase opacity-70">[{entry.level}]</span>
                    {entry.text}
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      </div>
    </ToolPage>
  );
}
