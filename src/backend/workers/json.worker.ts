import {
  formatJson,
  jsonToCsv,
  jsonToSchemaString,
  runJsonTransform,
  type JsonIndent,
  type JsonParseMeta,
  type JsonTransformMeta,
  type JsonTransformOptions,
} from "@backend/processors/json";
import type { ToolResult } from "@backend/catalog/types";
import type { WorkerRequestMessage, WorkerResponseMessage } from "./createWorkerClient";

export type JsonWorkerSpec = {
  format: {
    payload: {
      input: string;
      indent?: JsonIndent;
      minify?: boolean;
      sortKeys?: boolean;
      jsonLines?: boolean;
    };
    result: ToolResult<string, JsonParseMeta>;
  };
  schema: {
    payload: { input: string; indent?: JsonIndent; jsonLines?: boolean };
    result: ToolResult<string>;
  };
  csv: {
    payload: { input: string; jsonLines?: boolean };
    result: ToolResult<string, { rows: number; columns: number }>;
  };
  transform: {
    payload: { input: string; options: JsonTransformOptions };
    result: ToolResult<string, JsonTransformMeta>;
  };
};

function post(msg: WorkerResponseMessage) {
  self.postMessage(msg);
}

self.addEventListener("message", (event: MessageEvent<WorkerRequestMessage>) => {
  const msg = event.data;
  if (!msg || msg.type !== "call") return;

  try {
    let value: unknown;
    if (msg.method === "format") {
      const p = msg.payload as JsonWorkerSpec["format"]["payload"];
      value = formatJson(p.input, {
        indent: p.indent,
        minify: p.minify,
        sortKeys: p.sortKeys,
        jsonLines: p.jsonLines,
      });
    } else if (msg.method === "schema") {
      const p = msg.payload as JsonWorkerSpec["schema"]["payload"];
      value = jsonToSchemaString(p.input, { indent: p.indent, jsonLines: p.jsonLines });
    } else if (msg.method === "csv") {
      const p = msg.payload as JsonWorkerSpec["csv"]["payload"];
      value = jsonToCsv(p.input, { jsonLines: p.jsonLines });
    } else if (msg.method === "transform") {
      const p = msg.payload as JsonWorkerSpec["transform"]["payload"];
      value = runJsonTransform(p.input, p.options);
    } else {
      post({
        type: "error",
        id: msg.id,
        error: { message: `Unknown method: ${msg.method}`, code: "unknown_method", name: "Error" },
      });
      return;
    }

    post({ type: "result", id: msg.id, value });
  } catch (err) {
    post({
      type: "error",
      id: msg.id,
      error: {
        message: err instanceof Error ? err.message : "Worker execution failed",
        code: "worker_exception",
        name: err instanceof Error ? err.name : "Error",
      },
    });
  }
});
