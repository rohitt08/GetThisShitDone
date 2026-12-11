import type { ToolResult } from "@backend/catalog/types";
import { indentValue, parseJsonInput, type JsonIndent } from "./parse";

const ISO_DATETIME_RE =
  /^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:?\d{2})?$/i;
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const URI_RE = /^https?:\/\/[^\s/$.?#].[^\s]*$/i;

export type JsonSchemaNode = Record<string, unknown>;

function detectStringFormat(value: string): string | undefined {
  if (UUID_RE.test(value)) return "uuid";
  if (ISO_DATETIME_RE.test(value)) return "date-time";
  if (ISO_DATE_RE.test(value)) return "date";
  if (EMAIL_RE.test(value)) return "email";
  if (URI_RE.test(value)) return "uri";
  return undefined;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function mergePrimitiveSchemas(schemas: JsonSchemaNode[]): JsonSchemaNode {
  const types = new Set<string>();
  const formats = new Set<string>();
  let hasComplex = false;

  for (const s of schemas) {
    if (typeof s.type === "string" && Object.keys(s).every((k) => k === "type" || k === "format")) {
      types.add(s.type);
      if (typeof s.format === "string") formats.add(s.format);
    } else if (Array.isArray(s.type)) {
      for (const t of s.type) {
        if (typeof t === "string") types.add(t);
      }
    } else {
      hasComplex = true;
    }
  }

  if (!hasComplex && types.size > 0) {
    if (types.has("integer") && types.has("number")) {
      types.delete("integer");
    }
    const typeList = Array.from(types);
    const merged: JsonSchemaNode = {
      type: typeList.length === 1 ? typeList[0] : typeList,
    };
    if (formats.size === 1 && typeList.length === 1 && typeList[0] === "string") {
      merged.format = Array.from(formats)[0];
    }
    return merged;
  }

  const serializedSeen = new Set<string>();
  const unique: JsonSchemaNode[] = [];
  for (const s of schemas) {
    const key = JSON.stringify(s);
    if (!serializedSeen.has(key)) {
      serializedSeen.add(key);
      unique.push(s);
    }
  }
  return unique.length === 1 ? unique[0]! : { anyOf: unique };
}

function mergeSchemas(schemas: JsonSchemaNode[]): JsonSchemaNode {
  if (schemas.length === 0) return {};
  if (schemas.length === 1) return schemas[0]!;

  const allObjects = schemas.every(
    (s) => s.type === "object" && isPlainObject(s.properties)
  );
  if (allObjects) {
    const propBuckets = new Map<string, JsonSchemaNode[]>();
    const propCounts = new Map<string, number>();

    for (const s of schemas) {
      const props = s.properties as Record<string, JsonSchemaNode>;
      for (const [key, propSchema] of Object.entries(props)) {
        const bucket = propBuckets.get(key) ?? [];
        bucket.push(propSchema);
        propBuckets.set(key, bucket);
        propCounts.set(key, (propCounts.get(key) ?? 0) + 1);
      }
    }

    const mergedProps: Record<string, JsonSchemaNode> = {};
    const required: string[] = [];
    for (const [key, bucket] of propBuckets.entries()) {
      const missingCount = schemas.length - (propCounts.get(key) ?? 0);
      mergedProps[key] = mergeSchemas(bucket);
      if (missingCount === 0) {
        required.push(key);
      }
    }

    const result: JsonSchemaNode = {
      type: "object",
      properties: mergedProps,
    };
    if (required.length > 0) result.required = required;
    return result;
  }

  return mergePrimitiveSchemas(schemas);
}

function inferNodeSchema(value: unknown): JsonSchemaNode {
  if (value === null) return { type: "null" };
  if (typeof value === "boolean") return { type: "boolean" };
  if (typeof value === "number") {
    return { type: Number.isInteger(value) ? "integer" : "number" };
  }
  if (typeof value === "string") {
    const format = detectStringFormat(value);
    return format ? { type: "string", format } : { type: "string" };
  }
  if (Array.isArray(value)) {
    if (value.length === 0) {
      return { type: "array", items: {} };
    }
    const itemSchemas = value.map((item) => inferNodeSchema(item));
    return {
      type: "array",
      items: mergeSchemas(itemSchemas),
    };
  }
  if (isPlainObject(value)) {
    const properties: Record<string, JsonSchemaNode> = {};
    const required: string[] = [];
    for (const [key, val] of Object.entries(value)) {
      properties[key] = inferNodeSchema(val);
      required.push(key);
    }
    const out: JsonSchemaNode = {
      type: "object",
      properties,
    };
    if (required.length > 0) out.required = required;
    return out;
  }
  return {};
}

export function inferJsonSchema(value: unknown): JsonSchemaNode {
  return {
    $schema: "https://json-schema.org/draft/2020-12/schema",
    ...inferNodeSchema(value),
  };
}

export function jsonToSchemaString(
  input: string,
  options: { indent?: JsonIndent; jsonLines?: boolean } = {}
): ToolResult<string> {
  const { indent = 2, jsonLines = false } = options;
  const parsed = parseJsonInput(input, { jsonLines });
  if (!parsed.ok) return parsed;
  const schema = inferJsonSchema(parsed.data);
  return {
    ok: true,
    data: JSON.stringify(schema, null, indentValue(indent)),
  };
}
