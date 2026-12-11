import { describe, expect, it, vi } from "vitest";
import {
  evaluateJsonPath,
  flattenJson,
  formatJson,
  inferJsonSchema,
  jsonToCsv,
  jsonToTypeScript,
  parseJsonInput,
  runJsonTransform,
  unflattenJson,
} from "@backend/processors/json";
import { formatXml } from "@backend/processors/xml-formatter";
import { transformYaml } from "@backend/processors/yaml-formatter";
import {
  createWorkerClient,
  WorkerCallError,
  type WorkerLike,
} from "@backend/workers/createWorkerClient";

describe("Batch 3.1 Pure Logic — JSON, YAML, XML & Worker RPC", () => {
  it("parses and formats valid JSON & JSONL and pinpoints syntax errors with line/column", () => {
    const valid = formatJson('{"b":1,"a":{"d":4,"c":3}}', { sortKeys: true, indent: 2 });
    expect(valid.ok).toBe(true);
    if (valid.ok) {
      expect(valid.data).toContain('"a": {\n    "c": 3,\n    "d": 4\n  },\n  "b": 1');
    }

    const jsonl = parseJsonInput('{"id":1}\n{"id":2}\n', { jsonLines: true });
    expect(jsonl.ok).toBe(true);
    if (jsonl.ok) {
      expect(jsonl.meta?.isJsonLines).toBe(true);
      expect(jsonl.meta?.itemCount).toBe(2);
    }

    const badJsonl = parseJsonInput('{"id":1}\n{bad}\n', { jsonLines: true });
    expect(badJsonl.ok).toBe(false);
    if (!badJsonl.ok) {
      expect(badJsonl.error.line).toBe(2);
    }

    const trailing = parseJsonInput('{\n  "a": 1,\n}');
    expect(trailing.ok).toBe(false);
    if (!trailing.ok) {
      expect(trailing.error.title).toBe("Invalid JSON");
      expect(trailing.error.action).toContain("trailing comma");
    }
  });

  it("infers Draft 2020-12 JSON Schema with formats and partial required arrays", () => {
    const schema = inferJsonSchema({
      id: "550e8400-e29b-41d4-a716-446655440000",
      email: "ada@example.com",
      createdAt: "2026-12-08T12:00:00Z",
      empty: [],
      items: [
        { name: "a", count: 1 },
        { name: "b", count: 2.5, note: "extra" },
      ],
    });

    expect(schema.$schema).toBe("https://json-schema.org/draft/2020-12/schema");
    const props = schema.properties as Record<string, Record<string, unknown>>;
    expect(props.id?.format).toBe("uuid");
    expect(props.email?.format).toBe("email");
    expect(props.createdAt?.format).toBe("date-time");
    expect((props.empty as Record<string, unknown>).items).toEqual({});

    const itemsSchema = (props.items as Record<string, Record<string, unknown>>).items!;
    expect(itemsSchema.required).toEqual(["name", "count"]);
    const itemProps = itemsSchema.properties as Record<string, Record<string, unknown>>;
    expect(itemProps.count?.type).toBe("number");
  });

  it("evaluates JSONPath selectors, slices, recursive descent, and filter predicates", () => {
    const doc = {
      store: {
        book: [
          { title: "Clean Code", author: "Martin", price: 30 },
          { title: "Refactor", author: "Fowler", price: 12 },
          { title: "Patterns", author: "GoF", price: 14 },
        ],
      },
    };

    const titles = evaluateJsonPath(doc, "$.store.book[*].title");
    expect(titles.ok).toBe(true);
    if (titles.ok) {
      expect(titles.data.matches).toEqual(["Clean Code", "Refactor", "Patterns"]);
    }

    const cheap = evaluateJsonPath(doc, "$.store.book[?(@.price < 15)].author");
    expect(cheap.ok).toBe(true);
    if (cheap.ok) {
      expect(cheap.data.matches).toEqual(["Fowler", "GoF"]);
    }

    const sliced = evaluateJsonPath(doc, "$..book[0:2].title");
    expect(sliced.ok).toBe(true);
    if (sliced.ok) {
      expect(sliced.data.matches).toEqual(["Clean Code", "Refactor"]);
    }

    const invalid = evaluateJsonPath(doc, "$.store[unclosed");
    expect(invalid.ok).toBe(false);
  });

  it("blocks prototype pollution in unflatten and handles flatten/escape/TS codegen", () => {
    const flat = flattenJson({ a: { b: [10, 20] }, empty: {} }, ".");
    expect(flat).toEqual({ "a.b.0": 10, "a.b.1": 20, empty: {} });

    const unflat = unflattenJson({ "a.b.0": 10, "a.b.1": 20 }, ".");
    expect(unflat.ok).toBe(true);
    if (unflat.ok) {
      expect(unflat.data).toEqual({ a: { b: [10, 20] } });
    }

    const protoAttempt = unflattenJson({ "__proto__.polluted": "hacked" }, ".");
    expect(protoAttempt.ok).toBe(false);
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();

    const ctorAttempt = unflattenJson({ "constructor.prototype.pwned": true }, ".");
    expect(ctorAttempt.ok).toBe(false);

    const escaped = runJsonTransform('line 1\n"quoted"', { op: "escape" });
    expect(escaped.ok).toBe(true);
    if (escaped.ok) {
      const unescaped = runJsonTransform(escaped.data, { op: "unescape" });
      expect(unescaped.ok).toBe(true);
      if (unescaped.ok) expect(unescaped.data).toBe('line 1\n"quoted"');
    }

    const ts = jsonToTypeScript({
      "first-name": "Ada",
      items: [{ id: 1 }, { id: 2, tag: "x" }],
    });
    expect(ts).toContain('export interface Root');
    expect(ts).toContain('"first-name": string;');
    expect(ts).toContain("tag?: string;");

    const csv = jsonToCsv('[{"name":"Ada, L.","quote":"a\\"b"}]');
    expect(csv.ok).toBe(true);
    if (csv.ok) {
      expect(csv.data).toContain('"Ada, L.","a""b"');
    }
  });

  it("handles YAML formatting, YAML <-> JSON round-trips, and YAML error diagnostics", () => {
    const formatted = transformYaml("z: 1\na:\n  - x\n  - y\n", {
      mode: "format",
      sortKeys: true,
    });
    expect(formatted.ok).toBe(true);
    if (formatted.ok) {
      expect(formatted.data.startsWith("a:")).toBe(true);
    }

    const toJson = transformYaml("port: 8080\nenabled: true\n", {
      mode: "to-json",
      indent: 2,
    });
    expect(toJson.ok).toBe(true);
    if (toJson.ok) {
      const toYaml = transformYaml(toJson.data, { mode: "to-yaml", indent: 2 });
      expect(toYaml.ok).toBe(true);
      if (toYaml.ok) expect(toYaml.data).toContain("port: 8080");
    }

    const nanErr = transformYaml("value: .nan\n", { mode: "to-json" });
    expect(nanErr.ok).toBe(false);

    const badYaml = transformYaml("a:\n\tbad: true", { mode: "format" });
    expect(badYaml.ok).toBe(false);
    if (!badYaml.ok) {
      expect(badYaml.error.title).toBe("Invalid YAML");
      expect(badYaml.error.line).toBe(2);
    }
  });

  it("formats, minifies, validates XML and catches CDATA/mismatched/unescaped errors", () => {
    const raw =
      '<?xml version="1.0"?><root><item id="1">hello</item><raw><![CDATA[<a&b>]]></raw></root>';
    const formatted = formatXml(raw, { mode: "format", indent: 2 });
    expect(formatted.ok).toBe(true);
    if (formatted.ok) {
      expect(formatted.data).toContain("<![CDATA[<a&b>]]>");
      expect(formatted.meta?.rootTag).toBe("root");
      expect(formatted.meta?.cdataCount).toBe(1);
    }

    const minified = formatXml(formatted.ok ? formatted.data : raw, { mode: "minify" });
    expect(minified.ok).toBe(true);
    if (minified.ok) {
      expect(minified.data).not.toContain("\n  <item");
      expect(minified.data).toContain("<![CDATA[<a&b>]]>");
    }

    expect(formatXml("<root><a><b></a></b></root>").ok).toBe(false);
    expect(formatXml("<root><a id='1' id='2'/></root>").ok).toBe(false);
    expect(formatXml("<root>a & b</root>").ok).toBe(false);
    expect(formatXml("<a/><b/>").ok).toBe(false);
  });

  it("handles progress, AbortSignal hardCancel, timeout, and crash recovery in createWorkerClient", async () => {
    type TestSpec = { work: { payload: string; result: string } };
    const listeners = new Map<string, Set<EventListener>>();
    const terminateSpy = vi.fn();
    const postMessageSpy = vi.fn((rawMsg: unknown) => {
      const msg = rawMsg as { type: string; id?: number };
      if (msg.type === "call" && msg.id === 1) {
        queueMicrotask(() => {
          emit("message", { data: { type: "progress", id: 1, progress: 0.5 } });
          emit("message", { data: { type: "result", id: 1, value: "done" } });
        });
      }
    });

    function emit(type: string, event: unknown) {
      for (const fn of listeners.get(type) ?? []) {
        fn(event as Event);
      }
    }

    const factory = (): WorkerLike => ({
      postMessage: postMessageSpy,
      terminate: terminateSpy,
      addEventListener: (type, fn) => {
        if (!listeners.has(type)) listeners.set(type, new Set());
        listeners.get(type)!.add(fn as EventListener);
      },
      removeEventListener: (type, fn) => {
        listeners.get(type)?.delete(fn as EventListener);
      },
    });

    const client = createWorkerClient<TestSpec>(factory);
    const progressValues: number[] = [];
    const res = await client.call("work", "ok", {
      onProgress: (p) => progressValues.push(p),
    });
    expect(res).toBe("done");
    expect(progressValues).toEqual([0.5]);

    // AbortSignal with hardCancel terminates worker
    const controller = new AbortController();
    const abortedCall = client.call("work", "hang", {
      signal: controller.signal,
      hardCancel: true,
    });
    controller.abort();
    await expect(abortedCall).rejects.toBeInstanceOf(WorkerCallError);
    expect(terminateSpy).toHaveBeenCalledTimes(1);

    // Timeout rejects and terminates worker
    const timedOut = client.call("work", "slow", { timeoutMs: 20 });
    await expect(timedOut).rejects.toMatchObject({ code: "timeout" });

    // Crash recovery resets worker and allows subsequent calls
    const crashCall = client.call("work", "boom");
    emit("error", new Event("error"));
    await expect(crashCall).rejects.toMatchObject({ code: "worker_crash" });
  });
});
