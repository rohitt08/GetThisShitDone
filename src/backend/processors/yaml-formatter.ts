import yaml from "js-yaml";
import type { ToolErrorDetail, ToolResult } from "@backend/catalog/types";
import { parseJsonInput, sortJsonKeysDeep } from "./json/parse";

export type YamlMode = "format" | "to-json" | "to-yaml";

export interface YamlTransformOptions {
  mode: YamlMode;
  indent?: 2 | 4;
  sortKeys?: boolean;
}

export interface YamlTransformMeta {
  mode: YamlMode;
  documents: number;
}

function yamlErrorToDetail(err: unknown): ToolErrorDetail {
  if (err instanceof yaml.YAMLException) {
    const line = err.mark ? err.mark.line + 1 : undefined;
    const column = err.mark ? err.mark.column + 1 : undefined;
    return {
      title: "Invalid YAML",
      reason: err.reason || err.message,
      action: "Check indentation (spaces only, never tabs) and colon spacing.",
      line,
      column,
    };
  }
  return {
    title: "Invalid YAML",
    reason: err instanceof Error ? err.message : "Could not parse YAML input.",
    action: "Check your YAML syntax and try again.",
  };
}

function findJsonIncompatibleValue(value: unknown, path = "$"): string | null {
  if (typeof value === "number" && !Number.isFinite(value)) {
    return `Non-finite number (${String(value)}) at ${path} is not valid JSON.`;
  }
  if (value === undefined) {
    return `Undefined value at ${path} cannot be represented cleanly as JSON.`;
  }
  if (typeof value === "bigint" || typeof value === "symbol" || typeof value === "function") {
    return `Unsupported value type at ${path} for JSON conversion.`;
  }
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i += 1) {
      const issue = findJsonIncompatibleValue(value[i], `${path}[${i}]`);
      if (issue) return issue;
    }
    return null;
  }
  if (value !== null && typeof value === "object" && !(value instanceof Date)) {
    for (const [k, v] of Object.entries(value)) {
      const issue = findJsonIncompatibleValue(v, `${path}.${k}`);
      if (issue) return issue;
    }
  }
  return null;
}

export function transformYaml(
  input: string,
  options: YamlTransformOptions
): ToolResult<string, YamlTransformMeta> {
  const { mode, indent = 2, sortKeys = false } = options;

  if (!input.trim()) {
    return {
      ok: false,
      error: {
        title: "Empty input",
        reason: mode === "to-yaml" ? "No JSON content provided." : "No YAML content provided.",
        action: "Paste content, open a file, or click Sample.",
      },
    };
  }

  if (mode === "to-yaml") {
    const parsedJson = parseJsonInput(input);
    if (!parsedJson.ok) return parsedJson;
    const data = sortKeys ? sortJsonKeysDeep(parsedJson.data) : parsedJson.data;
    const dumped = yaml.dump(data, {
      indent,
      sortKeys,
      noRefs: true,
      lineWidth: -1,
    });
    return {
      ok: true,
      data: dumped.trimEnd(),
      meta: { mode, documents: 1 },
    };
  }

  let docs: unknown[] = [];
  try {
    docs = yaml.loadAll(input);
  } catch (err) {
    return { ok: false, error: yamlErrorToDetail(err) };
  }

  if (docs.length === 0 || (docs.length === 1 && docs[0] === undefined)) {
    return {
      ok: false,
      error: {
        title: "Empty YAML document",
        reason: "The YAML input contains only comments or whitespace.",
        action: "Add YAML keys or values to format or convert.",
      },
    };
  }

  if (mode === "to-json") {
    const target = docs.length === 1 ? docs[0] : docs;
    const incompatible = findJsonIncompatibleValue(target);
    if (incompatible) {
      return {
        ok: false,
        error: {
          title: "JSON conversion issue",
          reason: incompatible,
          action: "Replace NaN/Infinity/undefined values with valid JSON values.",
        },
      };
    }
    const prepared = sortKeys ? sortJsonKeysDeep(target) : target;
    return {
      ok: true,
      data: JSON.stringify(prepared, null, indent),
      meta: { mode, documents: docs.length },
    };
  }

  const formattedDocs = docs.map((doc) => {
    const prepared = sortKeys ? sortJsonKeysDeep(doc) : doc;
    return yaml
      .dump(prepared, {
        indent,
        sortKeys,
        noRefs: true,
        lineWidth: -1,
      })
      .trimEnd();
  });

  return {
    ok: true,
    data: formattedDocs.join("\n---\n"),
    meta: { mode, documents: docs.length },
  };
}
