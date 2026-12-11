"use client";

import { useEffect, useSyncExternalStore } from "react";
import { siteConfig } from "@backend/config/site";

export type ThemeChoice = "light" | "dark" | "system";
export type ResolvedTheme = "light" | "dark";

export const THEME_STORAGE_KEY = siteConfig.theme.storageKey;
export const THEME_EVENT = siteConfig.theme.eventName;
export const THEME_META_COLORS: Record<ResolvedTheme, string> = {
  light: siteConfig.theme.metaColors.light,
  dark: siteConfig.theme.metaColors.dark,
};

const listeners = new Set<() => void>();
let listenerBound = false;

function ensureListener() {
  if (listenerBound || typeof window === "undefined") return;
  listenerBound = true;

  const notify = () => {
    for (const listener of listeners) listener();
  };

  window.addEventListener(THEME_EVENT, notify);
  window.addEventListener("storage", (event) => {
    if (event.key === THEME_STORAGE_KEY || event.key === null) notify();
  });

  const media = window.matchMedia?.("(prefers-color-scheme: dark)");
  media?.addEventListener?.("change", () => {
    if (getThemeChoice() === "system") {
      applyTheme("system", false);
      notify();
    }
  });
}

export function getThemeChoice(): ThemeChoice {
  if (typeof window === "undefined") return "system";
  try {
    const raw = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (raw === "light" || raw === "dark") return raw;
  } catch {
    // Ignore storage access errors in strict contexts.
  }
  return "system";
}

export function resolveTheme(choice: ThemeChoice): ResolvedTheme {
  if (choice === "light" || choice === "dark") return choice;
  if (typeof window !== "undefined" && window.matchMedia?.("(prefers-color-scheme: dark)").matches) {
    return "dark";
  }
  return "light";
}

export function applyTheme(choice: ThemeChoice, emit = true): ResolvedTheme {
  const resolved = resolveTheme(choice);
  if (typeof document !== "undefined") {
    document.documentElement.dataset.theme = resolved;
    let meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.name = "theme-color";
      document.head.appendChild(meta);
    }
    meta.content = THEME_META_COLORS[resolved];
  }
  if (emit && typeof window !== "undefined") {
    window.dispatchEvent(new Event(THEME_EVENT));
  }
  return resolved;
}

export function setThemeChoice(choice: ThemeChoice): ResolvedTheme {
  if (typeof window !== "undefined") {
    try {
      if (choice === "system") {
        window.localStorage.removeItem(THEME_STORAGE_KEY);
      } else {
        window.localStorage.setItem(THEME_STORAGE_KEY, choice);
      }
    } catch {
      // Ignore storage access errors.
    }
  }
  return applyTheme(choice, true);
}

function subscribe(listener: () => void): () => void {
  ensureListener();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useThemeChoice(): {
  choice: ThemeChoice;
  resolved: ResolvedTheme;
  setChoice: (choice: ThemeChoice) => void;
} {
  const choice = useSyncExternalStore<ThemeChoice>(
    subscribe,
    getThemeChoice,
    () => "system"
  );
  const resolved = resolveTheme(choice);
  useEffect(() => {
    applyTheme(choice, false);
  }, [choice]);
  return {
    choice,
    resolved,
    setChoice: setThemeChoice,
  };
}
