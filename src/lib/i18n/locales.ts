"use client";

import { useSyncExternalStore } from "react";

export interface LocaleInfo {
  readonly code: string;
  readonly label: string;
  readonly nativeName: string;
  readonly dir: "ltr" | "rtl";
}

export const LOCALES: readonly LocaleInfo[] = [
  { code: "en", label: "EN", nativeName: "English", dir: "ltr" },
  { code: "zh", label: "ZH", nativeName: "中文", dir: "ltr" },
  { code: "ja", label: "JA", nativeName: "日本語", dir: "ltr" },
  { code: "es", label: "ES", nativeName: "Español", dir: "ltr" },
  { code: "fr", label: "FR", nativeName: "Français", dir: "ltr" },
  { code: "de", label: "DE", nativeName: "Deutsch", dir: "ltr" },
  { code: "hi", label: "HI", nativeName: "हिन्दी", dir: "ltr" },
  { code: "pt", label: "PT", nativeName: "Português", dir: "ltr" },
  { code: "ru", label: "RU", nativeName: "Русский", dir: "ltr" },
  { code: "te", label: "TE", nativeName: "తెలుగు", dir: "ltr" },
  { code: "ta", label: "TA", nativeName: "தமிழ்", dir: "ltr" },
  { code: "pl", label: "PL", nativeName: "Polski", dir: "ltr" },
  { code: "nl", label: "NL", nativeName: "Nederlands", dir: "ltr" },
  { code: "kn", label: "KN", nativeName: "ಕನ್ನಡ", dir: "ltr" },
  { code: "vi", label: "VI", nativeName: "Tiếng Việt", dir: "ltr" },
  { code: "id", label: "ID", nativeName: "Bahasa Indonesia", dir: "ltr" },
  { code: "ur", label: "UR", nativeName: "اردو", dir: "rtl" },
  { code: "bho", label: "BHO", nativeName: "भोजपुरी", dir: "ltr" },
  { code: "mai", label: "MAI", nativeName: "मैथिली", dir: "ltr" },
  { code: "ko", label: "KO", nativeName: "한국어", dir: "ltr" },
  { code: "bn", label: "BN", nativeName: "বাংলা", dir: "ltr" },
  { code: "tr", label: "TR", nativeName: "Türkçe", dir: "ltr" },
  { code: "el", label: "EL", nativeName: "Ελληνικά", dir: "ltr" },
  { code: "ar", label: "AR", nativeName: "العربية", dir: "rtl" },
] as const;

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
const localeListeners = new Set<() => void>();

export function setActiveLocale(code: string): void {
  if (!LOCALE_CODES.has(code)) return;
  activeLocaleCode = code;
  if (typeof document !== "undefined") {
    const info = LOCALES.find((l) => l.code === code);
    document.documentElement.lang = code;
    document.documentElement.dir = info?.dir ?? "ltr";
  }
  for (const listener of localeListeners) listener();
}

export function useLocale(): {
  locale: LocaleInfo;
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
  const locale = LOCALES.find((l) => l.code === code) ?? LOCALES[0]!;
  return { locale, setLocale: setActiveLocale };
}
