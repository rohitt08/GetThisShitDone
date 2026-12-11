import type { ToolResult } from "@backend/catalog/types";
import { formatSql, type SqlFormatOptions } from "@backend/processors/sql-formatter";
import type { WorkerRequestMessage, WorkerResponseMessage } from "./createWorkerClient";

export type SqlWorkerSpec = {
  format: {
    payload: { sql: string; options: SqlFormatOptions };
    result: ToolResult<string>;
  };
};

function post(msg: WorkerResponseMessage) {
  self.postMessage(msg);
}

self.addEventListener("message", (event: MessageEvent<WorkerRequestMessage>) => {
  const msg = event.data;
  if (!msg || msg.type !== "call") return;

  try {
    if (msg.method === "format") {
      const p = msg.payload as SqlWorkerSpec["format"]["payload"];
      post({ type: "result", id: msg.id, value: formatSql(p.sql, p.options) });
      return;
    }
    throw new Error(`Unknown SQL worker method: ${msg.method}`);
  } catch (err) {
    post({
      type: "error",
      id: msg.id,
      error: {
        message: err instanceof Error ? err.message : "SQL worker failure",
        code: "worker_exec_error",
        name: err instanceof Error ? err.name : "Error",
      },
    });
  }
});
