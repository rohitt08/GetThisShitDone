import { describe, expect, it } from "vitest";
import {
  allTools,
  featuredInCategory,
  getTool,
  implOf,
  popularTools,
  relatedTools,
  toolsForKind,
  toolsInCategory,
  topAcceptKindsInCategory,
} from "@backend/catalog";
import { CATEGORIES } from "@backend/catalog/categories";
import { IMPL_LOADERS } from "@backend/catalog/loaders";
import { searchTools } from "@backend/catalog/search";

describe("Declarative full 548-tool registry & search/graph engine", () => {
  it("registers all 548 unique platform tools across all 12 categories and 162 live engines", () => {
    const devTools = toolsInCategory("developer");
    expect(devTools).toHaveLength(134);

    const expectedCounts: Record<string, number> = {
      images: 99,
      pdf: 62,
      data: 38,
      developer: 134,
      text: 69,
      design: 45,
      files: 17,
      utilities: 91,
      business: 32,
      social: 33,
      security: 36,
      media: 41,
    };

    for (const cat of CATEGORIES) {
      expect(toolsInCategory(cat.id)).toHaveLength(expectedCounts[cat.id]!);
      expect(cat.count).toBe(toolsInCategory(cat.id).length);
    }

    const uniqueIds = new Set(allTools().map((t) => t.id));
    expect(uniqueIds.size).toBe(548);

    const uniqueImpls = new Set(allTools().map((t) => implOf(t)));
    expect(uniqueImpls.size).toBe(162);
    for (const impl of uniqueImpls) {
      expect(typeof IMPL_LOADERS[impl]).toBe("function");
    }

    expect(CATEGORIES).toHaveLength(12);
  });

  it("matches exact featured, popular, and top-6 Works with counts on developer", () => {
    const featuredIds = featuredInCategory("developer").map((t) => t.id);
    expect(featuredIds).toEqual(["regex-tester", "diff-checker", "jwt-decoder"]);

    const popular = popularTools("developer");
    expect(popular).toHaveLength(8);
    expect(popular.map((t) => t.id)).toEqual([
      "color-tools",
      "json-formatter",
      "uuid-generator",
      "mock-data-generator",
      "url-cleaner",
      "timestamp-converter",
      "base64",
      "contrast-checker",
    ]);

    const topKinds = topAcceptKindsInCategory("developer", 6);
    expect(topKinds).toEqual([
      { kind: "text", count: 33 },
      { kind: "json", count: 17 },
      { kind: "html", count: 5 },
      { kind: "image", count: 5 },
      { kind: "sql", count: 3 },
      { kind: "csv", count: 2 },
    ]);
  });

  it("ranks searchTools queries accurately for base64, yaml json, and jwt", () => {
    const tools = allTools();

    const base64Results = searchTools("base64", tools);
    expect(base64Results.slice(0, 3).map((t) => t.id)).toEqual([
      "base64",
      "base64-decode",
      "image-to-base64",
    ]);

    const yamlJsonResults = searchTools("yaml json", tools);
    expect(yamlJsonResults[0]?.id).toBe("yaml-json");

    const jwtResults = searchTools("jwt", tools);
    expect(jwtResults.slice(0, 2).map((t) => t.id)).toEqual([
      "jwt-decoder",
      "jwt-generator",
    ]);
  });

  it("computes relatedTools and toolsForKind rankings cleanly", () => {
    const regexTool = getTool("regex-tester")!;
    const related = relatedTools(regexTool, 6);
    expect(related).toHaveLength(6);
    expect(related.some((t) => t.id === regexTool.id)).toBe(false);
    expect(related[0]?.id).toBe("regex-library");

    const jsonDropTargets = toolsForKind("json");
    expect(jsonDropTargets[0]?.id).toBe("json-studio");
    expect(jsonDropTargets.some((t) => t.id === "json-formatter")).toBe(true);

    const multiTargets = toolsForKind("image", { multiple: true });
    expect(multiTargets.some((t) => t.id === "image-combine")).toBe(true);
    expect(multiTargets.some((t) => t.id === "images-to-pdf")).toBe(true);
  });
});
