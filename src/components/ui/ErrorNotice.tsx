import { AlertTriangle, RotateCcw, X } from "lucide-react";
import { Button } from "./Button";

export interface ErrorNoticeProps {
  title: string;
  reason: string;
  action?: string;
  line?: number;
  column?: number;
  onRetry?: () => void;
  onDismiss?: () => void;
  className?: string;
}

export function ErrorNotice({
  title,
  reason,
  action,
  line,
  column,
  onRetry,
  onDismiss,
  className = "",
}: ErrorNoticeProps) {
  return (
    <div
      role="alert"
      className={`flex items-start gap-3 rounded-[var(--r)] border border-[var(--danger)] bg-[var(--danger-soft)] p-4 ${className}`.trim()}
    >
      <span
        aria-hidden="true"
        className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--r)] border border-[var(--danger)] bg-[var(--paper)] text-[var(--danger)]"
      >
        <AlertTriangle className="h-4 w-4" strokeWidth={1.75} />
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="font-display text-[12.5px] font-bold uppercase tracking-[0.04em] text-[var(--danger)]">
            {title}
          </p>
          {line !== undefined ? (
            <span className="rounded-[4px] border border-[var(--edge-strong)] bg-[var(--paper)] px-1.5 py-0.5 font-mono text-[11px] font-medium text-[var(--ink-2)]">
              Line {line}
              {column !== undefined ? `, Col ${column}` : ""}
            </span>
          ) : null}
        </div>
        <p className="mt-1 break-words [overflow-wrap:anywhere] text-[13px] font-medium text-[var(--ink)]">
          {reason}
        </p>
        {action ? (
          <p className="mt-1 break-words [overflow-wrap:anywhere] text-[12.5px] text-[var(--ink-2)]">
            {action}
          </p>
        ) : null}

        {onRetry ? (
          <div className="mt-3">
            <Button
              size="sm"
              variant="secondary"
              onClick={onRetry}
              leftIcon={<RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />}
            >
              Try again
            </Button>
          </div>
        ) : null}
      </div>

      {onDismiss ? (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss error"
          className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-[var(--r)] text-[var(--ink-2)] transition-colors hover:bg-[var(--surface)] hover:text-[var(--ink)]"
        >
          <X className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}
