"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fragment } from "react";
import { stripLocale } from "@/lib/i18n/locales";
import {
  CAREER_AFTER,
  CAREER_PROMO,
  CATEGORIES,
  categoryHref,
} from "@/lib/registry/categories";
import type { CategoryId } from "@/lib/registry/types";

export interface MobileCategoryStripProps {
  activeCategory?: CategoryId | "career";
}

export function MobileCategoryStrip({ activeCategory }: MobileCategoryStripProps) {
  const pathname = stripLocale(usePathname() ?? "/");

  return (
    <nav
      aria-label="Categories"
      className="flex w-full items-center gap-1.5 overflow-x-auto pb-2 md:hidden"
    >
      {CATEGORIES.map((cat) => {
        const href = categoryHref(cat.id);
        const active =
          activeCategory === cat.id ||
          (!activeCategory && pathname.startsWith(href));
        const Icon = cat.icon;
        const CareerIcon = CAREER_PROMO.icon;
        const careerActive =
          activeCategory === "career" || pathname.startsWith(CAREER_PROMO.href);

        return (
          <Fragment key={cat.id}>
            <Link
              href={href}
              prefetch={false}
              data-cat={cat.id}
              aria-current={active ? "page" : undefined}
              className={`chip shrink-0 no-underline ${
                active
                  ? "bg-[var(--cat)] text-[var(--on-cat)] border-[var(--edge-strong)] shadow-[var(--sh-sm)]"
                  : ""
              }`}
            >
              <Icon className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />
              <span>{cat.name}</span>
            </Link>

            {cat.id === CAREER_AFTER ? (
              <Link
                href={CAREER_PROMO.href}
                prefetch={false}
                data-cat="career"
                aria-current={careerActive ? "page" : undefined}
                className={`chip shrink-0 no-underline ${
                  careerActive
                    ? "bg-[var(--cat)] text-[var(--on-cat)] border-[var(--edge-strong)] shadow-[var(--sh-sm)]"
                    : ""
                }`}
              >
                <CareerIcon className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />
                <span>{CAREER_PROMO.name}</span>
              </Link>
            ) : null}
          </Fragment>
        );
      })}
    </nav>
  );
}
