"use client";

import { Download, Sparkles } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { CopyButton, readFileAsText, Textarea, ToolActionBar, ToolPage, useSyncToolStatus } from "@frontend/workspace";
import { WorkbenchPane } from "@frontend/workspace/WorkbenchPane";
import { Button } from "@frontend/components/Button";
import type { ToolEngineProps } from "@backend/catalog/types";
import { markdownToSafeHtml } from "@backend/processors/markdown-tools";

const SAMPLE_MD = `# GetThisShitDone Markdown Studio

Write **bold**, *italic*, ~~strikethrough~~, \`inline code\`, and [links](https://getthisshitdone.com).

## Features
- [x] Instant sanitized live HTML preview
- [x] 100% browser-local editing
- [ ] Zero uploads

> Every line is rendered directly on your device.

\`\`\`ts
export const ready = true;
\`\`\``;

export default function MarkdownEditorEngine({ initialFiles, initialText }: ToolEngineProps) {
  const [markdown, setMarkdown] = useState<string>(() => initialText ?? SAMPLE_MD);
  const safeHtml = useMemo(() => markdownToSafeHtml(markdown), [markdown]);

  useEffect(() => {
    const f = initialFiles?.[0];
    if (!f) return;
    let active = true;
    void readFileAsText(f).then((t) => {
      if (active) setMarkdown(t);
    });
    return () => {
      active = false;
    };
  }, [initialFiles]);

  useSyncToolStatus(`${markdown.split(/\s+/).filter(Boolean).length} words`, null, false);

  const downloadHtml = () => {
    const doc = `<!doctype html><html><head><meta charset="utf-8"><title>Markdown Export</title><style>body{font-family:system-ui,sans-serif;max-width:740px;margin:40px auto;padding:0 20px;line-height:1.6}pre{background:#f5f5f5;padding:12px;border-radius:8px;overflow:auto}</style></head><body>${safeHtml}</body></html>`;
    const u = URL.createObjectURL(new Blob([doc], { type: "text/html" }));
    const a = document.createElement("a");
    a.href = u;
    a.download = "document.html";
    a.click();
    setTimeout(() => URL.revokeObjectURL(u), 1000);
  };

  return (
    <ToolPage wide>
      <ToolActionBar>
        <div className="flex items-center gap-1.5">
          <Button size="sm" variant="secondary" onClick={() => setMarkdown(SAMPLE_MD)}>
            <Sparkles className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            Sample
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setMarkdown("")} disabled={!markdown}>
            Clear
          </Button>
        </div>
        <div className="flex items-center gap-1.5">
          <CopyButton value={safeHtml} label="Copy HTML" />
          <Button size="sm" variant="primary" onClick={downloadHtml}>
            <Download className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            Export HTML
          </Button>
        </div>
      </ToolActionBar>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <WorkbenchPane title="Markdown" copyValue={markdown}>
          <Textarea
            aria-label="Markdown editor"
            monospace
            value={markdown}
            onChange={(e) => setMarkdown(e.target.value)}
            className="min-h-[400px] rounded-none border-0 shadow-none"
          />
        </WorkbenchPane>

        <WorkbenchPane title="Rendered Preview" badge="DOMPurify">
          <article
            className="prose prose-sm max-w-none p-5 text-[14px] leading-relaxed text-[var(--ink)] [&_h1]:text-2xl [&_h1]:font-extrabold [&_h2]:mt-4 [&_h2]:text-lg [&_h2]:font-bold [&_pre]:rounded [&_pre]:bg-[var(--surface-2)] [&_pre]:p-3 [&_blockquote]:border-l-4 [&_blockquote]:border-[var(--cat)] [&_blockquote]:pl-3"
            dangerouslySetInnerHTML={{ __html: safeHtml }}
          />
        </WorkbenchPane>
      </div>
    </ToolPage>
  );
}
