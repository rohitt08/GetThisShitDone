"use client";

import { useEffect, useRef } from "react";

export interface HotkeyOptions {
  allowInInputs?: boolean;
  enabled?: boolean;
}

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  const tag = target.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
}

function matchesCombo(event: KeyboardEvent, combo: string): boolean {
  const parts = combo.toLowerCase().split("+").map((p) => p.trim());
  const key = parts[parts.length - 1];
  const needsMod = parts.includes("mod");
  const needsShift = parts.includes("shift");
  const needsAlt = parts.includes("alt");

  const hasMod = event.metaKey || event.ctrlKey;
  if (needsMod !== hasMod) return false;
  if (needsAlt !== event.altKey) return false;

  if (key === "?") {
    return event.key === "?" && (!needsMod && !event.altKey);
  }
  if (needsShift !== event.shiftKey) return false;

  const eventKey = event.key.toLowerCase();
  if (key === "esc" || key === "escape") return eventKey === "escape";
  return eventKey === key;
}

export function useHotkey(
  combo: string,
  handler: (event: KeyboardEvent) => void,
  options: HotkeyOptions = {}
): void {
  const { allowInInputs = false, enabled = true } = options;
  const handlerRef = useRef(handler);
  handlerRef.current = handler;

  useEffect(() => {
    if (!enabled) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (!allowInInputs && isEditableTarget(event.target)) {
        return;
      }
      if (matchesCombo(event, combo)) {
        event.preventDefault();
        handlerRef.current(event);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [combo, allowInInputs, enabled]);
}
