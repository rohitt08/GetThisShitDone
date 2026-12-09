"use client";

import { useSyncExternalStore } from "react";

export interface KbdProps {
  combo: string;
  className?: string;
}

function formatToken(token: string, isMac: boolean): string {
  const norm = token.trim().toLowerCase();
  switch (norm) {
    case "mod":
      return isMac ? "⌘" : "Ctrl";
    case "shift":
      return isMac ? "⇧" : "Shift";
    case "alt":
      return isMac ? "⌥" : "Alt";
    case "esc":
    case "escape":
      return "Esc";
    case "enter":
    case "return":
      return "↵";
    case "up":
      return "↑";
    case "down":
      return "↓";
    default:
      return token.trim().toUpperCase();
  }
}

function subscribeNoop(): () => void {
  return () => {};
}

function getIsMacSnapshot(): boolean {
  if (typeof navigator === "undefined") return false;
  const platform =
    (navigator as Navigator & { userAgentData?: { platform?: string } }).userAgentData
      ?.platform ??
    navigator.platform ??
    navigator.userAgent;
  return /mac|iphone|ipad|ipod/i.test(platform);
}

export function Kbd({ combo, className = "" }: KbdProps) {
  const isMac = useSyncExternalStore(subscribeNoop, getIsMacSnapshot, () => false);
  const keys = combo.split("+").filter(Boolean);

  return (
    <span className={`inline-flex items-center gap-0.5 select-none ${className}`.trim()}>
      {keys.map((token, idx) => (
        <kbd
          key={`${token}-${idx}`}
          className="inline-flex min-w-[20px] items-center justify-center rounded-[3px] border-[1.5px] border-[var(--edge)] bg-[var(--surface-2)] px-1 py-0.5 font-mono text-[10.5px] font-bold leading-none text-[var(--ink-2)] shadow-[1.5px_1.5px_0_var(--shadow-color)]"
        >
          {formatToken(token, isMac)}
        </kbd>
      ))}
    </span>
  );
}
