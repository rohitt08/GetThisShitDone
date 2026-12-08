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

const DEFAULT_PREFS: UserPreferences = {
  sidebarCollapsed: false,
  rememberFiles: true,
  keepFileCopies: false,
  exportFormats: {},
};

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
    notify();
  }
  return cachedPrefs;
}

export async function setPreferences(
  patch: Partial<UserPreferences>
): Promise<UserPreferences> {
  cachedPrefs = {
    ...cachedPrefs,
    ...patch,
  };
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
