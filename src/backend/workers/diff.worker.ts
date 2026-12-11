import type { ToolResult } from "@backend/catalog/types";
import { computeDiff, type DiffMode, type DiffResult } from "@backend/processors/diff";
import type { WorkerRequestMessage, WorkerResponseMessage } from "./createWorkerClient";

export type DiffWorkerSpec = {
  diff: {
    payload: {
      left: string;
      right: string;
      mode?: DiffMode;
      ignoreWhitespace?: boolean;
      ignoreCase?: boolean;
    };
    result: ToolResult<DiffResult>;
  };
};

function post(msg: WorkerResponseMessage) {
  self.postMessage(msg);
}

self.addEventListener("message", (event: MessageEvent<WorkerRequestMessage>) => {
  const msg = event.data;
  if (!msg || msg.type !== "call") return;

  try {
    if (msg.method === "diff") {
      const p = msg.payload as DiffWorkerSpec["diff"]["payload"];
      post({
        type: "result",
        id: msg.id,
        value: computeDiff(p.left, p.right, {
          mode: p.mode,
          ignoreWhitespace: p.ignoreWhitespace,
          ignoreCase: p.ignoreCase,
        }),
      });
      return;
    }
    throw new Error(`Unknown diff worker method: ${msg.method}`);
  } catch (err) {
    post({
      type: "error",
      id: msg.id,
      error: {
        message: err instanceof Error ? err.message : "Diff worker failure",
        code: "worker_exec_error",
        name: err instanceof Error ? err.name : "Error",
      },
    });
  }
});
