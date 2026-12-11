import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { clearFavorites, loadFavorites, resetFavoritesMemoryCache, toggleFavorite } from "@backend/storage/favorites";
import { clearHandoff, peekHandoff, setHandoff } from "@backend/storage/handoff";
import {
  getStorageSummary,
  idbGet,
  idbPut,
  isUsingMemoryStore,
  resetIdbForTests,
} from "@backend/storage/idb";
import {
  resetPreferencesMemoryCache,
  setPreferences,
} from "@backend/storage/preferences";
import {
  MAX_FILE_COPY_BYTES,
  MAX_RECENT_FILES,
  MAX_RECENT_TOOLS,
  loadRecentFiles,
  loadRecentTools,
  recordFileOpen,
  recordToolUse,
  resetRecentsMemoryCache,
} from "@backend/storage/recents";

describe("Phase 2 IDB persistence, eviction, and MemoryStore fallback", () => {
  beforeEach(async () => {
    resetIdbForTests();
    resetPreferencesMemoryCache();
    resetFavoritesMemoryCache();
    resetRecentsMemoryCache();
    clearHandoff();
    await clearFavorites();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("persists favorites and toggles cleanly", async () => {
    expect(await toggleFavorite("regex-tester")).toBe(true);
    expect(await toggleFavorite("jwt-decoder")).toBe(true);
    expect(await toggleFavorite("regex-tester")).toBe(false);

    resetFavoritesMemoryCache();
    const loaded = await loadFavorites();
    expect(loaded.map((f) => f.toolId)).toEqual(["jwt-decoder"]);
  });

  it("caps recent tools at 12 items with LRU eviction", async () => {
    let now = 1000;
    vi.spyOn(Date, "now").mockImplementation(() => (now += 10));

    for (let i = 1; i <= 15; i += 1) {
      await recordToolUse(`tool-${i}`);
    }

    resetRecentsMemoryCache();
    const recents = await loadRecentTools();
    expect(recents).toHaveLength(MAX_RECENT_TOOLS);
    expect(recents[0]?.toolId).toBe("tool-15");
    expect(recents.some((r) => r.toolId === "tool-1")).toBe(false);
    expect(recents.some((r) => r.toolId === "tool-3")).toBe(false);
    expect(recents.some((r) => r.toolId === "tool-4")).toBe(true);
  });

  it("caps recent files at 24 and enforces 25 MB keepFileCopies guard", async () => {
    let now = 5000;
    vi.spyOn(Date, "now").mockImplementation(() => (now += 10));

    await setPreferences({ rememberFiles: true, keepFileCopies: true });

    const smallFile = new File(['{"ok":true}'], "small.json", {
      type: "application/json",
    });
    const storedSmall = await recordFileOpen(
      smallFile,
      { kind: "json", format: "json" },
      "json-studio"
    );
    expect(storedSmall?.blob).toBeDefined();

    // Oversized file (> 25 MB) must never store blob copy
    const fakeLargeFile = {
      name: "huge.bin",
      size: MAX_FILE_COPY_BYTES + 1,
      type: "application/octet-stream",
      lastModified: 1,
    } as File;
    const storedLarge = await recordFileOpen(
      fakeLargeFile,
      { kind: "text", format: "bin" },
      "hex-viewer"
    );
    expect(storedLarge?.blob).toBeUndefined();

    // Fill past 24 files to test LRU pruning
    for (let i = 0; i < 25; i += 1) {
      const f = new File([`row-${i}`], `file-${i}.txt`, { type: "text/plain" });
      await recordFileOpen(f, { kind: "text", format: "txt" }, "diff-checker");
    }

    resetRecentsMemoryCache();
    const files = await loadRecentFiles();
    expect(files).toHaveLength(MAX_RECENT_FILES);

    const summary = await getStorageSummary();
    expect(summary.recentFilesCount).toBe(MAX_RECENT_FILES);
  });

  it("falls back transparently to MemoryStore when indexedDB throws", async () => {
    resetIdbForTests();
    vi.spyOn(indexedDB, "open").mockImplementation(() => {
      throw new Error("SecurityError: IDB disabled");
    });

    await idbPut("kv", { theme: "dark" }, "test-key");
    expect(isUsingMemoryStore()).toBe(true);
    const value = await idbGet<{ theme: string }>("kv", "test-key");
    expect(value).toEqual({ theme: "dark" });
  });

  it("preserves tool usage count even when recordToolUse runs before loadRecentTools", async () => {
    await recordToolUse("json-studio");
    resetRecentsMemoryCache();
    await recordToolUse("json-studio");

    resetRecentsMemoryCache();
    const recents = await loadRecentTools();
    expect(recents[0]).toMatchObject({ toolId: "json-studio", count: 2 });
  });

  it("transfers tool handoffs cleanly via setHandoff / peekHandoff / clearHandoff", () => {
    const sampleFile = new File(["{}"], "sample.json", { type: "application/json" });
    setHandoff("json-studio", { files: [sampleFile], source: "home" });

    expect(peekHandoff("json-studio")?.files?.[0]?.name).toBe("sample.json");
    clearHandoff("json-studio");
    expect(peekHandoff("json-studio")).toBeUndefined();
  });
});
