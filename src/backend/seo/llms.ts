import { siteConfig } from "@backend/config/site";
import { POPULAR, getTool, TOOL_COUNT, toolsInCategory } from "@backend/catalog";
import { CAREER_PROMO, CATEGORIES, categoryHref } from "@backend/catalog/categories";

/**
 * Generates the concise llms.txt overview per llmstxt.org conventions.
 */
export function buildLlmsTxt(): string {
  const base = siteConfig.baseUrl;
  const lines: string[] = [
    `# ${siteConfig.name}`,
    "",
    `> ${siteConfig.description} ${TOOL_COUNT} client-side tools across ${CATEGORIES.length} categories plus the Career & Resume Toolkit, packaged as an offline-capable PWA.`,
    "",
    "- Zero uploads: files stay in browser memory (`ArrayBuffer` / `Blob` / Web Workers / WebAssembly / Canvas 2D).",
    "- Zero tracking or accounts: preferences and local history reside solely in `localStorage` and IndexedDB.",
    `- Sitemap: ${base}/sitemap.xml`,
    `- Full tool index (${TOOL_COUNT} tools): ${base}/llms-full.txt`,
    `- Contact: ${siteConfig.contactEmail}`,
    ...(siteConfig.issuesUrl ? [`- Issues: ${siteConfig.issuesUrl}`] : []),
    "",
    "## Core Pages",
    "",
    `- [Home](${base}/): Universal file/snippet auto-classifier and directory across ${TOOL_COUNT} local tools.`,
    `- [${CAREER_PROMO.name} Toolkit](${base}${CAREER_PROMO.href}): Offline ATS resume keyword matcher, total compensation breakdown, and LinkedIn bio polisher.`,
    `- [About](${base}/about/): Mission, local execution architecture, and product principles.`,
    `- [Privacy Center](${base}/privacy/): Local execution architecture, advertising disclosures, and IndexedDB storage controls.`,
    `- [Terms of Use](${base}/terms/): Acceptable use, client-side processing terms, and tool output disclaimers.`,
    `- [Contact & Feedback](${base}/contact/): Bug reporting template and direct email support.`,
    "",
    "## Tool Categories",
    "",
  ];

  for (const cat of CATEGORIES) {
    lines.push(
      `- [${cat.title} (${cat.count})](${base}${categoryHref(cat.id)}): ${cat.description}`
    );
  }

  lines.push("", "## Popular Tools", "");
  for (const id of POPULAR.slice(0, 24)) {
    const tool = getTool(id);
    if (!tool) continue;
    lines.push(`- [${tool.name}](${base}/tools/${tool.id}/): ${tool.description}`);
  }

  lines.push("");
  return lines.join("\n");
}

/**
 * Generates the exhaustive llms-full.txt catalog of all registered tools by category.
 */
export function buildLlmsFullTxt(): string {
  const base = siteConfig.baseUrl;
  const lines: string[] = [
    `# ${siteConfig.name} — Full Tool Directory (${TOOL_COUNT} Tools)`,
    "",
    `> Complete catalog of local, browser-executed utilities hosted at ${base}/.`,
    "",
    `- Sitemap: ${base}/sitemap.xml`,
    `- Summary guide: ${base}/llms.txt`,
    "",
  ];

  for (const cat of CATEGORIES) {
    lines.push(`## ${cat.title} (${cat.count})`, "");
    lines.push(`Category URL: ${base}${categoryHref(cat.id)}`, "");
    for (const tool of toolsInCategory(cat.id)) {
      lines.push(`- [${tool.name}](${base}/tools/${tool.id}/): ${tool.description}`);
    }
    lines.push("");
  }

  lines.push(
    `## ${CAREER_PROMO.name} Toolkit`,
    "",
    `- [ATS Keyword Matcher](${base}/career/?tab=ats): Match resumes privately against job descriptions.`,
    `- [Offer & Comp Breakdown](${base}/career/?tab=comp): Calculate annual and post-tax compensation packages.`,
    `- [LinkedIn & Bio Polisher](${base}/career/?tab=bio): Format headlines and career summaries locally.`,
    ""
  );

  return lines.join("\n");
}
