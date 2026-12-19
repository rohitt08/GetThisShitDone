"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, type ReactNode } from "react";
import { Toaster } from "@frontend/components/Toaster";
import { useHotkey } from "@frontend/hooks/useHotkey";
import { uiActions } from "@frontend/hooks/useUi";
import { stripLocale } from "@frontend/i18n/locales";
import { applyTheme, getThemeChoice, useThemeChoice } from "@backend/storage/theme";
import { AppFooter } from "./AppFooter";
import { CommandPalette } from "./CommandPalette";
import { DirectoryList, NavDrawer } from "./NavDrawer";
import { ShortcutsModal } from "./ShortcutsModal";
import { TopNav } from "./TopNav";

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
    <div className="hidden h-10 w-full shrink-0 items-center justify-between gap-4 border-b border-[var(--line-soft)] bg-[var(--paper)] px-4 sm:px-6 lg:px-8 md:flex">
      <div className="flex items-center gap-3 text-[12.5px] font-medium">
        {backHref ? (
          <>
            <Link
              href={backHref}
              prefetch={false}
              className="inline-flex items-center gap-1.5 text-[var(--ink-2)] no-underline transition-colors hover:text-[var(--accent-ink)]"
            >
              <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" strokeWidth={1.75} aria-hidden="true" />
              <span>{backLabel}</span>
            </Link>
            <span aria-hidden="true" className="h-3.5 w-px bg-[var(--edge-strong)]" />
          </>
        ) : null}
        <span className="font-mono text-[11.5px] font-medium text-[var(--ink-3)]">
          {eyebrow}
        </span>
      </div>
    </div>
  );
}

export interface AppShellProps {
  children: ReactNode;
}

/**
 * Isolates App Router's Flight/Segment `{children}` slot behind a function fiber
 * so Concurrent React never replays `<main>` (HostComponent) if `{children}`
 * resolves mid-reconciliation during static hydration.
 */
function MainOutlet({ children }: { children: ReactNode }) {
  return <>{children}</>;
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
    <div className="flex min-h-dvh w-full flex-col bg-[var(--paper)] text-[var(--ink)]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:start-3 focus:z-[300] focus:rounded-[var(--r)] focus:border focus:border-[var(--accent)] focus:bg-[var(--accent)] focus:px-3 focus:py-2 focus:text-[13px] focus:font-semibold focus:text-[var(--accent-fg)]"
      >
        Skip to content
      </a>

      <TopNav />

      <div className="flex min-w-0 flex-1">
        <aside
          aria-label="Sidebar navigation"
          className="sticky top-[var(--header-height)] hidden h-[calc(100dvh-var(--header-height))] w-[272px] shrink-0 flex-col border-r border-[var(--edge)] bg-[var(--surface)] lg:flex"
        >
          <DirectoryList />
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <main
            id="main-content"
            className="min-w-0 flex-1 rtl:[&_:is(h1,h2,h3,p,li)]:[unicode-bidi:plaintext]"
          >
            <MainOutlet>{children}</MainOutlet>
          </main>

          {isToolRoute ? null : <AppFooter />}
        </div>
      </div>

      <NavDrawer />
      <CommandPalette />
      <ShortcutsModal />
      <Toaster />
    </div>
  );
}
