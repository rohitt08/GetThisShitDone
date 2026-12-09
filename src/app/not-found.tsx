import { ArrowLeft, SearchX } from "lucide-react";
import Link from "next/link";
import { DesktopBreadcrumbBar } from "@/components/shell/AppShell";
import { CATEGORIES, categoryHref } from "@/lib/registry/categories";

export default function NotFound() {
  return (
    <div className="flex flex-col">
      <DesktopBreadcrumbBar backHref="/" backLabel="Home" eyebrow="404 · Not Found" />

      <div className="mx-auto w-full max-w-3xl px-4 py-10 md:px-10 md:py-16">
        <div className="card stripes space-y-5 p-6 md:p-8">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-[var(--r-sm)] border border-[var(--edge)] bg-[var(--yellow)] text-[var(--on-cat)]">
              <SearchX className="h-5 w-5" strokeWidth={2.5} aria-hidden="true" />
            </span>
            <div>
              <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--ink-3)]">
                404 · Route not found
              </p>
              <h1 className="text-[28px] font-extrabold tracking-[-0.03em] text-[var(--ink)]">
                Page or tool not found
              </h1>
            </div>
          </div>

          <p className="text-[14px] leading-relaxed text-[var(--ink-2)]">
            This URL does not match any registered UniKit tool or category. Use{" "}
            <kbd className="rounded border border-[var(--edge)] bg-[var(--surface-2)] px-1.5 py-0.5 font-mono text-[11.5px]">
              Ctrl/Cmd+K
            </kbd>{" "}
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
              className="tactile-primary inline-flex h-9 items-center gap-2 rounded-[var(--r-sm)] px-4 text-[13px] font-semibold no-underline"
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={2.5} aria-hidden="true" />
              <span>Return Home</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
