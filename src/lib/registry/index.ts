import { CROSSLISTED_DEVELOPER_TOOLS } from "./tools.crosslisted";
import { DEVELOPER_TOOLS } from "./tools.developer";
import type { CategoryId, FileKind, ToolImplId, ToolMetadata } from "./types";

export const POPULAR: readonly string[] = [
  "color-tools",
  "json-formatter",
  "uuid-generator",
  "mock-data-generator",
  "url-cleaner",
  "timestamp-converter",
  "base64",
  "contrast-checker",
  "json-studio",
  "sql-formatter",
  "yaml-formatter",
  "hash-generator",
];

const ALL_TOOLS: readonly ToolMetadata[] = [
  ...DEVELOPER_TOOLS,
  ...CROSSLISTED_DEVELOPER_TOOLS,
];

const TOOL_BY_ID = new Map<string, ToolMetadata>(
  ALL_TOOLS.map((tool) => [tool.id, tool])
);

export function allTools(): readonly ToolMetadata[] {
  return ALL_TOOLS;
}

export function getTool(id: string): ToolMetadata | undefined {
  return TOOL_BY_ID.get(id);
}

export function implOf(tool: ToolMetadata): ToolImplId {
  return tool.impl ?? (tool.id as ToolImplId);
}

export function toolsInCategory(categoryId: CategoryId): ToolMetadata[] {
  const primary = ALL_TOOLS.filter((t) => t.category === categoryId);
  const crossListed = ALL_TOOLS.filter(
    (t) => t.category !== categoryId && t.alsoIn?.includes(categoryId)
  );
  return [...primary, ...crossListed];
}

export function featuredInCategory(categoryId: CategoryId): ToolMetadata[] {
  return ALL_TOOLS.filter(
    (t) => t.category === categoryId && Boolean(t.featured)
  );
}

export function popularTools(categoryId: CategoryId, limit = 8): ToolMetadata[] {
  const featuredIds = new Set(featuredInCategory(categoryId).map((t) => t.id));
  const list: ToolMetadata[] = [];

  for (const slug of POPULAR) {
    const tool = TOOL_BY_ID.get(slug);
    if (!tool) continue;
    const inCategory =
      tool.category === categoryId || Boolean(tool.alsoIn?.includes(categoryId));
    if (!inCategory || featuredIds.has(tool.id)) continue;
    list.push(tool);
    if (list.length >= limit) break;
  }

  return list;
}

export function relatedTools(tool: ToolMetadata, limit = 6): ToolMetadata[] {
  const result: ToolMetadata[] = [];
  const seen = new Set<string>([tool.id]);

  // 1. Explicit related slugs
  for (const slug of tool.related ?? []) {
    const candidate = TOOL_BY_ID.get(slug);
    if (candidate && !seen.has(candidate.id)) {
      seen.add(candidate.id);
      result.push(candidate);
      if (result.length >= limit) return result;
    }
  }

  // 2. Sibling tools sharing same impl
  const targetImpl = implOf(tool);
  for (const candidate of ALL_TOOLS) {
    if (!seen.has(candidate.id) && implOf(candidate) === targetImpl) {
      seen.add(candidate.id);
      result.push(candidate);
      if (result.length >= limit) return result;
    }
  }

  // 3. Same-category tools scored by accept overlap + featured + popular
  const sourceAccepts = new Set(
    (tool.accepts ?? []).filter((kind) => kind !== "any")
  );
  const scored: { tool: ToolMetadata; score: number }[] = [];

  for (const candidate of toolsInCategory(tool.category)) {
    if (seen.has(candidate.id)) continue;
    let overlap = 0;
    for (const kind of candidate.accepts ?? []) {
      if (kind !== "any" && sourceAccepts.has(kind)) overlap += 1;
    }
    const score =
      2 * overlap +
      Number(Boolean(candidate.featured)) +
      Number(POPULAR.includes(candidate.id));
    scored.push({ tool: candidate, score });
  }

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return (b.tool.priority ?? 0) - (a.tool.priority ?? 0);
  });

  for (const item of scored) {
    if (result.length >= limit) break;
    result.push(item.tool);
  }

  return result;
}

export function toolsForKind(
  kind: FileKind,
  options: { multiple?: boolean } = {}
): ToolMetadata[] {
  const { multiple = false } = options;
  const matches = ALL_TOOLS.filter((tool) => {
    if (!tool.action || !tool.accepts || tool.accepts.length === 0) return false;
    if (multiple && !tool.multiple) return false;
    return tool.accepts.includes(kind as Exclude<FileKind, "unknown">) || tool.accepts.includes("any");
  });

  matches.sort((a, b) => {
    const aExact = Number(Boolean(a.accepts?.includes(kind as Exclude<FileKind, "unknown">)));
    const bExact = Number(Boolean(b.accepts?.includes(kind as Exclude<FileKind, "unknown">)));
    if (bExact !== aExact) return bExact - aExact;

    const aPrio = multiple ? (a.multiPriority ?? a.priority ?? 0) : (a.priority ?? 0);
    const bPrio = multiple ? (b.multiPriority ?? b.priority ?? 0) : (b.priority ?? 0);
    return bPrio - aPrio;
  });

  return matches;
}

export function topAcceptKindsInCategory(
  categoryId: CategoryId,
  limit = 6
): { kind: Exclude<FileKind, "unknown" | "any">; count: number }[] {
  const counts = new Map<Exclude<FileKind, "unknown" | "any">, number>();
  for (const tool of toolsInCategory(categoryId)) {
    for (const kind of tool.accepts ?? []) {
      if (kind === "any") continue;
      counts.set(kind, (counts.get(kind) ?? 0) + 1);
    }
  }
  return Array.from(counts.entries())
    .map(([kind, count]) => ({ kind, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
}
