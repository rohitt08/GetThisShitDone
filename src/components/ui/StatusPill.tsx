"use client";

import { ArrowUpRight, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useLocale } from "@/lib/i18n/locales";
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
          className={`inline-flex h-8 items-center gap-1.5 rounded-full border border-[var(--edge)] bg-[var(--surface)] px-2.5 text-[12px] font-semibold text-[var(--ink)] shadow-[var(--sh-sm)] transition-colors hover:border-[var(--edge-strong)] hover:bg-[var(--surface-2)] ${className}`.trim()}
        >
          <span
            aria-hidden="true"
            className="inline-block h-2.5 w-2.5 rounded-full border-[1.5px] border-[var(--ink)] bg-[var(--mint)]"
          />
          <span>{messages.localBadge}</span>
        </button>
      )}
    >
      <div className="w-[244px]">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-[var(--r-sm)] border border-[var(--edge)] bg-[var(--mint)] text-[var(--on-cat)]">
            <ShieldCheck className="h-4 w-4" strokeWidth={2.5} aria-hidden="true" />
          </span>
          <p className="text-[13.5px] font-bold text-[var(--ink)]">Processing locally</p>
        </div>
        <p className="mt-2 text-[12.5px] leading-relaxed text-[var(--ink-2)]">
          {messages.localSummary}
        </p>
        <Link
          href="/privacy/"
          prefetch={false}
          onClick={() => setOpen(false)}
          className="mt-3 inline-flex items-center gap-1 text-[12px] font-semibold text-[var(--accent)] hover:underline"
        >
          <span>{messages.privacyArch}</span>
          <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />
        </Link>
      </div>
    </Popover>
  );
}
