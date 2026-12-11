"use client";

import { Laptop, Moon, Sun, Trash2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { DesktopBreadcrumbBar } from "@frontend/layout/AppShell";
import { Select } from "@frontend/components/Input";
import { ConfirmDialog } from "@frontend/components/Popover";
import { Switch } from "@frontend/components/Toggle";
import { toast } from "@frontend/components/Toaster";
import { formatBytes } from "@backend/files/clipboard";
import { LOCALES, useLocale } from "@frontend/i18n/locales";
import { clearAllLocalData } from "@backend/storage/clear";
import { clearFavorites } from "@backend/storage/favorites";
import { getStorageSummary } from "@backend/storage/idb";
import { usePreferences } from "@backend/storage/preferences";
import { clearRecentFiles, clearRecentTools } from "@backend/storage/recents";
import { useThemeChoice, type ThemeChoice } from "@backend/storage/theme";

const THEME_CARDS: readonly {
  id: ThemeChoice;
  label: string;
  icon: typeof Sun;
  leftSwatch: string;
  rightSwatch: string;
}[] = [
  {
    id: "light",
    label: "LIGHT",
    icon: Sun,
    leftSwatch: "#F5F2EB",
    rightSwatch: "#EA580C",
  },
  {
    id: "dark",
    label: "DARK",
    icon: Moon,
    leftSwatch: "#171412",
    rightSwatch: "#EA580C",
  },
  {
    id: "system",
    label: "SYSTEM",
    icon: Laptop,
    leftSwatch: "#F5F2EB",
    rightSwatch: "#171412",
  },
];

type ClearTarget = "files" | "tools" | "favorites" | "all" | null;

export function SettingsClient() {
  const { choice, setChoice } = useThemeChoice();
  const { locale, messages, setLocale } = useLocale();
  const { preferences, setPreferences, toggleSidebarCollapsed } = usePreferences();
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

      <div className="mx-auto w-full max-w-[1280px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <header className="mb-8 border-b border-[var(--edge)] pb-5">
          <h1 className="font-display text-[28px] font-bold leading-tight tracking-[-0.025em] text-[var(--ink)] md:text-[32px]">
            {messages.settings}
          </h1>
          <p className="mt-1.5 max-w-2xl text-[14.5px] text-[var(--ink-2)]">
            Everything here is stored in this browser only. Nothing is synced or sent anywhere.
          </p>
        </header>

        <div className="divide-y divide-[var(--edge)]">
          {/* 1. Theme */}
          <section
            aria-labelledby="settings-theme-heading"
            className="grid items-start gap-4 pb-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:gap-10"
          >
            <div>
              <h2
                id="settings-theme-heading"
                className="font-display text-[16px] font-bold uppercase tracking-[0.02em] text-[var(--ink)]"
              >
                Theme
              </h2>
              <p className="mt-1.5 text-[14px] text-[var(--ink-3)]">
                Light uses warm studio stone. Dark uses matte charcoal. System follows your device preference before paint.
              </p>
            </div>

            <div
              role="radiogroup"
              aria-label="Theme choice"
              className="flex flex-wrap items-center gap-3 md:justify-end"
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
                    className={`studio-card-interactive flex w-[116px] flex-col items-start gap-2 p-2.5 text-left ${
                      selected
                        ? "!border-[var(--accent)] ring-1 ring-[var(--accent)]"
                        : ""
                    }`}
                  >
                    <div
                      aria-hidden="true"
                      className="flex h-10 w-full overflow-hidden rounded-[var(--r-xs)] border border-[var(--edge-strong)]"
                    >
                      <span className="flex-1" style={{ backgroundColor: card.leftSwatch }} />
                      <span className="flex-1" style={{ backgroundColor: card.rightSwatch }} />
                    </div>
                    <span className="inline-flex items-center gap-1.5 font-display text-[12px] font-bold uppercase tracking-[0.02em] text-[var(--ink)]">
                      <Icon className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                      <span>{card.label}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 2. Shell Language */}
          <section
            aria-labelledby="settings-lang-heading"
            className="grid items-center gap-4 py-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:gap-10"
          >
            <div>
              <h2
                id="settings-lang-heading"
                className="font-display text-[16px] font-bold uppercase tracking-[0.02em] text-[var(--ink)]"
              >
                Shell {messages.language}
              </h2>
              <p className="mt-1.5 text-[14px] text-[var(--ink-3)]">
                Translates navigation and core UI chrome locally across 9 languages.
              </p>
            </div>

            <div className="flex md:justify-end">
              <div className="w-full max-w-[240px]">
                <Select
                  id="settings-locale"
                  aria-label="Shell Language"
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

          {/* 3. Recent Files */}
          <section
            aria-labelledby="settings-recent-files-heading"
            className="grid items-center gap-4 py-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:gap-10"
          >
            <div>
              <h2
                id="settings-recent-files-heading"
                className="font-display text-[16px] font-bold uppercase tracking-[0.02em] text-[var(--ink)]"
              >
                Recent files
              </h2>
              <p className="mt-1.5 text-[14px] text-[var(--ink-3)]">
                Remember file names, types, and sizes so they show up in{" "}
                <Link
                  href="/recent/"
                  prefetch={false}
                  className="font-medium text-[var(--accent-ink)] underline underline-offset-4"
                >
                  Recent
                </Link>
                .
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 md:justify-end">
              <Switch
                checked={preferences.rememberFiles}
                onCheckedChange={(val) => void setPreferences({ rememberFiles: val })}
                aria-label="Remember recently opened files"
              />
              <span className="font-mono text-[12px] font-medium text-[var(--ink-3)]">
                {preferences.rememberFiles ? "On" : "Off"} · {summary.recentFilesCount}
              </span>
              <button
                type="button"
                disabled={summary.recentFilesCount === 0}
                onClick={() => setConfirmTarget("files")}
                className="inline-flex h-8 items-center gap-1.5 rounded-[var(--r)] border border-[var(--edge-strong)] bg-[var(--surface)] px-3 text-[12.5px] font-medium text-[var(--ink)] hover:border-[var(--accent)] disabled:opacity-45"
              >
                <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                <span>Clear</span>
              </button>
            </div>
          </section>

          {/* 4. Keep Copies */}
          <section
            aria-labelledby="settings-copies-heading"
            className="grid items-center gap-4 py-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:gap-10"
          >
            <div>
              <h2
                id="settings-copies-heading"
                className="font-display text-[16px] font-bold uppercase tracking-[0.02em] text-[var(--ink)]"
              >
                Keep copies of recent files
              </h2>
              <p className="mt-1.5 text-[14px] text-[var(--ink-3)]">
                Store small files (up to 25 MB) in IndexedDB for one-click reopening. Off by default.
              </p>
            </div>

            <div className="flex items-center gap-3 md:justify-end">
              <Switch
                checked={preferences.keepFileCopies}
                onCheckedChange={(val) => void setPreferences({ keepFileCopies: val })}
                aria-label="Keep local copies of small files"
              />
              <span className="font-mono text-[12px] font-medium text-[var(--ink-3)]">
                {preferences.keepFileCopies ? "On" : "Off"} ({formatBytes(summary.totalFileBytes)})
              </span>
            </div>
          </section>

          {/* 5. Navigation Directory Density */}
          <section
            aria-labelledby="settings-sidebar-heading"
            className="grid items-center gap-4 py-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:gap-10"
          >
            <div>
              <h2
                id="settings-sidebar-heading"
                className="font-display text-[16px] font-bold uppercase tracking-[0.02em] text-[var(--ink)]"
              >
                Navigation density
              </h2>
              <p className="mt-1.5 text-[14px] text-[var(--ink-3)]">
                Switch the category navigation drawer between comfortable and compact row padding.
              </p>
            </div>

            <div className="flex items-center gap-3 md:justify-end">
              <Switch
                checked={!preferences.sidebarCollapsed}
                onCheckedChange={() => void toggleSidebarCollapsed()}
                aria-label="Keep navigation directory comfortable"
              />
              <span className="font-mono text-[12px] font-medium text-[var(--ink-3)]">
                {preferences.sidebarCollapsed ? "Compact" : "Comfortable"}
              </span>
            </div>
          </section>

          {/* 6. Recently Used Tools & Favorites */}
          <section
            aria-labelledby="settings-history-heading"
            className="grid items-center gap-4 py-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:gap-10"
          >
            <div>
              <h2
                id="settings-history-heading"
                className="font-display text-[16px] font-bold uppercase tracking-[0.02em] text-[var(--ink)]"
              >
                History &amp; favorites
              </h2>
              <p className="mt-1.5 text-[14px] text-[var(--ink-3)]">
                Tools opened ({summary.recentToolsCount}) and starred tools ({summary.favoritesCount}) stay locally on this device.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 md:justify-end">
              <button
                type="button"
                disabled={summary.recentToolsCount === 0}
                onClick={() => setConfirmTarget("tools")}
                className="inline-flex h-8 items-center gap-1.5 rounded-[var(--r)] border border-[var(--edge-strong)] bg-[var(--surface)] px-3 text-[12.5px] font-medium text-[var(--ink)] hover:border-[var(--accent)] disabled:opacity-45"
              >
                <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                <span>Clear tool history</span>
              </button>
              <button
                type="button"
                disabled={summary.favoritesCount === 0}
                onClick={() => setConfirmTarget("favorites")}
                className="inline-flex h-8 items-center gap-1.5 rounded-[var(--r)] border border-[var(--edge-strong)] bg-[var(--surface)] px-3 text-[12.5px] font-medium text-[var(--ink)] hover:border-[var(--accent)] disabled:opacity-45"
              >
                <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                <span>Clear favorites</span>
              </button>
            </div>
          </section>

          {/* 7. Local Data Erase */}
          <section
            aria-labelledby="settings-data-heading"
            className="grid items-start gap-4 pt-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:gap-10"
          >
            <div>
              <h2
                id="settings-data-heading"
                className="font-display text-[16px] font-bold uppercase tracking-[0.02em] text-[var(--ink)]"
              >
                Local data
              </h2>
              <p className="mt-1.5 text-[14px] text-[var(--ink-3)]">
                {formatBytes(summary.totalFileBytes)} cached file data
                {summary.usingMemory ? " (MemoryStore fallback active)" : ""}.{" "}
                <Link
                  href="/privacy/"
                  prefetch={false}
                  className="font-medium text-[var(--accent-ink)] underline underline-offset-4"
                >
                  How your data is handled →
                </Link>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 md:justify-end">
              <button
                type="button"
                onClick={() => setConfirmTarget("all")}
                className="inline-flex h-8 items-center gap-1.5 rounded-[var(--r)] border border-[var(--danger)] bg-[var(--danger-soft)] px-3 text-[12.5px] font-semibold text-[var(--danger)] transition-opacity hover:opacity-85"
              >
                <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                <span>Erase all local data</span>
              </button>
            </div>
          </section>
        </div>
      </div>

      <ConfirmDialog
        open={confirmTarget !== null}
        onClose={() => setConfirmTarget(null)}
        onConfirm={() => void executeClear()}
        title={
          confirmTarget === "all"
            ? "Erase all local data?"
            : `Clear ${confirmTarget ?? "data"}?`
        }
        description="This permanently deletes the selected records from your browser's local IndexedDB storage."
        confirmLabel="Erase"
        tone="danger"
      />
    </div>
  );
}
