import Link from "next/link";
import { relatedTools } from "@backend/catalog";
import {
  categoryHref,
  FILE_KIND_LABEL,
  getCategory,
} from "@backend/catalog/categories";
import type { CategoryMetadata, ToolMetadata } from "@backend/catalog/types";

export interface ToolSeoGuideProps {
  tool: ToolMetadata;
}

function formatAcceptedFormats(tool: ToolMetadata): string[] {
  const accepts = (tool.accepts ?? []).filter((kind) => kind !== "any");
  return accepts.map((kind) => FILE_KIND_LABEL[kind]);
}

function buildUsageSteps(
  tool: ToolMetadata,
  category: CategoryMetadata,
  formats: string[]
): { title: string; detail: string }[] {
  const hasFormats = formats.length > 0;
  const formatLabel =
    formats.length === 1
      ? formats[0]
      : formats.length === 2
        ? `${formats[0]} or ${formats[1]}`
        : `${formats.slice(0, -1).join(", ")}, or ${formats[formats.length - 1]}`;

  if (hasFormats) {
    return [
      {
        title: tool.multiple
          ? `Select one or more ${formatLabel} files`
          : `Load your ${formatLabel} file`,
        detail: `Drag and drop directly into the ${tool.name} workspace above, pick files from your device, or use the built-in sample if you want to test it first.`,
      },
      {
        title: `Configure ${tool.name} options`,
        detail: tool.hint
          ? `${tool.hint} All processing runs inside your browser tab without uploading anything.`
          : `Adjust the available ${category.name.toLowerCase()} controls to match your goal. Changes execute locally in real time.`,
      },
      {
        title: "Review and export locally",
        detail: `Preview the output right on the page, then copy or download your result directly to your device. Your original files never leave your computer or phone.`,
      },
    ];
  }

  return [
    {
      title: "Enter or paste your input",
      detail: `Type your values, paste text, or load a quick sample into ${tool.name} inside the workspace above.`,
    },
    {
      title: "Apply settings and inspect the result",
      detail: tool.hint
        ? `${tool.hint} Calculations and conversions update immediately in your browser.`
        : `${tool.name} processes everything client-side with instant feedback — no login, API calls, or server queue.`,
    },
    {
      title: "Copy, save, or switch tools",
      detail: `Copy the generated output or download it as a file, or jump to a related ${category.name} tool below to keep your workflow moving.`,
    },
  ];
}

function buildFaqItems(
  tool: ToolMetadata,
  category: CategoryMetadata,
  formats: string[]
): { q: string; a: string }[] {
  const formatSentence =
    formats.length > 0
      ? `It supports ${formats.join(", ")}${tool.multiple ? " (including multiple files at once)" : ""}.`
      : `It works directly with pasted text, numbers, or interactive browser controls.`;

  return [
    {
      q: `Is ${tool.name} free and private?`,
      a: `Yes. ${tool.name} is free to use with no account required. All processing happens locally inside your browser, so your files and inputs are never uploaded to an external server.`,
    },
    {
      q: `Does ${tool.name} work offline and on mobile?`,
      a: `Yes. Once this page has loaded in your browser, ${tool.name} continues to work offline and adapts smoothly to both desktop and mobile screens. ${formatSentence}`,
    },
    {
      q: `What is ${tool.name} best used for?`,
      a: `${tool.description.replace(/\.$/, "")}. It sits inside our ${category.title} collection alongside related local utilities so you can complete tasks without installing extra software.`,
    },
  ];
}

