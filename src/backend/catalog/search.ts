import { allTools } from "./index";
import { FILE_KIND_LABEL, getCategory } from "./categories";
import type { ToolMetadata } from "./types";

export function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

function orderedSubsequenceScore(haystack: string, needle: string): number {
  if (needle.length < 2) return 0;
  let hi = 0;
  let first = -1;
  let last = -1;

  for (let ni = 0; ni < needle.length; ni += 1) {
    const ch = needle[ni]!;
    let matched = false;
    while (hi < haystack.length) {
      if (haystack[hi] === ch) {
        if (first === -1) first = hi;
        last = hi;
        hi += 1;
        matched = true;
        break;
      }
      hi += 1;
    }
    if (!matched) return 0;
  }

  const span = last - first + 1;
  const contiguityRatio = needle.length / span;
  return contiguityRatio > 0.5 ? 10 * contiguityRatio : 0;
}

function scoreToken(tool: ToolMetadata, token: string): number {
  const name = normalizeText(tool.name);
  if (name === token) return 100;
  if (name.startsWith(token)) return 80;
  if (name.split(/[\s\-⇄/]+/).some((word) => word.startsWith(token))) return 65;
  if (name.includes(token)) return 50;

  let bestKeyword = 0;
  for (const kw of tool.keywords) {
    const normKw = normalizeText(kw);
    if (normKw === token) {
      bestKeyword = Math.max(bestKeyword, 45);
    } else if (normKw.startsWith(token)) {
      bestKeyword = Math.max(bestKeyword, 38);
    } else if (normKw.includes(token)) {
      bestKeyword = Math.max(bestKeyword, 28);
    }
  }
  if (bestKeyword > 0) return bestKeyword;

  const catName = normalizeText(getCategory(tool.category).name);
  if (catName.startsWith(token)) return 22;

  if (tool.accepts) {
    for (const kind of tool.accepts) {
      const kindLabel = normalizeText(FILE_KIND_LABEL[kind]);
      if (kindLabel.startsWith(token)) return 20;
    }
  }

  const description = normalizeText(tool.description);
  if (description.includes(token)) return 15;

  return orderedSubsequenceScore(name, token);
}

export function searchTools(
  query: string,
  tools: readonly ToolMetadata[]
): ToolMetadata[] {
  const normalized = normalizeText(query);
  if (!normalized) return [...tools];

  const tokens = normalized.split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return [...tools];

  const scored: { tool: ToolMetadata; score: number }[] = [];
  for (const tool of tools) {
    let total = 0;
    let allMatched = true;
    for (const token of tokens) {
      const tokenScore = scoreToken(tool, token);
      if (tokenScore <= 0) {
        allMatched = false;
        break;
      }
      total += tokenScore;
    }
    if (allMatched) {
      scored.push({
        tool,
        score: total + (tool.priority ?? 0) / 1000,
      });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.map((entry) => entry.tool);
}

export function getRegisteredTools(): readonly ToolMetadata[] {
  return allTools();
}
