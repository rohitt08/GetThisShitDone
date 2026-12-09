"use client";

import { Check, Languages, Monitor, Moon, Sun, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { DesktopBreadcrumbBar } from "@/components/shell/AppShell";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Input";
import { ConfirmDialog } from "@/components/ui/Popover";
import { Switch } from "@/components/ui/Toggle";
import { toast } from "@/components/ui/Toaster";
import { formatBytes } from "@/lib/file/clipboard";
import { LOCALES, useLocale } from "@/lib/i18n/locales";
import { clearAllLocalData } from "@/lib/storage/clear";
import { clearFavorites } from "@/lib/storage/favorites";
import { getStorageSummary } from "@/lib/storage/idb";
import { usePreferences } from "@/lib/storage/preferences";
import { clearRecentFiles, clearRecentTools } from "@/lib/storage/recents";
import { useThemeChoice, type ThemeChoice } from "@/lib/storage/theme";

const THEME_CARDS: readonly {
  id: ThemeChoice;
  label: string;
  caption: string;
  icon: typeof Sun;
  previewBg: string;
  previewSurface: string;
  previewInk: string;
}[] = [
  {
    id: "light",
    label: "LIGHT",
    caption: "Warm archival paper & ink",
    icon: Sun,
    previewBg: "#f7f5f0",
    previewSurface: "#fdfcf9",
    previewInk: "#2a2723",
  },
  {
    id: "dark",
    label: "DARK",
    caption: "Warm obsidian surface",
    icon: Moon,
    previewBg: "#161513",
    previewSurface: "#1e1d1b",
    previewInk: "#e6e2da",
  },
  {
    id: "system",
    label: "SYSTEM",
    caption: "Follow OS appearance",
    icon: Monitor,
    previewBg: "linear-gradient(135deg, #f7f5f0 50%, #161513 50%)",
    previewSurface: "#fdfcf9",
    previewInk: "#2a2723",
  },
];

type ClearTarget = "files" | "tools" | "favorites" | "all" | null;

export function SettingsClient() {
  const { choice, setChoice } = useThemeChoice();
  const { locale, messages, setLocale } = useLocale();
  const { preferences, setPreferences } = usePreferences();
  const [confirmTarget, setConfirmTarget] = useState<ClearTarget>(null);
  const [summary, setSummary] = useState({
    favoritesCount: 0,
    recentToolsCount: 0,
    recentFilesCount: 0,
    totalFileBytes: 0,
    usingMemory: false,
  });

  const refreshSummary = async () => {
    const next = await getStorageSummary();
    setSummary(next);
  };

  useEffect(() => {
    void refreshSummary();
  }, []);

  const executeClear = async () => {
    if (confirmTarget === "files") {
      await clearRecentFiles();
      toast("Cleared recent files");
    } else if (confirmTarget === "tools") {
      await clearRecentTools();
      toast("Cleared recent tools");
    } else if (confirmTarget === "favorites") {
      await clearFavorites();
      toast("Cleared favorites");
    } else if (confirmTarget === "all") {
      await clearAllLocalData();
      toast("Cleared all local data");
    }
    await refreshSummary();
  };

  return (
    <div className="flex flex-col">
      <DesktopBreadcrumbBar backHref="/" backLabel="Home" eyebrow={messages.settings} />

      <div className="mx-auto w-full max-w-4xl space-y-8 px-4 py-6 md:px-10 md:py-10">
        <div>
          <h1 className="text-[32px] font-extrabold tracking-[-0.03em] text-[var(--ink)]">
            {messages.settings}
          </h1>
          <p className="mt-1 text-[14px] text-[var(--ink-3)]">
            Theme, shell language, and local IndexedDB storage controls. Everything stays on your device.
          </p>
        </div>

        {/* Theme Switcher */}
        <section className="card space-y-4 p-5 md:p-6" aria-labelledby="settings-theme-heading">
          <div>
            <h2
              id="settings-theme-heading"
              className="text-[18px] font-bold tracking-[-0.02em] text-[var(--ink)]"
            >
              Appearance
            </h2>
            <p className="text-[13px] text-[var(--ink-3)]">
              Saved locally in browser storage so theme applies before paint with zero flash.
            </p>
          </div>

          <div
            role="radiogroup"
            aria-label="Theme choice"
            className="grid grid-cols-1 gap-3 sm:grid-cols-3"
          >
            {THEME_CARDS.map((card) => {
              const Icon = card.icon;
              const selected = choice === card.id;
              return (
                <button
                  key={card.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setChoice(card.id)}
                  className={`card-flat press flex flex-col gap-3 p-3.5 text-left ${
                    selected
                      ? "border-[var(--ink)] shadow-[3px_3px_0_var(--cat)]"
                      : "hover:border-[var(--edge-strong)]"
                  }`}
                >
                  <div
                    aria-hidden="true"
                    className="flex h-16 w-full items-end justify-between rounded-[var(--r-sm)] border border-[var(--edge)] p-2"
                    style={{ background: card.previewBg }}
                  >
                    <span
                      className="h-6 w-14 rounded-[4px] border border-[var(--edge)]"
                      style={{ backgroundColor: card.previewSurface }}
                    />
                    {selected ? (
                      <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[var(--ink)] text-[var(--paper)]">
                        <Check className="h-3 w-3" strokeWidth={3} />
                      </span>
                    ) : null}
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="font-mono text-[12px] font-extrabold text-[var(--ink)]">
                        {card.label}
                      </p>
                      <p className="text-[12px] text-[var(--ink-3)]">{card.caption}</p>
                    </div>
                    <Icon className="h-4 w-4 text-[var(--ink-3)]" strokeWidth={2.25} aria-hidden="true" />
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--line-soft)] pt-4">
            <div className="flex items-center gap-2.5">
              <Languages className="h-4 w-4 text-[var(--ink-3)]" strokeWidth={2.25} aria-hidden="true" />
              <div>
                <label htmlFor="settings-locale" className="block text-[13.5px] font-semibold text-[var(--ink)]">
                  Shell {messages.language}
                </label>
                <p className="text-[12px] text-[var(--ink-3)]">
                  Translates navigation and core UI chrome locally (persists across sessions).
                </p>
              </div>
            </div>
            <div className="w-48">
              <Select
                id="settings-locale"
                value={locale.code}
                onChange={(e) => setLocale(e.target.value)}
              >
                {LOCALES.map((loc) => (
                  <option key={loc.code} value={loc.code}>
                    {loc.nativeName} ({loc.label})
                  </option>
                ))}
              </Select>
            </div>
          </div>
        </section>

        {/* Privacy & Local Data */}
        <section className="card space-y-5 p-5 md:p-6" aria-labelledby="settings-privacy-heading">
          <div>
            <h2
              id="settings-privacy-heading"
              className="text-[18px] font-bold tracking-[-0.02em] text-[var(--ink)]"
            >
              Local history &amp; files
            </h2>
            <p className="text-[13px] text-[var(--ink-3)]">
              Stored strictly inside your browser&apos;s IndexedDB
              {summary.usingMemory ? " (MemoryStore fallback active)" : ""}.
            </p>
          </div>

          <div className="space-y-4 border-t border-[var(--line-soft)] pt-4">
            <Switch
              checked={preferences.rememberFiles}
              onCheckedChange={(val) => void setPreferences({ rememberFiles: val })}
              label="Remember recently opened files"
              description="Stores file name, detected type and size for up to 24 files."
            />

            <Switch
              checked={preferences.keepFileCopies}
              onCheckedChange={(val) => void setPreferences({ keepFileCopies: val })}
              label="Keep local copies of small files (≤ 25 MB)"
              description="Disabled by default. Allows one-click file reopening from Recent."
            />
          </div>

          <div className="grid grid-cols-2 gap-3 border-t border-[var(--line-soft)] pt-4 sm:grid-cols-4">
            <div className="card-flat p-3">
              <p className="label">Favorites</p>
              <p className="mt-1 font-mono text-[16px] font-bold text-[var(--ink)]">
                {summary.favoritesCount}
              </p>
            </div>
            <div className="card-flat p-3">
              <p className="label">Recent tools</p>
              <p className="mt-1 font-mono text-[16px] font-bold text-[var(--ink)]">
                {summary.recentToolsCount}
              </p>
            </div>
            <div className="card-flat p-3">
              <p className="label">Recent files</p>
              <p className="mt-1 font-mono text-[16px] font-bold text-[var(--ink)]">
                {summary.recentFilesCount}
              </p>
            </div>
            <div className="card-flat p-3">
              <p className="label">File copies</p>
              <p className="mt-1 font-mono text-[16px] font-bold text-[var(--ink)]">
                {formatBytes(summary.totalFileBytes)}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 border-t border-[var(--line-soft)] pt-4">
            <Button size="sm" variant="secondary" onClick={() => setConfirmTarget("files")}>
              Clear recent files
            </Button>
            <Button size="sm" variant="secondary" onClick={() => setConfirmTarget("tools")}>
              Clear recent tools
            </Button>
            <Button size="sm" variant="secondary" onClick={() => setConfirmTarget("favorites")}>
              Clear favorites
            </Button>
            <Button
              size="sm"
              variant="danger"
              leftIcon={<Trash2 className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />}
              onClick={() => setConfirmTarget("all")}
            >
              Clear all local data
            </Button>
          </div>
        </section>
      </div>

      <ConfirmDialog
        open={confirmTarget !== null}
        onClose={() => setConfirmTarget(null)}
        onConfirm={() => void executeClear()}
        title={
          confirmTarget === "all"
            ? "Clear all local data?"
            : `Clear ${confirmTarget ?? "data"}?`
        }
        description="This action permanently deletes the selected records from your browser's local IndexedDB storage."
        confirmLabel="Clear"
        tone="danger"
      />
    </div>
  );
}
