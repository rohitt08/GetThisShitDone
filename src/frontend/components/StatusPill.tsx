"use client";

import { ArrowUpRight, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useLocale } from "@frontend/i18n/locales";
import { Popover } from "./Popover";

export interface StatusPillProps {
  className?: string;
}

export function StatusPill({ className = "" }: StatusPillProps) {
  const [open, setOpen] = useState(false);
  const { messages } = useLocale();

  return (
    <Popover
      open={open}
      onOpenChange={setOpen}
      align="end"
      trigger={(props) => (
        <button
          {...props}
          type="button"
          className={`inline-flex h-8 items-center gap-1.5 rounded-[var(--r)] border border-[var(--edge-strong)] bg-[var(--paper)] px-2.5 text-[12px] font-medium text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:bg-[var(--surface-2)] ${className}`.trim()}
        >
          <span
            aria-hidden="true"
            className="inline-block h-2 w-2 rounded-full bg-[var(--success)]"
          />
          <span>{messages.localBadge}</span>
        </button>
      )}
    >
      <div className="w-[244px]">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-[var(--r)] border border-[var(--edge-strong)] bg-[var(--paper)] text-[var(--success)]">
            <ShieldCheck className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          </span>
          <p className="font-display text-[13.5px] font-semibold text-[var(--ink)]">
            Processing locally
          </p>
        </div>
        <p className="mt-2 text-[12.5px] leading-relaxed text-[var(--ink-2)]">
          {messages.localSummary}
        </p>
        <Link
          href="/privacy/"
          prefetch={false}
          onClick={() => setOpen(false)}
          className="mt-3 inline-flex items-center gap-1 text-[12px] font-medium text-[var(--accent-ink)] hover:underline"
        >
          <span>{messages.privacyArch}</span>
          <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
        </Link>
      </div>
    </Popover>
  );
}
