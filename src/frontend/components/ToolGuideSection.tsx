import Link from "next/link";
import { relatedTools } from "@backend/catalog";
import { categoryHref } from "@backend/catalog/categories";
import type { CategoryMetadata, ToolMetadata } from "@backend/catalog/types";
import { buildToolGuide } from "@backend/seo/tool-guides";

export interface ToolGuideSectionProps {
  tool: ToolMetadata;
  category: CategoryMetadata;
}

export function ToolGuideSection({ tool, category }: ToolGuideSectionProps) {
  const guide = buildToolGuide(tool, category);
  const siblings = relatedTools(tool, 6);
  const catPath = categoryHref(category.id);

  return (
    <section
      aria-labelledby="tool-guide-heading"
      className="border-t border-[var(--edge)] bg-[var(--paper)] px-4 py-8 md:px-6 lg:py-10"
    >
      <div className="mx-auto max-w-[1180px] space-y-8">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <h2
              id="tool-guide-heading"
              className="font-display text-[20px] font-bold tracking-[-0.02em] text-[var(--ink)]"
            >
              About {tool.name}
            </h2>
            <div className="space-y-3 text-[14px] leading-relaxed text-[var(--ink-2)]">
              {guide.overviewParagraphs.map((para, index) => (
                <p key={index}>{para}</p>
              ))}
            </div>

            <div className="pt-2">
              <h3 className="font-display text-[15px] font-bold tracking-[-0.01em] text-[var(--ink)]">
                How to use {tool.name}
              </h3>
              <ol className="mt-2.5 list-decimal space-y-2 pl-5 text-[13.5px] leading-relaxed text-[var(--ink-2)]">
                {guide.steps.map((step, index) => (
                  <li key={index}>{step}</li>
                ))}
              </ol>
            </div>
          </div>

          <aside className="studio-panel space-y-4 p-5 lg:col-span-5">
            <h3 className="font-display text-[14px] font-bold uppercase tracking-[0.02em] text-[var(--ink)]">
              Technical specifications
            </h3>
            <dl className="divide-y divide-[var(--edge)] text-[13px]">
              {guide.specs.map((item) => (
                <div key={item.label} className="py-2.5 first:pt-0 last:pb-0">
                  <dt className="font-mono text-[11px] font-medium uppercase tracking-wider text-[var(--ink-3)]">
                    {item.label}
                  </dt>
                  <dd className="mt-0.5 text-[var(--ink)]">{item.value}</dd>
                </div>
              ))}
            </dl>
          </aside>
        </div>

        <div className="grid gap-8 border-t border-[var(--edge)] pt-6 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-5">
            <h2 className="font-display text-[17px] font-bold tracking-[-0.015em] text-[var(--ink)]">
              Local privacy &amp; security
            </h2>
            <div className="space-y-2.5 text-[13.5px] leading-relaxed text-[var(--ink-2)]">
              {guide.privacyNotes.map((note, index) => (
                <p key={index}>{note}</p>
              ))}
              <p>
                Explore full architecture details in the{" "}
                <Link
                  href="/privacy/"
                  prefetch={false}
                  className="font-medium text-[var(--accent-ink)] underline underline-offset-4"
                >
                  Privacy Center
                </Link>{" "}
                or browse all{" "}
                <Link
                  href={catPath}
                  prefetch={false}
                  className="font-medium text-[var(--accent-ink)] underline underline-offset-4"
                >
                  {category.title.toLowerCase()}
                </Link>
                .
              </p>
            </div>
          </div>

          <div className="space-y-3 lg:col-span-7">
            <h2 className="font-display text-[17px] font-bold tracking-[-0.015em] text-[var(--ink)]">
              Frequently asked questions
            </h2>
            <div className="space-y-3">
              {guide.faqs.map((item) => (
                <div key={item.question} className="studio-card space-y-1 p-4">
                  <h3 className="font-display text-[14px] font-bold text-[var(--ink)]">
                    {item.question}
                  </h3>
                  <p className="text-[13px] leading-relaxed text-[var(--ink-2)]">
                    {item.answer}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {siblings.length > 0 ? (
          <div className="border-t border-[var(--edge)] pt-5">
            <h2 className="font-display text-[15px] font-bold tracking-[-0.01em] text-[var(--ink)]">
              Explore related {category.name.toLowerCase()} workflows
            </h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {siblings.map((rel) => (
                <Link
                  key={rel.id}
                  href={`/tools/${rel.id}/`}
                  prefetch={false}
                  className="studio-card-interactive block space-y-1 p-3.5 no-underline"
                >
                  <p className="font-display text-[14px] font-bold text-[var(--ink)]">
                    {rel.name}
                  </p>
                  <p className="line-clamp-2 text-[12.5px] leading-snug text-[var(--ink-3)]">
                    {rel.description}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
