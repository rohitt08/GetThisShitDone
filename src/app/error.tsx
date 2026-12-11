"use client";

import Link from "next/link";
import { ErrorNotice } from "@frontend/components/ErrorNotice";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-4 px-4 py-12 md:px-8">
      <ErrorNotice
        title="Application error"
        reason={error.message || "An unexpected client error occurred."}
        action="Try resetting the page view or returning Home."
        onRetry={reset}
      />
      <div>
        <Link
          href="/"
          className="inline-flex h-9 items-center rounded-[var(--r)] border border-[var(--edge-strong)] bg-[var(--surface)] px-4 text-[13px] font-medium text-[var(--ink)] no-underline hover:border-[var(--accent)]"
        >
          Return Home
        </Link>
      </div>
    </div>
  );
}
