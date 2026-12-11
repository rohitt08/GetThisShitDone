import type { ToolResult } from "@backend/catalog/types";
import { runRegexMatch, type RegexRunResult } from "@backend/processors/regex";
import type { WorkerRequestMessage, WorkerResponseMessage } from "./createWorkerClient";

export type RegexWorkerSpec = {
  match: {
    payload: { pattern: string; flags: string; text: string; replacement?: string };
    result: ToolResult<RegexRunResult>;
  };
};

function post(msg: WorkerResponseMessage) {
  self.postMessage(msg);
}

self.addEventListener("message", (event: MessageEvent<WorkerRequestMessage>) => {
  const msg = event.data;
  if (!msg || msg.type !== "call") return;

  try {
    if (msg.method === "match") {
      const p = msg.payload as RegexWorkerSpec["match"]["payload"];
      post({
        type: "result",
        id: msg.id,
        value: runRegexMatch(p.pattern, p.flags, p.text, p.replacement),
      });
      return;
    }
    throw new Error(`Unknown regex worker method: ${msg.method}`);
  } catch (err) {
    post({
      type: "error",
      id: msg.id,
      error: {
        message: err instanceof Error ? err.message : "Regex worker failure",
        code: "worker_exec_error",
        name: err instanceof Error ? err.name : "Error",
      },
    });
  }
});
