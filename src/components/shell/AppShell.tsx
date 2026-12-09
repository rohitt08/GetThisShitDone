"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, type ReactNode } from "react";
import { StatusPill } from "@/components/ui/StatusPill";
import { Toaster } from "@/components/ui/Toaster";
import { useHotkey } from "@/lib/hooks/useHotkey";
import { uiActions } from "@/lib/hooks/useUi";
import { stripLocale } from "@/lib/i18n/locales";
import { useThemeChoice } from "@/lib/storage/theme";
import { applyTheme, getThemeChoice } from "@/lib/storage/theme";
import { CommandPalette } from "./CommandPalette";
import { MobileBottomNav } from "./MobileBottomNav";
import { MobileTopBar } from "./MobileTopBar";
import { ShortcutsModal } from "./ShortcutsModal";
import { Sidebar } from "./Sidebar";

export interface BreadcrumbHeaderProps {
  backHref?: string;
  backLabel?: string;
  eyebrow: string;
}

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

export function DesktopBreadcrumbBar({
  backHref,
  backLabel = "Home",
  eyebrow,
}: BreadcrumbHeaderProps) {
  return (
    <header className="hidden h-[56px] w-full shrink-0 items-center justify-between gap-4 border-b border-[var(--edge)] bg-[var(--surface)] px-6 md:flex">
      <div className="flex items-center gap-3 text-[13px] font-semibold">
        {backHref ? (
          <>
            <Link
              href={backHref}
              prefetch={false}
              className="inline-flex items-center gap-1.5 text-[var(--ink-2)] no-underline transition-colors hover:text-[var(--ink)]"
            >
              <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" strokeWidth={2.5} aria-hidden="true" />
              <span>{backLabel}</span>
            </Link>
            <span aria-hidden="true" className="h-4 w-px bg-[var(--edge)]" />
          </>
        ) : null}
        <span className="font-mono text-[12px] font-semibold text-[var(--ink-3)]">
          {eyebrow}
        </span>
      </div>
      <StatusPill />
    </header>
  );
}

export interface AppShellProps {
  children: ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  useThemeChoice();
  const pathname = stripLocale(usePathname() ?? "/");
  const isToolRoute = pathname.startsWith("/tools/");

  useHotkey("mod+k", uiActions.togglePalette, { allowInInputs: true });
  useHotkey("shift+?", uiActions.openShortcuts);

  useIsomorphicLayoutEffect(() => {
    applyTheme(getThemeChoice(), false);
  }, []);

  useEffect(() => {
    if (
      typeof window !== "undefined" &&
      "serviceWorker" in navigator &&
      process.env.NODE_ENV === "production"
    ) {
      navigator.serviceWorker.register("/sw.js").catch(() => undefined);
    }
  }, []);

  return (
    <div className="flex min-h-dvh w-full bg-[var(--paper)] text-[var(--ink)]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:start-3 focus:z-[300] focus:rounded-[var(--r-sm)] focus:border focus:border-[var(--edge)] focus:bg-[var(--ink)] focus:px-3 focus:py-2 focus:text-[13px] focus:font-bold focus:text-[var(--paper)]"
      >
        Skip to content
      </a>

      <Sidebar />

      <div className="flex min-w-0 flex-1 flex-col">
        {isToolRoute ? null : <MobileTopBar />}
        <main
          id="main-content"
          className={`min-w-0 flex-1 rtl:[&_:is(h1,h2,h3,p,li)]:[unicode-bidi:plaintext] ${isToolRoute ? "" : "max-md:pb-20"}`}
        >
          {children}
        </main>
      </div>

      {isToolRoute ? null : <MobileBottomNav />}
      <CommandPalette />
      <ShortcutsModal />
      <Toaster />
    </div>
  );
}
