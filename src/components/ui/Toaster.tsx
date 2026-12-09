"use client";

import { CheckCircle2, Info, X } from "lucide-react";
import { useSyncExternalStore } from "react";

export interface ToastItem {
  id: number;
  message: string;
  tone: "default" | "success" | "error";
}

const MAX_TOASTS = 3;
const TOAST_DURATION_MS = 2200;

let nextId = 1;
let toasts: readonly ToastItem[] = [];
const listeners = new Set<() => void>();
const timers = new Map<number, ReturnType<typeof setTimeout>>();

function notify() {
  for (const listener of listeners) listener();
}

export function dismissToast(id: number): void {
  const timer = timers.get(id);
  if (timer) {
    clearTimeout(timer);
    timers.delete(id);
  }
  const filtered = toasts.filter((t) => t.id !== id);
  if (filtered.length !== toasts.length) {
    toasts = filtered;
    notify();
  }
}

export function clearToasts(): void {
  for (const timer of timers.values()) clearTimeout(timer);
  timers.clear();
  toasts = [];
  notify();
}

export function toast(
  message: string,
  options: { tone?: ToastItem["tone"]; durationMs?: number } = {}
): number {
  const id = nextId++;
  const entry: ToastItem = {
    id,
    message,
    tone: options.tone ?? "default",
  };

  const next = [...toasts, entry];
  if (next.length > MAX_TOASTS) {
    const removed = next.splice(0, next.length - MAX_TOASTS);
    for (const r of removed) {
      const t = timers.get(r.id);
      if (t) {
        clearTimeout(t);
        timers.delete(r.id);
      }
    }
  }

  toasts = next;
  notify();

  const duration = options.durationMs ?? TOAST_DURATION_MS;
  const timer = setTimeout(() => {
    dismissToast(id);
  }, duration);
  timers.set(id, timer);

  return id;
}

const EMPTY_TOASTS: readonly ToastItem[] = [];

export function useToasts(): readonly ToastItem[] {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => toasts,
    () => EMPTY_TOASTS
  );
}

export function Toaster() {
  const items = useToasts();
  if (items.length === 0) return null;

  return (
    <div
      aria-live="polite"
      aria-atomic="false"
      className="pointer-events-none fixed bottom-10 left-1/2 z-[200] flex -translate-x-1/2 flex-col items-center gap-2 max-md:bottom-20"
    >
      {items.map((item) => (
        <div
          key={item.id}
          role="status"
          className="anim-pop pointer-events-auto flex items-center gap-2 rounded-[var(--r)] border border-[var(--edge)] bg-[var(--ink)] px-3.5 py-2 text-[13px] font-semibold text-[var(--paper)] shadow-[4px_4px_0_var(--cat)]"
        >
          {item.tone === "success" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--mint)]" strokeWidth={2.5} aria-hidden="true" />
          ) : (
            <Info className="h-4 w-4 shrink-0 text-[var(--cat)]" strokeWidth={2.5} aria-hidden="true" />
          )}
          <span>{item.message}</span>
          <button
            type="button"
            aria-label="Dismiss notification"
            onClick={() => dismissToast(item.id)}
            className="ms-1 inline-flex h-5 w-5 items-center justify-center rounded-[var(--r-sm)] opacity-70 transition-opacity hover:opacity-100"
          >
            <X className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />
          </button>
        </div>
      ))}
    </div>
  );
}
