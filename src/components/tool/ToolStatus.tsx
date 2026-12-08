"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { normalizeToolError, type ToolErrorInput } from "./ToolControls";

export type ToolStatusTone = "ready" | "busy" | "success" | "error" | "warning";

export interface ToolStatusState {
  text: string;
  tone?: ToolStatusTone;
  busy?: boolean;
}

interface ToolStatusDispatchValue {
  setStatus: (next: string | ToolStatusState) => void;
  resetStatus: () => void;
}

interface ToolStatusContextValue extends ToolStatusDispatchValue {
  status: ToolStatusState;
}

export const DEFAULT_TOOL_STATUS: ToolStatusState = {
  text: "Ready",
  tone: "ready",
  busy: false,
};

const ToolStatusStateContext = createContext<ToolStatusState | null>(null);
const ToolStatusDispatchContext = createContext<ToolStatusDispatchValue | null>(null);
const ToolActionsTargetContext = createContext<HTMLDivElement | null>(null);

export function useToolStatus(): ToolStatusContextValue {
  const status = useContext(ToolStatusStateContext) ?? DEFAULT_TOOL_STATUS;
  const dispatch = useContext(ToolStatusDispatchContext);
  const noopSet = useCallback(() => undefined, []);
  const noopReset = useCallback(() => undefined, []);
  return {
    status,
    setStatus: dispatch?.setStatus ?? noopSet,
    resetStatus: dispatch?.resetStatus ?? noopReset,
  };
}

export function useSyncToolStatus(
  statusText?: string | null,
  error?: ToolErrorInput,
  busy = false
): void {
  const dispatch = useContext(ToolStatusDispatchContext);
  const normalizedError = normalizeToolError(error);
  const errorReason = normalizedError
    ? normalizedError.line !== undefined
      ? `${normalizedError.title} (Line ${normalizedError.line})`
      : normalizedError.title
    : null;

  useEffect(() => {
    if (!dispatch) return;
    if (busy) {
      dispatch.setStatus({ text: statusText ?? "Processing…", tone: "busy", busy: true });
      return;
    }
    if (errorReason) {
      dispatch.setStatus({ text: errorReason, tone: "error", busy: false });
      return;
    }
    if (statusText) {
      dispatch.setStatus({ text: statusText, tone: "ready", busy: false });
      return;
    }
    dispatch.resetStatus();
  }, [busy, dispatch, errorReason, statusText]);
}

export function ToolActions({ children }: { children: ReactNode }) {
  const container = useContext(ToolActionsTargetContext);
  if (!container) return null;
  return createPortal(children, container);
}

export function ToolShellProvider({
  actionsTarget,
  children,
}: {
  actionsTarget: HTMLDivElement | null;
  children: ReactNode;
}) {
  const [status, setStatusState] = useState<ToolStatusState>(DEFAULT_TOOL_STATUS);

  const setStatus = useCallback((next: string | ToolStatusState) => {
    const resolved: ToolStatusState =
      typeof next === "string"
        ? { text: next, tone: "ready", busy: false }
        : {
            text: next.text,
            tone: next.tone ?? (next.busy ? "busy" : "ready"),
            busy: Boolean(next.busy || next.tone === "busy"),
          };
    setStatusState((prev) =>
      prev.text === resolved.text &&
      prev.tone === resolved.tone &&
      prev.busy === resolved.busy
        ? prev
        : resolved
    );
  }, []);

  const resetStatus = useCallback(() => {
    setStatusState((prev) =>
      prev.text === DEFAULT_TOOL_STATUS.text &&
      prev.tone === DEFAULT_TOOL_STATUS.tone &&
      prev.busy === DEFAULT_TOOL_STATUS.busy
        ? prev
        : DEFAULT_TOOL_STATUS
    );
  }, []);

  const dispatchValue = useMemo<ToolStatusDispatchValue>(
    () => ({ setStatus, resetStatus }),
    [resetStatus, setStatus]
  );

  return (
    <ToolStatusDispatchContext.Provider value={dispatchValue}>
      <ToolStatusStateContext.Provider value={status}>
        <ToolActionsTargetContext.Provider value={actionsTarget}>
          {children}
        </ToolActionsTargetContext.Provider>
      </ToolStatusStateContext.Provider>
    </ToolStatusDispatchContext.Provider>
  );
}
