import type { ToolResult } from "@backend/catalog/types";
import { parseJsonPath } from "./jsonpath-parser";

type PathNode = { value: unknown; path: string };

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return v !== null && typeof v === "object" && !Array.isArray(v);
}

function collectDescendants(node: PathNode): PathNode[] {
  const out: PathNode[] = [node];
  const stack: PathNode[] = [node];
  while (stack.length > 0) {
    const cur = stack.pop()!;
    if (Array.isArray(cur.value)) {
      for (let idx = 0; idx < cur.value.length; idx += 1) {
        const child: PathNode = { value: cur.value[idx], path: `${cur.path}[${idx}]` };
        out.push(child);
        if (child.value !== null && typeof child.value === "object") stack.push(child);
      }
    } else if (isPlainObject(cur.value)) {
      for (const [k, v] of Object.entries(cur.value)) {
        const child: PathNode = { value: v, path: `${cur.path}.${k}` };
        out.push(child);
        if (v !== null && typeof v === "object") stack.push(child);
      }
    }
  }
  return out;
}

function resolveAtOperand(item: unknown, rawOperand: string): unknown {
  const trimmed = rawOperand.trim();
  if (trimmed === "@") return item;
  if (trimmed.startsWith("@")) {
    let current: unknown = item;
    const segments = trimmed
      .slice(1)
      .match(/\.([A-Za-z0-9_$-]+)|\[['"]([^'"]+)['"]\]|\[(\d+)\]/g);
    if (!segments) return undefined;
    for (const seg of segments) {
      if (seg.startsWith(".")) {
        current = isPlainObject(current) ? current[seg.slice(1)] : undefined;
      } else if (seg.startsWith("[")) {
        const inner = seg.slice(1, -1);
        if ((inner.startsWith("'") && inner.endsWith("'")) || (inner.startsWith('"') && inner.endsWith('"'))) {
          current = isPlainObject(current) ? current[inner.slice(1, -1)] : undefined;
        } else {
          current = Array.isArray(current) ? current[Number(inner)] : undefined;
        }
      }
    }
    return current;
  }
  if (trimmed === "true") return true;
  if (trimmed === "false") return false;
  if (trimmed === "null") return null;
  if ((trimmed.startsWith("'") && trimmed.endsWith("'")) || (trimmed.startsWith('"') && trimmed.endsWith('"'))) {
    return trimmed.slice(1, -1);
  }
  if (/^-?\d+(\.\d+)?$/.test(trimmed)) return Number(trimmed);
  return trimmed;
}

function evalSingleFilterClause(item: unknown, clause: string): ToolResult<boolean> {
  const trimmed = clause.trim();
  if (trimmed.startsWith("!")) {
    const inner = evalSingleFilterClause(item, trimmed.slice(1));
    return inner.ok ? { ok: true, data: !inner.data } : inner;
  }

  const regexMatch = /^(.+?)\s*=~\s*\/(.+)\/([gimsuy]*)$/.exec(trimmed);
  if (regexMatch?.[1] && regexMatch[2] !== undefined) {
    try {
      const re = new RegExp(regexMatch[2], regexMatch[3]);
      const val = resolveAtOperand(item, regexMatch[1]);
      return { ok: true, data: typeof val === "string" && re.test(val) };
    } catch {
      return {
        ok: false,
        error: { title: "Invalid filter regex", reason: `Malformed regular expression in filter: ${trimmed}`, action: "Check the /pattern/flags syntax inside the filter." },
      };
    }
  }

  const compMatch = /^(.+?)\s*(===|!==|==|!=|<=|>=|<|>)\s*(.+)$/.exec(trimmed);
  if (compMatch?.[1] && compMatch[2] && compMatch[3]) {
    const left = resolveAtOperand(item, compMatch[1]);
    const op = compMatch[2];
    const right = resolveAtOperand(item, compMatch[3]);
    if (op === "==" || op === "===") return { ok: true, data: left === right };
    if (op === "!=" || op === "!==") return { ok: true, data: left !== right };
    if ((typeof left === "number" && typeof right === "number") || (typeof left === "string" && typeof right === "string")) {
      if (op === "<") return { ok: true, data: left < right };
      if (op === "<=") return { ok: true, data: left <= right };
      if (op === ">") return { ok: true, data: left > right };
      if (op === ">=") return { ok: true, data: left >= right };
    }
    return { ok: true, data: false };
  }

  if (trimmed.startsWith("@")) {
    const val = resolveAtOperand(item, trimmed);
    return { ok: true, data: val !== undefined && val !== null && val !== false };
  }

  return {
    ok: false,
    error: { title: "Invalid filter predicate", reason: `Cannot evaluate predicate "${trimmed}".`, action: "Use expressions like @.price < 10 or @.active == true." },
  };
}

