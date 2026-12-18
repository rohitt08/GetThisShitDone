"use client";

import { ArrowLeft, Loader2 } from "lucide-react";
import Link from "next/link";
import {
  Component,
  Suspense,
  lazy,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { ErrorNotice } from "@frontend/components/ErrorNotice";
import { getTool, implOf } from "@backend/catalog";
import { IMPL_LOADERS } from "@backend/catalog/loaders";
import { clearHandoff, peekHandoff } from "@backend/storage/handoff";
import { recordToolUse } from "@backend/storage/recents";
import { ToolShell } from "./ToolShell";

interface BoundaryProps {
  children: ReactNode;
  onReset?: () => void;
}

interface BoundaryState {
  hasError: boolean;
  message: string;
}

export class ToolErrorBoundary extends Component<BoundaryProps, BoundaryState> {
  override state: BoundaryState = { hasError: false, message: "" };

  static getDerivedStateFromError(error: Error): BoundaryState {
    return {
      hasError: true,
      message: error.message || "Unexpected rendering error",
    };
  }

  override render() {
    if (this.state.hasError) {
      return (
        <div className="mx-auto max-w-2xl p-6">
          <ErrorNotice
            title="Workspace error"
            reason={this.state.message}
            action="Reset the workspace or reload the page to try again."
            onRetry={() => {
              this.setState({ hasError: false, message: "" });
              this.props.onReset?.();
            }}
          />
        </div>
      );
    }
    return this.props.children;
  }
}

export function ToolLoadingPill() {
  return (
    <div className="flex min-h-[240px] items-center justify-center p-8">
      <div
        role="status"
        className="studio-card inline-flex items-center gap-2.5 px-4 py-2.5 text-[13px] font-medium text-[var(--ink-2)]"
      >
        <Loader2 className="h-4 w-4 animate-spin text-[var(--accent-ink)]" strokeWidth={1.75} aria-hidden="true" />
        <span>Loading tool…</span>
      </div>
    </div>
  );
}

export function ToolHost({ toolId, guide }: { toolId: string; guide?: ReactNode }) {
  return <ToolHostInner key={toolId} toolId={toolId} guide={guide} />;
}

function ToolHostInner({ toolId, guide }: { toolId: string; guide?: ReactNode }) {
  const tool = getTool(toolId);
  const [handoff] = useState(() => peekHandoff(toolId));

  useEffect(() => {
    clearHandoff(toolId);
    if (tool) {
      void recordToolUse(tool.id);
    }
  }, [tool, toolId]);

  const LazyEngine = useMemo(() => {
    if (!tool) return null;
    const loader = IMPL_LOADERS[implOf(tool)];
    return lazy(loader);
  }, [tool]);

  if (!tool || !LazyEngine) {
    return (
      <div className="mx-auto flex max-w-2xl flex-col gap-4 p-8">
        <ErrorNotice
          title="Tool not found"
          reason={`No tool registered under slug "${toolId}".`}
          action="Return to the Developer tools directory."
        />
        <div>
          <Link
            href="/developer/"
            className="inline-flex h-9 items-center gap-2 rounded-[var(--r)] border border-[var(--edge-strong)] bg-[var(--surface)] px-3.5 text-[13px] font-medium text-[var(--ink)] no-underline hover:border-[var(--accent)]"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            <span>Back to Developer tools</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <ToolShell tool={tool} guide={guide}>
      <ToolErrorBoundary>
        <Suspense fallback={<ToolLoadingPill />}>
          <LazyEngine
            tool={tool}
            preset={tool.preset}
            initialFiles={handoff?.files}
            initialText={handoff?.text}
          />
        </Suspense>
      </ToolErrorBoundary>
    </ToolShell>
  );
}
