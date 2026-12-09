"use client";

import { Coffee, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { siteConfig } from "@/config/site";

const STORAGE_KEY = "unikit-support-popup";
const LATER_COOLDOWN_MS = 14 * 24 * 60 * 60 * 1000;

export function SupportPopup() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (navigator.webdriver === true) return;

    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === "closed") return;
      if (saved?.startsWith("later:")) {
        const until = Number(saved.slice(6));
        if (Number.isFinite(until) && Date.now() < until) return;
      }
    } catch {
      return;
    }

    const forceShow = new URLSearchParams(window.location.search).get("support") === "1";
    const delayMs = forceShow ? 100 : 90000;

    const timer = window.setTimeout(() => setVisible(true), delayMs);
    return () => window.clearTimeout(timer);
  }, []);

  if (!visible) return null;

  const dismiss = (mode: "later" | "closed") => {
    try {
      const val =
        mode === "closed" ? "closed" : `later:${Date.now() + LATER_COOLDOWN_MS}`;
      window.localStorage.setItem(STORAGE_KEY, val);
    } catch {
      // ignore storage errors
    }
    setVisible(false);
  };

  return (
    <aside
      aria-label="Support UniKit"
      className="card anim-pop fixed right-5 bottom-12 z-[150] w-[min(90vw,320px)] p-4 shadow-[4px_4px_0_var(--yellow)] max-md:hidden"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-[var(--r-sm)] border border-[var(--edge)] bg-[var(--yellow)] text-[var(--on-cat)]">
            <Coffee className="h-4 w-4" strokeWidth={2.5} aria-hidden="true" />
          </span>
          <p className="text-[14px] font-bold text-[var(--ink)]">
            Keep {siteConfig.name} free
          </p>
        </div>
        <button
          type="button"
          aria-label="Close support message"
          onClick={() => dismiss("closed")}
          className="inline-flex h-7 w-7 items-center justify-center rounded-[var(--r-sm)] text-[var(--ink-3)] hover:bg-[var(--hover)] hover:text-[var(--ink)]"
        >
          <X className="h-4 w-4" strokeWidth={2.5} aria-hidden="true" />
        </button>
      </div>
      <p className="mt-2 text-[12.5px] leading-relaxed text-[var(--ink-2)]">
        No accounts, no ads, and zero uploads. If this toolbox saves you time, consider buying a coffee.
      </p>
      <div className="mt-3 flex items-center gap-2">
        <a
          href={siteConfig.coffeeUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="press inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-[var(--r-sm)] border border-[var(--edge)] bg-[var(--yellow)] px-3 text-[12.5px] font-bold text-[var(--on-cat)] no-underline shadow-[var(--sh-sm)]"
        >
          <Coffee className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />
          <span>Buy me a coffee</span>
        </a>
        <Button size="sm" variant="ghost" onClick={() => dismiss("later")}>
          Later
        </Button>
      </div>
    </aside>
  );
}
