"use client";

import { useEffect, useSyncExternalStore } from "react";
import { type FavoriteRecord, idbClear, idbDelete, idbGetAll, idbPut } from "./idb";

let cachedFavorites: readonly FavoriteRecord[] = [];
let hydrated = false;
const listeners = new Set<() => void>();

function notify() {
  for (const listener of listeners) listener();
}

export async function loadFavorites(): Promise<readonly FavoriteRecord[]> {
  const items = await idbGetAll<FavoriteRecord>("favorites");
  items.sort((a, b) => b.addedAt - a.addedAt);
  hydrated = true;
  cachedFavorites = items;
  notify();
  return cachedFavorites;
}

export async function toggleFavorite(toolId: string): Promise<boolean> {
  const exists = cachedFavorites.some((f) => f.toolId === toolId);
  if (exists) {
    cachedFavorites = cachedFavorites.filter((f) => f.toolId !== toolId);
    notify();
    await idbDelete("favorites", toolId);
    return false;
  }
  const entry: FavoriteRecord = { toolId, addedAt: Date.now() };
  cachedFavorites = [entry, ...cachedFavorites];
  notify();
  await idbPut("favorites", entry);
  return true;
}

export async function clearFavorites(): Promise<void> {
  cachedFavorites = [];
  notify();
  await idbClear("favorites");
}

export function resetFavoritesMemoryCache(): void {
  cachedFavorites = [];
  hydrated = false;
  notify();
}

export function isFavorite(toolId: string): boolean {
  return cachedFavorites.some((f) => f.toolId === toolId);
}

const EMPTY_FAVORITES: readonly FavoriteRecord[] = [];

export function useFavorites(): {
  favorites: readonly FavoriteRecord[];
  isFavorite: (toolId: string) => boolean;
  toggleFavorite: (toolId: string) => Promise<boolean>;
  clearFavorites: () => Promise<void>;
} {
  const snapshot = useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => cachedFavorites,
    () => EMPTY_FAVORITES
  );

  useEffect(() => {
    if (!hydrated) {
      void loadFavorites();
    }
  }, []);

  return {
    favorites: snapshot,
    isFavorite: (toolId: string) => snapshot.some((f) => f.toolId === toolId),
    toggleFavorite,
    clearFavorites,
  };
}
