"use client";

import { useEffect, useSyncExternalStore } from "react";
import { idbGet, idbPut } from "./idb";

export interface UserPreferences {
  sidebarCollapsed: boolean;
  rememberFiles: boolean;
  keepFileCopies: boolean;
  exportFormats: Record<string, string>;
}

const PREFS_KEY = "preferences";
const SIDEBAR_LS_KEY = "getthisshitdone-sidebar-collapsed";

const DEFAULT_PREFS: UserPreferences = {
  sidebarCollapsed: false,
  rememberFiles: true,
  keepFileCopies: false,
  exportFormats: {},
};

function readInitialSidebarCollapsed(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(SIDEBAR_LS_KEY) === "1";
  } catch {
    return false;
  }
}

function writeSidebarCollapsed(collapsed: boolean): void {
  if (typeof window === "undefined") return;
  try {
    if (collapsed) {
      window.localStorage.setItem(SIDEBAR_LS_KEY, "1");
    } else {
      window.localStorage.removeItem(SIDEBAR_LS_KEY);
    }
  } catch {
    // ignore storage restriction
  }
}

let cachedPrefs: UserPreferences = DEFAULT_PREFS;
let hydrated = false;
const listeners = new Set<() => void>();

function notify() {
  for (const listener of listeners) listener();
}

export async function loadPreferences(): Promise<UserPreferences> {
  const stored = await idbGet<Partial<UserPreferences>>("kv", PREFS_KEY);
  hydrated = true;
  if (stored) {
    cachedPrefs = {
      ...DEFAULT_PREFS,
      ...stored,
      exportFormats: stored.exportFormats ?? {},
    };
    writeSidebarCollapsed(cachedPrefs.sidebarCollapsed);
  } else {
    const lsCollapsed = readInitialSidebarCollapsed();
    if (lsCollapsed !== cachedPrefs.sidebarCollapsed) {
      cachedPrefs = { ...cachedPrefs, sidebarCollapsed: lsCollapsed };
    }
  }
  notify();
  return cachedPrefs;
}

export async function setPreferences(
  patch: Partial<UserPreferences>
): Promise<UserPreferences> {
  cachedPrefs = {
    ...cachedPrefs,
    ...patch,
  };
  if (patch.sidebarCollapsed !== undefined) {
    writeSidebarCollapsed(cachedPrefs.sidebarCollapsed);
  }
  notify();
  await idbPut("kv", cachedPrefs, PREFS_KEY);
  return cachedPrefs;
}

export async function toggleSidebarCollapsed(): Promise<boolean> {
  const next = !cachedPrefs.sidebarCollapsed;
  await setPreferences({ sidebarCollapsed: next });
  return next;
}

export function resetPreferencesMemoryCache(): void {
  cachedPrefs = DEFAULT_PREFS;
  hydrated = false;
  writeSidebarCollapsed(false);
  notify();
}

export function usePreferences(): {
  preferences: UserPreferences;
  hydrated: boolean;
  setPreferences: typeof setPreferences;
  toggleSidebarCollapsed: typeof toggleSidebarCollapsed;
} {
  const snapshot = useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => cachedPrefs,
    () => DEFAULT_PREFS
  );

  useEffect(() => {
    if (!hydrated) {
      const lsCollapsed = readInitialSidebarCollapsed();
      if (lsCollapsed && !cachedPrefs.sidebarCollapsed) {
        cachedPrefs = { ...cachedPrefs, sidebarCollapsed: lsCollapsed };
        notify();
      }
      void loadPreferences();
    }
  }, []);

  return {
    preferences: snapshot,
    hydrated,
    setPreferences,
    toggleSidebarCollapsed,
  };
}
