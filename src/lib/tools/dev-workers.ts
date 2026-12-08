import { utf8ByteLength } from "@/lib/file/clipboard";
import type { ToolResult } from "@/lib/registry/types";
import { computeDiff, type DiffMode, type DiffResult } from "@/lib/tools/diff";
import { runRegexMatch, type RegexRunResult } from "@/lib/tools/regex";
import { formatSql, type SqlFormatOptions } from "@/lib/tools/sql-formatter";
import { createWorkerClient } from "@/workers/createWorkerClient";
import type { DiffWorkerSpec } from "@/workers/diff.worker";
import type { RegexWorkerSpec } from "@/workers/regex.worker";
import type { SqlWorkerSpec } from "@/workers/sql.worker";

const OFFLOAD_BYTES = 50 * 1024;

let sqlClient: ReturnType<typeof createWorkerClient<SqlWorkerSpec>> | null = null;
let regexClient: ReturnType<typeof createWorkerClient<RegexWorkerSpec>> | null = null;
let diffClient: ReturnType<typeof createWorkerClient<DiffWorkerSpec>> | null = null;

export async function formatSqlAsync(
  sql: string,
  options: SqlFormatOptions,
  signal?: AbortSignal
): Promise<ToolResult<string>> {
  if (typeof Worker === "undefined" || utf8ByteLength(sql) < OFFLOAD_BYTES) {
    return formatSql(sql, options);
  }
  sqlClient ??= createWorkerClient<SqlWorkerSpec>(
    () => new Worker(new URL("../../workers/sql.worker.ts", import.meta.url), { type: "module" })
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
    () => new Worker(new URL("../../workers/regex.worker.ts", import.meta.url), { type: "module" })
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
    () => new Worker(new URL("../../workers/diff.worker.ts", import.meta.url), { type: "module" })
  );
  return diffClient.call("diff", { left, right, ...options }, { signal, timeoutMs: 10000 });
}
