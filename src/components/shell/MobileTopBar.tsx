"use client";

import { ChevronDown, Coffee, Languages, Mail } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Wordmark } from "@/components/ui/BrandMark";
import { Popover } from "@/components/ui/Popover";
import { StatusPill } from "@/components/ui/StatusPill";
import { siteConfig } from "@/config/site";
import { LOCALES, useLocale } from "@/lib/i18n/locales";

export function MobileTopBar() {
  const [langOpen, setLangOpen] = useState(false);
  const { locale, messages, setLocale } = useLocale();

  return (
    <header className="sticky top-0 z-20 flex h-[56px] w-full items-center justify-between gap-2 border-b border-[var(--edge)] bg-[var(--surface)] px-3 md:hidden">
      <Link href="/" prefetch={false} aria-label={siteConfig.name} className="shrink-0 no-underline">
        <Wordmark size="sm" />
      </Link>

      <div className="flex items-center gap-1.5">
        <StatusPill />

        <Popover
          open={langOpen}
          onOpenChange={setLangOpen}
          align="end"
          trigger={(props) => (
            <button
              {...props}
              type="button"
              aria-label={`Language: ${locale.nativeName}`}
              className="inline-flex h-8 items-center gap-1 rounded-[var(--r-sm)] border border-[var(--edge)] bg-[var(--surface-2)] px-2 font-mono text-[11px] font-black text-[var(--ink)]"
            >
              <Languages className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />
              <span>{locale.label}</span>
              <ChevronDown className="h-3 w-3 opacity-70" strokeWidth={2.5} aria-hidden="true" />
            </button>
          )}
        >
          <div className="max-h-[280px] w-[220px] overflow-y-auto">
            <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-[var(--ink-3)]">
              {messages.language} ({LOCALES.length})
            </p>
            <div className="grid grid-cols-1 gap-0.5">
              {LOCALES.map((item) => {
                const selected = item.code === locale.code;
                return (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => {
                      setLocale(item.code);
                      setLangOpen(false);
                    }}
                    className={`flex items-center justify-between rounded-[var(--r-sm)] px-2 py-1.5 text-left text-[12.5px] font-semibold ${
                      selected
                        ? "bg-[var(--yellow)] text-[var(--on-cat)]"
                        : "text-[var(--ink-2)] hover:bg-[var(--hover)] hover:text-[var(--ink)]"
                    }`}
                  >
                    <span>{item.nativeName}</span>
                    <span className="font-mono text-[10.5px] opacity-75">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </Popover>

        <a
          href={siteConfig.coffeeUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={messages.buyCoffee}
          className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--r-sm)] border border-[var(--edge)] bg-[var(--yellow)] text-[var(--on-cat)] shadow-[var(--sh-sm)]"
        >
          <Coffee className="h-4 w-4" strokeWidth={2.5} aria-hidden="true" />
        </a>

        <Link
          href="/contact/"
          prefetch={false}
          aria-label={messages.contact}
          className="tactile inline-flex h-9 w-9 items-center justify-center rounded-[var(--r-sm)]"
        >
          <Mail className="h-4 w-4" strokeWidth={2.25} aria-hidden="true" />
        </Link>
      </div>
    </header>
  );
}
