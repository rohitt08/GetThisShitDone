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
      className={`card-flat flex items-start gap-3 p-4 shadow-[4px_4px_0_var(--danger)] ${className}`.trim()}
    >
      <span
        aria-hidden="true"
        className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--r-sm)] border border-[var(--edge)] bg-[var(--danger-soft)] text-[var(--danger)]"
      >
        <AlertTriangle className="h-4 w-4" strokeWidth={2.5} />
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-[12px] font-extrabold uppercase tracking-[0.04em] text-[var(--danger)]">
            {title}
          </p>
          {line !== undefined ? (
            <span className="rounded-[3px] border border-[var(--edge)] bg-[var(--surface-2)] px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--ink-2)]">
              Line {line}
              {column !== undefined ? `, Col ${column}` : ""}
            </span>
          ) : null}
        </div>
        <p className="mt-1 break-words [overflow-wrap:anywhere] text-[13px] font-medium text-[var(--ink)]">
          {reason}
        </p>
        {action ? (
          <p className="mt-1 break-words [overflow-wrap:anywhere] text-[12.5px] text-[var(--ink-3)]">
            {action}
          </p>
        ) : null}

        {onRetry ? (
          <div className="mt-3">
            <Button
              size="sm"
              variant="secondary"
              onClick={onRetry}
              leftIcon={<RotateCcw className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />}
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
          className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-[var(--r-sm)] text-[var(--ink-3)] transition-colors hover:bg-[var(--hover)] hover:text-[var(--ink)]"
        >
          <X className="h-4 w-4" strokeWidth={2.5} aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}
