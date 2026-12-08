"use client";

import { useSyncExternalStore } from "react";

interface UiState {
  paletteOpen: boolean;
  shortcutsOpen: boolean;
  browseOpen: boolean;
}

let state: UiState = {
  paletteOpen: false,
  shortcutsOpen: false,
  browseOpen: false,
};

const listeners = new Set<() => void>();

function update(partial: Partial<UiState>): void {
  state = { ...state, ...partial };
  for (const listener of listeners) listener();
}

export const uiActions = {
  openPalette: () => update({ paletteOpen: true, shortcutsOpen: false, browseOpen: false }),
  closePalette: () => update({ paletteOpen: false }),
  togglePalette: () => update({ paletteOpen: !state.paletteOpen, shortcutsOpen: false, browseOpen: false }),
  openShortcuts: () => update({ shortcutsOpen: true, paletteOpen: false, browseOpen: false }),
  closeShortcuts: () => update({ shortcutsOpen: false }),
  openBrowse: () => update({ browseOpen: true, paletteOpen: false, shortcutsOpen: false }),
  closeBrowse: () => update({ browseOpen: false }),
};

export function useUi(): UiState & typeof uiActions {
  const snapshot = useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => state,
    () => state
  );

  return {
    ...snapshot,
    ...uiActions,
  };
}
