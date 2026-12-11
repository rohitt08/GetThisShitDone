import { ArrowLeft, SearchX } from "lucide-react";
import Link from "next/link";
import { DesktopBreadcrumbBar } from "@frontend/layout/AppShell";
import { Kbd } from "@frontend/components/Kbd";
import { CATEGORIES, categoryHref } from "@backend/catalog/categories";

export default function NotFound() {
  return (
    <div className="flex flex-col">
      <DesktopBreadcrumbBar backHref="/" backLabel="Home" eyebrow="404 · Not Found" />

      <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 md:py-16">
        <div className="studio-panel space-y-5 p-6 md:p-8">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--r)] border border-[var(--edge-strong)] bg-[var(--paper)] text-[var(--accent-ink)]">
              <SearchX className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
            </span>
            <div>
              <p className="font-mono text-[11px] font-medium uppercase tracking-wider text-[var(--ink-3)]">
                404 · Route not found
              </p>
              <h1 className="font-display text-[26px] font-bold tracking-[-0.025em] text-[var(--ink)]">
                Page or tool not found
              </h1>
            </div>
          </div>

          <p className="text-[14px] leading-relaxed text-[var(--ink-2)]">
            This URL does not match any registered GetThisShitDone tool or category. Use{" "}
            <Kbd combo="mod+k" />{" "}
            to search all local tools or jump straight into a category below.
          </p>

          <div className="flex flex-wrap gap-2">
            {CATEGORIES.slice(0, 6).map((cat) => (
              <Link
                key={cat.id}
                href={categoryHref(cat.id)}
                data-cat={cat.id}
                className="chip no-underline"
              >
                {cat.name}
              </Link>
            ))}
          </div>

          <div>
            <Link
              href="/"
              className="inline-flex h-9 items-center gap-2 rounded-[var(--r)] border border-[var(--accent)] bg-[var(--accent)] px-4 text-[13px] font-semibold text-[var(--accent-fg)] no-underline hover:bg-[var(--accent-hover)]"
            >
              <ArrowLeft className="h-4 w-4 rtl:rotate-180" strokeWidth={1.75} aria-hidden="true" />
              <span>Return Home</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
