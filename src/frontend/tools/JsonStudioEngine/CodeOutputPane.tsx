"use client";

import { DownloadButton, WorkbenchPane } from "@frontend/workspace";
import { Textarea } from "@frontend/components/Input";
import { countLines, formatBytes, utf8ByteLength } from "@backend/files/clipboard";

export interface CodeOutputPaneProps {
  title: string;
  value: string;
  filename: string;
  mimeType: string;
  placeholder: string;
}

export function CodeOutputPane({
  title,
  value,
  filename,
  mimeType,
  placeholder,
}: CodeOutputPaneProps) {
  const lines = countLines(value);
  const bytes = utf8ByteLength(value);

  return (
    <WorkbenchPane
      title={title}
      badge={value ? `${lines} ${lines === 1 ? "line" : "lines"} · ${formatBytes(bytes)}` : undefined}
      copyValue={value}
      actions={
        <DownloadButton
          value={value}
          filename={filename}
          mimeType={mimeType}
          disabled={!value}
        />
      }
    >
      <Textarea
        aria-label={title}
        monospace
        readOnly
        value={value}
        placeholder={placeholder}
        spellCheck={false}
        className="min-h-[340px] flex-1 rounded-none border-0 bg-[var(--surface)] shadow-none focus:shadow-none"
      />
    </WorkbenchPane>
  );
}
