"use client";

import { useEffect, useSyncExternalStore } from "react";
import {
  type RecentFileRecord,
  type RecentToolRecord,
  idbClear,
  idbDelete,
  idbGetAll,
  idbPut,
} from "./idb";
import type { FileKind } from "@backend/catalog/types";
import { loadPreferences } from "./preferences";

export const MAX_RECENT_TOOLS = 12;
export const MAX_RECENT_FILES = 24;
export const MAX_FILE_COPY_BYTES = 25 * 1024 * 1024;

let cachedRecentTools: readonly RecentToolRecord[] = [];
let cachedRecentFiles: readonly RecentFileRecord[] = [];
let hydratedTools = false;
let hydratedFiles = false;
let loadToolsInflight: Promise<readonly RecentToolRecord[]> | null = null;
let loadFilesInflight: Promise<readonly RecentFileRecord[]> | null = null;
const toolListeners = new Set<() => void>();
const fileListeners = new Set<() => void>();

function notifyTools() {
  for (const l of toolListeners) l();
}

function notifyFiles() {
  for (const l of fileListeners) l();
}

export async function loadRecentTools(): Promise<readonly RecentToolRecord[]> {
  if (loadToolsInflight) return loadToolsInflight;
  loadToolsInflight = (async () => {
    const items = await idbGetAll<RecentToolRecord>("recents");
    items.sort((a, b) => b.usedAt - a.usedAt);
    hydratedTools = true;
    if (items.length === 0 && cachedRecentTools.length === 0) {
      return cachedRecentTools;
    }
    cachedRecentTools = items.slice(0, MAX_RECENT_TOOLS);
    notifyTools();
    return cachedRecentTools;
  })().finally(() => {
    loadToolsInflight = null;
  });
  return loadToolsInflight;
}

export async function recordToolUse(toolId: string): Promise<void> {
  if (!hydratedTools) {
    await loadRecentTools();
  }
  const existing = cachedRecentTools.find((r) => r.toolId === toolId);
  const updated: RecentToolRecord = {
    toolId,
    usedAt: Date.now(),
    count: (existing?.count ?? 0) + 1,
  };
  const next = [updated, ...cachedRecentTools.filter((r) => r.toolId !== toolId)];
  const overflow = next.slice(MAX_RECENT_TOOLS);
  cachedRecentTools = next.slice(0, MAX_RECENT_TOOLS);
  notifyTools();
  await idbPut("recents", updated);
  await Promise.all(overflow.map((r) => idbDelete("recents", r.toolId)));
}

export async function clearRecentTools(): Promise<void> {
  cachedRecentTools = [];
  hydratedTools = true;
  notifyTools();
  await idbClear("recents");
}

export async function loadRecentFiles(): Promise<readonly RecentFileRecord[]> {
  if (loadFilesInflight) return loadFilesInflight;
  loadFilesInflight = (async () => {
    const items = await idbGetAll<RecentFileRecord>("files");
    items.sort((a, b) => b.openedAt - a.openedAt);
    hydratedFiles = true;
    if (items.length === 0 && cachedRecentFiles.length === 0) {
      return cachedRecentFiles;
    }
    cachedRecentFiles = items.slice(0, MAX_RECENT_FILES);
    notifyFiles();
    return cachedRecentFiles;
  })().finally(() => {
    loadFilesInflight = null;
  });
  return loadFilesInflight;
}

export async function recordFileOpen(
  file: File,
  detected: { kind: FileKind; format: string },
  toolId: string,
  thumb?: string
): Promise<RecentFileRecord | null> {
  const prefs = await loadPreferences();
  if (!prefs.rememberFiles) return null;
  if (!hydratedFiles) {
    await loadRecentFiles();
  }

  const id = `${file.name}:${file.size}:${file.lastModified}:${toolId}`;
  const includeBlob = prefs.keepFileCopies && file.size <= MAX_FILE_COPY_BYTES;

  const entry: RecentFileRecord = {
    id,
    name: file.name,
    size: file.size,
    type: file.type,
    kind: detected.kind,
    format: detected.format,
    toolId,
    openedAt: Date.now(),
    ...(thumb ? { thumb } : {}),
    ...(includeBlob ? { blob: file } : {}),
  };

  const next = [entry, ...cachedRecentFiles.filter((f) => f.id !== id)];
  const overflow = next.slice(MAX_RECENT_FILES);
  cachedRecentFiles = next.slice(0, MAX_RECENT_FILES);
  notifyFiles();

  await idbPut("files", entry);
  await Promise.all(overflow.map((f) => idbDelete("files", f.id)));
  return entry;
}

export async function clearRecentFiles(): Promise<void> {
  cachedRecentFiles = [];
  hydratedFiles = true;
  notifyFiles();
  await idbClear("files");
}

export function resetRecentsMemoryCache(): void {
  cachedRecentTools = [];
  cachedRecentFiles = [];
  hydratedTools = false;
  hydratedFiles = false;
  loadToolsInflight = null;
  loadFilesInflight = null;
  notifyTools();
  notifyFiles();
}

const EMPTY_TOOLS: readonly RecentToolRecord[] = [];
const EMPTY_FILES: readonly RecentFileRecord[] = [];

export function useRecentTools(): readonly RecentToolRecord[] {
  const snapshot = useSyncExternalStore(
    (listener) => {
      toolListeners.add(listener);
      return () => toolListeners.delete(listener);
    },
    () => cachedRecentTools,
    () => EMPTY_TOOLS
  );

  useEffect(() => {
    if (!hydratedTools) {
      void loadRecentTools();
    }
  }, []);

  return snapshot;
}

export function useRecentFiles(): readonly RecentFileRecord[] {
  const snapshot = useSyncExternalStore(
    (listener) => {
      fileListeners.add(listener);
      return () => fileListeners.delete(listener);
    },
    () => cachedRecentFiles,
    () => EMPTY_FILES
  );

  useEffect(() => {
    if (!hydratedFiles) {
      void loadRecentFiles();
    }
  }, []);

  return snapshot;
}
