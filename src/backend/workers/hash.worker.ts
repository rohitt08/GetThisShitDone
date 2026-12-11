import type { ToolResult } from "@backend/catalog/types";
import { computeAllHashes, type DigestResult } from "@backend/processors/hash";
import type { WorkerRequestMessage, WorkerResponseMessage } from "./createWorkerClient";

export type HashWorkerSpec = {
  digest: {
    payload: { buffer: ArrayBuffer };
    result: ToolResult<DigestResult>;
  };
};

self.addEventListener("message", async (event: MessageEvent<WorkerRequestMessage>) => {
  const msg = event.data;
  if (!msg || msg.type !== "call") return;
  try {
    if (msg.method === "digest") {
      const p = msg.payload as HashWorkerSpec["digest"]["payload"];
      const res = await computeAllHashes(new Uint8Array(p.buffer));
      const reply: WorkerResponseMessage = { type: "result", id: msg.id, value: res };
      self.postMessage(reply);
      return;
    }
    throw new Error(`Unknown hash worker method: ${msg.method}`);
  } catch (err) {
    const reply: WorkerResponseMessage = {
      type: "error",
      id: msg.id,
      error: {
        message: err instanceof Error ? err.message : "Hash worker error",
        code: "worker_exec_error",
        name: err instanceof Error ? err.name : "Error",
      },
    };
    self.postMessage(reply);
  }
});
