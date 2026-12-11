import { utf8ByteLength } from "@backend/files/clipboard";
import type { ToolResult } from "@backend/catalog/types";
import { createWorkerClient } from "@backend/workers/createWorkerClient";
import type { JsonWorkerSpec } from "@backend/workers/json.worker";
import { formatJson, type JsonIndent, type JsonParseMeta } from "./parse";
import { jsonToSchemaString } from "./schema";
import { jsonToCsv } from "./tabular";
import { runJsonTransform, type JsonTransformMeta, type JsonTransformOptions } from "./transform";

export const WORKER_THRESHOLD_BYTES = 100 * 1024;

let clientInstance: ReturnType<typeof createWorkerClient<JsonWorkerSpec>> | null = null;

function getJsonWorker() {
  if (!clientInstance) {
    clientInstance = createWorkerClient<JsonWorkerSpec>(
      () => new Worker(new URL("../../workers/json.worker.ts", import.meta.url), { type: "module" })
    );
  }
  return clientInstance;
}

function shouldOffload(input: string): boolean {
  return typeof Worker !== "undefined" && utf8ByteLength(input) >= WORKER_THRESHOLD_BYTES;
}

export async function formatJsonAsync(
  input: string,
  options: { indent?: JsonIndent; minify?: boolean; sortKeys?: boolean; jsonLines?: boolean } = {},
  signal?: AbortSignal
): Promise<ToolResult<string, JsonParseMeta>> {
  if (!shouldOffload(input)) return formatJson(input, options);
  return getJsonWorker().call("format", { input, ...options }, { signal, timeoutMs: 10000 });
}

export async function jsonToSchemaAsync(
  input: string,
  options: { indent?: JsonIndent; jsonLines?: boolean } = {},
  signal?: AbortSignal
): Promise<ToolResult<string>> {
  if (!shouldOffload(input)) return jsonToSchemaString(input, options);
  return getJsonWorker().call("schema", { input, ...options }, { signal, timeoutMs: 10000 });
}

export async function jsonToCsvAsync(
  input: string,
  options: { jsonLines?: boolean } = {},
  signal?: AbortSignal
): Promise<ToolResult<string, { rows: number; columns: number }>> {
  if (!shouldOffload(input)) return jsonToCsv(input, options);
  return getJsonWorker().call("csv", { input, ...options }, { signal, timeoutMs: 10000 });
}

export async function runJsonTransformAsync(
  input: string,
  options: JsonTransformOptions,
  signal?: AbortSignal
): Promise<ToolResult<string, JsonTransformMeta>> {
  if (!shouldOffload(input)) return runJsonTransform(input, options);
  return getJsonWorker().call("transform", { input, options }, { signal, timeoutMs: 10000 });
}