export function ToolSeoGuide({ tool }: ToolSeoGuideProps) {
  const category = getCategory(tool.category);
  const categoryPath = categoryHref(tool.category);
  const formats = formatAcceptedFormats(tool);
  const related = relatedTools(tool, 6);
  const steps = buildUsageSteps(tool, category, formats);
  const faqs = buildFaqItems(tool, category, formats);
  const keywords = (tool.keywords ?? []).slice(0, 10);

  return (
    <article
      aria-labelledby="tool-guide-heading"
      className="border-t border-[var(--edge)] bg-[var(--paper)]"
    >
      <div className="mx-auto w-full max-w-[1280px] space-y-8 px-4 py-8 sm:px-6 lg:px-8">
        {/* About + Metadata Overview */}
        <section className="grid gap-6 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <div className="space-y-3">
            <h2
              id="tool-guide-heading"
              className="font-display text-[20px] font-bold tracking-[-0.02em] text-[var(--ink)]"
            >
              About {tool.name}
            </h2>
            <p className="text-left text-[14.5px] leading-relaxed text-[var(--ink-2)]">
              {tool.description.replace(/\.$/, "")}. {tool.name} is a free,
              browser-based utility in our{" "}
              <Link
                href={categoryPath}
                prefetch={false}
                className="font-medium text-[var(--accent-ink)] no-underline hover:opacity-80"
              >
                {category.title}
              </Link>{" "}
              suite. Unlike cloud converters that upload your data to remote
              servers, everything runs locally on your device for speed and
              privacy.
            </p>
            {tool.hint ? (
              <p className="text-left text-[13.5px] leading-relaxed text-[var(--ink-3)]">
                Tip: {tool.hint}
              </p>
            ) : null}
          </div>

          <aside className="studio-card space-y-3 p-4">
            <h3 className="font-display text-[13px] font-bold uppercase tracking-[0.04em] text-[var(--ink-3)]">
              Quick specs
            </h3>
            <dl className="space-y-2 text-[13px]">
              <div className="flex items-start justify-between gap-3">
                <dt className="text-[var(--ink-3)]">Category</dt>
                <dd className="text-right font-medium text-[var(--ink)]">
                  <Link
                    href={categoryPath}
                    prefetch={false}
                    className="text-[var(--accent-ink)] no-underline hover:opacity-80"
                  >
                    {category.name}
                  </Link>
                </dd>
              </div>
              <div className="flex items-start justify-between gap-3">
                <dt className="text-[var(--ink-3)]">Input</dt>
                <dd className="text-right font-medium text-[var(--ink)]">
                  {formats.length > 0 ? formats.join(", ") : "Text / Values"}
                </dd>
              </div>
              {tool.multiple ? (
                <div className="flex items-start justify-between gap-3">
                  <dt className="text-[var(--ink-3)]">Batch mode</dt>
                  <dd className="text-right font-medium text-[var(--ink)]">
                    Multiple files
                  </dd>
                </div>
              ) : null}
              <div className="flex items-start justify-between gap-3">
                <dt className="text-[var(--ink-3)]">Processing</dt>
                <dd className="text-right font-medium text-[var(--ink)]">
                  100% local (zero uploads)
                </dd>
              </div>
            </dl>
          </aside>
        </section>

        {/* How to Use */}
        <section className="space-y-4">
          <h2 className="font-display text-[18px] font-bold tracking-[-0.02em] text-[var(--ink)]">
            How to use {tool.name}
          </h2>
          <ol className="grid gap-4 md:grid-cols-3">
            {steps.map((step, index) => (
              <li key={step.title} className="studio-card flex flex-col gap-2 p-4">
                <span className="font-mono text-[11.5px] font-semibold text-[var(--accent-ink)]">
                  Step {index + 1}
                </span>
                <h3 className="font-display text-[15px] font-semibold text-[var(--ink)]">
                  {step.title}
                </h3>
                <p className="text-left text-[13px] leading-relaxed text-[var(--ink-3)]">
                  {step.detail}
                </p>
              </li>
            ))}
          </ol>
        </section>

        {/* FAQ */}
        <section className="space-y-3">
          <h2 className="font-display text-[18px] font-bold tracking-[-0.02em] text-[var(--ink)]">
            Frequently asked questions
          </h2>
          <div className="grid gap-3 md:grid-cols-3">
            {faqs.map((item) => (
              <div key={item.q} className="studio-card space-y-1.5 p-4">
                <h3 className="font-display text-[14px] font-semibold text-[var(--ink)]">
                  {item.q}
                </h3>
                <p className="text-left text-[13px] leading-relaxed text-[var(--ink-3)]">
                  {item.a}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Keywords */}
        {keywords.length > 0 ? (
          <section className="space-y-2.5">
            <h2 className="font-display text-[13px] font-bold uppercase tracking-[0.04em] text-[var(--ink-3)]">
              Common tasks &amp; topics
            </h2>
            <ul className="flex flex-wrap gap-2">
              {keywords.map((kw) => (
                <li
                  key={kw}
                  className="rounded-[var(--r-xs)] border border-[var(--edge-strong)] bg-[var(--surface)] px-2.5 py-1 text-[12px] text-[var(--ink-2)]"
                >
                  {kw}
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {/* Related Tools Internal Linking */}
        {related.length > 0 ? (
          <section className="space-y-4 border-t border-[var(--edge)] pt-6">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display text-[18px] font-bold tracking-[-0.02em] text-[var(--ink)]">
                More {category.name} tools
              </h2>
              <Link
                href={categoryPath}
                prefetch={false}
                className="text-[12.5px] font-medium text-[var(--accent-ink)] no-underline hover:opacity-80"
              >
                Browse all {category.count}
              </Link>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((rel) => (
                <Link
                  key={rel.id}
                  href={`/tools/${rel.id}/`}
                  prefetch={false}
                  className="studio-card-interactive flex flex-col gap-1 p-3.5 no-underline"
                >
                  <span className="font-display text-[14px] font-semibold text-[var(--ink)]">
                    {rel.name}
                  </span>
                  <span className="line-clamp-2 text-left text-[12.5px] leading-snug text-[var(--ink-3)]">
                    {rel.description}
                  </span>
                </Link>
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </article>
  );
}
