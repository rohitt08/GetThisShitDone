import type { Metadata } from "next";
import Link from "next/link";
import { CareerToolkit } from "@frontend/pages/CareerToolkit";
import { siteConfig } from "@backend/config/site";
import { buildUtilityPageJsonLd } from "@backend/seo/jsonld";
import { buildPageMetadata } from "@backend/seo/metadata";

const DESCRIPTION =
  "Match your resume against job descriptions, compare compensation offers, and polish LinkedIn bios privately inside your browser.";

export const metadata: Metadata = buildPageMetadata({
  title: `Career & Resume Toolkit — ATS & Offer | ${siteConfig.name}`,
  description: DESCRIPTION,
  path: "/career/",
  keywords: [
    "ATS resume keyword matcher",
    "job offer compensation calculator",
    "LinkedIn bio polisher",
    "private career tools",
  ],
});

export default function CareerPage() {
  const jsonLd = buildUtilityPageJsonLd({
    pageType: "WebApplication",
    name: `Career & Resume Toolkit — ${siteConfig.name}`,
    description: DESCRIPTION,
    path: "/career/",
    breadcrumbName: "Career Toolkit",
  });

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <CareerToolkit />
      <section
        aria-labelledby="career-guide-heading"
        className="border-t border-[var(--edge)] bg-[var(--paper)] py-8"
      >
        <div className="mx-auto max-w-[1280px] space-y-6 px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-2">
            <h2
              id="career-guide-heading"
              className="font-display text-[20px] font-bold tracking-[-0.02em] text-[var(--ink)]"
            >
              How the offline Career &amp; Resume Toolkit works
            </h2>
            <p className="text-[14px] leading-relaxed text-[var(--ink-2)]">
              Job hunting involves sensitive material—resumes, salary targets, equity offers, and career summaries—that you may not want stored on third-party recruitment servers. Every module in this Career Toolkit runs strictly inside browser tab memory with zero accounts and zero uploads.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <div className="studio-card space-y-1.5 p-4">
              <h3 className="font-display text-[15px] font-bold text-[var(--ink)]">
                ATS Keyword Matcher
              </h3>
              <p className="text-[13px] leading-relaxed text-[var(--ink-2)]">
                Extracts meaningful technical skills and role terms from a job posting, compares them against your draft resume, flags missing keywords, and highlights strong action verbs so you can tailor applications accurately.
              </p>
            </div>
            <div className="studio-card space-y-1.5 p-4">
              <h3 className="font-display text-[15px] font-bold text-[var(--ink)]">
                Offer &amp; Comp Breakdown
              </h3>
              <p className="text-[13px] leading-relaxed text-[var(--ink-2)]">
                Separates one-time sign-on bonuses from recurring base, target bonus percentage, and annual equity grants—estimating post-tax net pay and an equivalent hourly rate based on a standard 2,080-hour work year.
              </p>
            </div>
            <div className="studio-card space-y-1.5 p-4">
              <h3 className="font-display text-[15px] font-bold text-[var(--ink)]">
                LinkedIn &amp; Bio Polisher
              </h3>
              <p className="text-[13px] leading-relaxed text-[var(--ink-2)]">
                Formats crisp role headlines and scannable About summaries combining your core stack and measurable impact line for fast clipboard copy. Also explore our{" "}
                <Link href="/business/" prefetch={false} className="font-medium text-[var(--accent-ink)] underline underline-offset-4">
                  business calculators
                </Link>{" "}
                and{" "}
                <Link href="/pdf/" prefetch={false} className="font-medium text-[var(--accent-ink)] underline underline-offset-4">
                  PDF resume tools
                </Link>
                .
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
