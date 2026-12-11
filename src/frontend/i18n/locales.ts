"use client";

import { useEffect, useSyncExternalStore } from "react";
import { MESSAGES, type UiMessages } from "./messages";

export interface LocaleInfo {
  readonly code: string;
  readonly label: string;
  readonly nativeName: string;
  readonly dir: "ltr" | "rtl";
}

export const LOCALES: readonly LocaleInfo[] = [
  { code: "en", label: "EN", nativeName: "English", dir: "ltr" },
  { code: "es", label: "ES", nativeName: "Español", dir: "ltr" },
  { code: "fr", label: "FR", nativeName: "Français", dir: "ltr" },
  { code: "de", label: "DE", nativeName: "Deutsch", dir: "ltr" },
  { code: "pt", label: "PT", nativeName: "Português", dir: "ltr" },
  { code: "hi", label: "HI", nativeName: "हिन्दी", dir: "ltr" },
  { code: "zh", label: "ZH", nativeName: "中文", dir: "ltr" },
  { code: "ja", label: "JA", nativeName: "日本語", dir: "ltr" },
  { code: "ar", label: "AR", nativeName: "العربية", dir: "rtl" },
] as const;

const LOCALE_STORAGE_KEY = "getthisshitdone-locale";
const LOCALE_CODES = new Set(LOCALES.map((l) => l.code));

export function stripLocale(pathname: string): string {
  const parts = pathname.split("/");
  const maybeLocale = parts[1];
  if (maybeLocale && maybeLocale !== "en" && LOCALE_CODES.has(maybeLocale)) {
    const rest = parts.slice(2).join("/");
    return `/${rest}`.replace(/\/+/g, "/");
  }
  return pathname || "/";
}

let activeLocaleCode = "en";
let localeHydrated = false;
const localeListeners = new Set<() => void>();

function applyDomLocale(code: string): void {
  if (typeof document === "undefined") return;
  const info = LOCALES.find((l) => l.code === code);
  document.documentElement.lang = code;
  document.documentElement.dir = info?.dir ?? "ltr";
}

function hydrateStoredLocale(): void {
  if (localeHydrated || typeof window === "undefined") return;
  localeHydrated = true;
  try {
    const saved = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    if (saved && LOCALE_CODES.has(saved) && saved !== activeLocaleCode) {
      activeLocaleCode = saved;
      applyDomLocale(saved);
      for (const listener of localeListeners) listener();
    }
  } catch {
    // ignore storage restriction
  }
}

export function setActiveLocale(code: string): void {
  if (!LOCALE_CODES.has(code)) return;
  activeLocaleCode = code;
  localeHydrated = true;
  if (typeof window !== "undefined") {
    try {
      if (code === "en") {
        window.localStorage.removeItem(LOCALE_STORAGE_KEY);
      } else {
        window.localStorage.setItem(LOCALE_STORAGE_KEY, code);
      }
    } catch {
      // ignore storage restriction
    }
  }
  applyDomLocale(code);
  for (const listener of localeListeners) listener();
}

export function useLocale(): {
  locale: LocaleInfo;
  messages: UiMessages;
  setLocale: (code: string) => void;
} {
  const code = useSyncExternalStore(
    (listener) => {
      localeListeners.add(listener);
      return () => localeListeners.delete(listener);
    },
    () => activeLocaleCode,
    () => "en"
  );

  useEffect(() => {
    hydrateStoredLocale();
  }, []);

  const locale = LOCALES.find((l) => l.code === code) ?? LOCALES[0]!;
  const messages = MESSAGES[locale.code] ?? MESSAGES.en!;
  return { locale, messages, setLocale: setActiveLocale };
}