function evalFilterPredicate(item: unknown, expr: string): ToolResult<boolean> {
  for (const orPart of expr.split("||")) {
    let andAll = true;
    for (const clause of orPart.split("&&")) {
      const res = evalSingleFilterClause(item, clause);
      if (!res.ok) return res;
      if (!res.data) {
        andAll = false;
        break;
      }
    }
    if (andAll) return { ok: true, data: true };
  }
  return { ok: true, data: false };
}

export function evaluateJsonPath(
  data: unknown,
  expression: string
): ToolResult<{ matches: unknown[]; paths: string[] }, { count: number }> {
  const parsed = parseJsonPath(expression);
  if (!parsed.ok) return parsed;

  let nodes: PathNode[] = [{ value: data, path: "$" }];

  for (const step of parsed.data) {
    if (step.type === "root") continue;
    const nextNodes: PathNode[] = [];

    for (const node of nodes) {
      const targets = "recursive" in step && step.recursive ? collectDescendants(node) : [node];

      for (const target of targets) {
        if (step.type === "key") {
          if (isPlainObject(target.value) && Object.prototype.hasOwnProperty.call(target.value, step.key)) {
            nextNodes.push({ value: target.value[step.key], path: `${target.path}.${step.key}` });
          }
        } else if (step.type === "wildcard") {
          if (Array.isArray(target.value)) {
            target.value.forEach((v, idx) => nextNodes.push({ value: v, path: `${target.path}[${idx}]` }));
          } else if (isPlainObject(target.value)) {
            for (const [k, v] of Object.entries(target.value)) nextNodes.push({ value: v, path: `${target.path}.${k}` });
          }
        } else if (step.type === "index" && Array.isArray(target.value)) {
          const idx = step.index < 0 ? target.value.length + step.index : step.index;
          if (idx >= 0 && idx < target.value.length) nextNodes.push({ value: target.value[idx], path: `${target.path}[${idx}]` });
        } else if (step.type === "union") {
          for (const item of step.items) {
            if (typeof item === "number" && Array.isArray(target.value)) {
              const idx = item < 0 ? target.value.length + item : item;
              if (idx >= 0 && idx < target.value.length) nextNodes.push({ value: target.value[idx], path: `${target.path}[${idx}]` });
            } else if (typeof item === "string" && isPlainObject(target.value) && Object.prototype.hasOwnProperty.call(target.value, item)) {
              nextNodes.push({ value: target.value[item], path: `${target.path}.${item}` });
            }
          }
        } else if (step.type === "slice" && Array.isArray(target.value)) {
          const len = target.value.length;
          const s = step.step ?? 1;
          const norm = (n: number | undefined, fb: number) =>
            n === undefined ? fb : Math.max(0, Math.min(len, n < 0 ? len + n : n));
          const start = norm(step.start, s > 0 ? 0 : len - 1);
          const end = norm(step.end, s > 0 ? len : -1);
          for (let idx = start; s > 0 ? idx < end : idx > end; idx += s) {
            if (idx >= 0 && idx < len) nextNodes.push({ value: target.value[idx], path: `${target.path}[${idx}]` });
          }
        } else if (step.type === "filter") {
          const entries: Array<[string, unknown]> = Array.isArray(target.value)
            ? target.value.map((v, idx) => [`[${idx}]`, v])
            : isPlainObject(target.value)
              ? Object.entries(target.value).map(([k, v]) => [`.${k}`, v])
              : [];
          for (const [suffix, val] of entries) {
            const res = evalFilterPredicate(val, step.expr);
            if (!res.ok) return res;
            if (res.data) nextNodes.push({ value: val, path: `${target.path}${suffix}` });
          }
        }
      }
    }

    nodes = nextNodes;
  }

  return { ok: true, data: { matches: nodes.map((n) => n.value), paths: nodes.map((n) => n.path) }, meta: { count: nodes.length } };
}
