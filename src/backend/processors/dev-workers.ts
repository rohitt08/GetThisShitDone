import { utf8ByteLength } from "@backend/files/clipboard";
import type { ToolResult } from "@backend/catalog/types";
import { computeDiff, type DiffMode, type DiffResult } from "@backend/processors/diff";
import { computeAllHashes, type DigestResult } from "@backend/processors/hash";
import { runRegexMatch, type RegexRunResult } from "@backend/processors/regex";
import { formatSql, type SqlFormatOptions } from "@backend/processors/sql-formatter";
import { createWorkerClient } from "@backend/workers/createWorkerClient";
import type { DiffWorkerSpec } from "@backend/workers/diff.worker";
import type { HashWorkerSpec } from "@backend/workers/hash.worker";
import type { RegexWorkerSpec } from "@backend/workers/regex.worker";
import type { SqlWorkerSpec } from "@backend/workers/sql.worker";

const OFFLOAD_BYTES = 50 * 1024;

let sqlClient: ReturnType<typeof createWorkerClient<SqlWorkerSpec>> | null = null;
let regexClient: ReturnType<typeof createWorkerClient<RegexWorkerSpec>> | null = null;
let diffClient: ReturnType<typeof createWorkerClient<DiffWorkerSpec>> | null = null;
let hashClient: ReturnType<typeof createWorkerClient<HashWorkerSpec>> | null = null;

export async function formatSqlAsync(
  sql: string,
  options: SqlFormatOptions,
  signal?: AbortSignal
): Promise<ToolResult<string>> {
  if (typeof Worker === "undefined" || utf8ByteLength(sql) < OFFLOAD_BYTES) {
    return formatSql(sql, options);
  }
  sqlClient ??= createWorkerClient<SqlWorkerSpec>(
    () => new Worker(new URL("../workers/sql.worker.ts", import.meta.url), { type: "module" })
  );
  return sqlClient.call("format", { sql, options }, { signal, timeoutMs: 8000 });
}

export async function runRegexAsync(
  pattern: string,
  flags: string,
  text: string,
  replacement: string | undefined,
  signal?: AbortSignal
): Promise<ToolResult<RegexRunResult>> {
  if (typeof Worker === "undefined" || (utf8ByteLength(text) < OFFLOAD_BYTES && pattern.length < 60)) {
    return runRegexMatch(pattern, flags, text, replacement);
  }
  regexClient ??= createWorkerClient<RegexWorkerSpec>(
    () => new Worker(new URL("../workers/regex.worker.ts", import.meta.url), { type: "module" })
  );
  return regexClient.call(
    "match",
    { pattern, flags, text, replacement },
    { signal, hardCancel: true, timeoutMs: 2500 }
  );
}

export async function computeDiffAsync(
  left: string,
  right: string,
  options: { mode?: DiffMode; ignoreWhitespace?: boolean; ignoreCase?: boolean } = {},
  signal?: AbortSignal
): Promise<ToolResult<DiffResult>> {
  if (typeof Worker === "undefined" || utf8ByteLength(left) + utf8ByteLength(right) < OFFLOAD_BYTES) {
    return computeDiff(left, right, options);
  }
  diffClient ??= createWorkerClient<DiffWorkerSpec>(
    () => new Worker(new URL("../workers/diff.worker.ts", import.meta.url), { type: "module" })
  );
  return diffClient.call("diff", { left, right, ...options }, { signal, timeoutMs: 10000 });
}

export async function computeAllHashesAsync(
  bytes: Uint8Array,
  signal?: AbortSignal
): Promise<ToolResult<DigestResult>> {
  if (typeof Worker === "undefined" || bytes.byteLength < OFFLOAD_BYTES) {
    return computeAllHashes(bytes);
  }
  hashClient ??= createWorkerClient<HashWorkerSpec>(
    () => new Worker(new URL("../workers/hash.worker.ts", import.meta.url), { type: "module" })
  );
  const copy = new Uint8Array(new ArrayBuffer(bytes.byteLength));
  copy.set(bytes);
  return hashClient.call("digest", { buffer: copy.buffer }, { signal, timeoutMs: 20000 });
}
