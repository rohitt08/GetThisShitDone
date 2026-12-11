"use client";

import { CheckCircle2 } from "lucide-react";
import { Textarea } from "@frontend/components/Input";
import { WorkbenchPane } from "@frontend/workspace";
import { countLines, formatByteDelta, formatBytes, utf8ByteLength } from "@backend/files/clipboard";
import type { JsonParseMeta } from "@backend/processors/json";

export interface RawPaneProps {
  inputValue: string;
  onInputChange: (val: string) => void;
  outputValue: string;
  meta?: JsonParseMeta;
  hasError: boolean;
  isValidator: boolean;
  onClearInput: () => void;
}

export function RawPane({
  inputValue,
  onInputChange,
  outputValue,
  meta,
  hasError,
  isValidator,
  onClearInput,
}: RawPaneProps) {
  const inBytes = utf8ByteLength(inputValue);
  const outBytes = utf8ByteLength(outputValue);
  const inLines = countLines(inputValue);
  const delta = inputValue && outputValue && !hasError ? formatByteDelta(inBytes, outBytes) : undefined;

  return (
    <>
      <WorkbenchPane
        title="JSON Input"
        badge={`${inLines} ${inLines === 1 ? "line" : "lines"} · ${formatBytes(inBytes)}`}
        copyValue={inputValue}
        onClear={inputValue ? onClearInput : undefined}
      >
        <Textarea
          aria-label="JSON Input"
          monospace
          value={inputValue}
          onChange={(e) => onInputChange(e.target.value)}
          aria-invalid={hasError ? true : undefined}
          placeholder='{"service": "getthisshitdone", "local": true}'
          spellCheck={false}
          className="min-h-[340px] flex-1 rounded-none border-0 shadow-none focus:shadow-none"
        />
      </WorkbenchPane>

      <WorkbenchPane
        title={isValidator ? "Validation & Output" : "Formatted JSON"}
        badge={delta ?? (meta ? `${meta.rootType} · ${meta.itemCount} items · depth ${meta.depth}` : undefined)}
        copyValue={outputValue}
        actions={
          meta && !hasError ? (
            <span className="inline-flex items-center gap-1 rounded-[3px] border border-[var(--edge)] bg-[var(--success-soft)] px-2 py-0.5 text-[11px] font-bold text-[var(--success)]">
              <CheckCircle2 className="h-3 w-3" strokeWidth={1.75} aria-hidden="true" />
              <span>Valid {meta.isJsonLines ? "JSONL" : "JSON"}</span>
            </span>
          ) : null
        }
      >
        <Textarea
          aria-label="Formatted JSON Output"
          monospace
          readOnly
          value={outputValue}
          placeholder="Formatted output will appear here…"
          spellCheck={false}
          className="min-h-[340px] flex-1 rounded-none border-0 bg-[var(--surface)] shadow-none focus:shadow-none"
        />
      </WorkbenchPane>
    </>
  );
}
