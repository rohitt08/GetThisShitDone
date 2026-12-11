import type { ToolResult } from "@backend/catalog/types";

type Token =
  | { type: "num"; value: number }
  | { type: "ident"; name: string }
  | { type: "op"; op: string }
  | { type: "paren"; val: "(" | ")" }
  | { type: "comma" };

function tokenizeMath(expr: string): ToolResult<Token[]> {
  const tokens: Token[] = [];
  let i = 0;
  while (i < expr.length) {
    const ch = expr[i]!;
    if (/\s/.test(ch)) { i += 1; continue; }
    if (/[0-9.]/.test(ch)) {
      let numStr = "";
      while (i < expr.length && /[0-9.eE]/.test(expr[i]!)) {
        if ((expr[i] === "e" || expr[i] === "E") && (expr[i + 1] === "+" || expr[i + 1] === "-")) {
          numStr += expr[i]! + expr[i + 1]!;
          i += 2;
        } else {
          numStr += expr[i]!;
          i += 1;
        }
      }
      const n = Number(numStr);
      if (!Number.isFinite(n)) {
        return { ok: false, error: { title: "Invalid number", reason: `"${numStr}" could not be parsed.`, action: "Check decimal points or scientific notation." } };
      }
      tokens.push({ type: "num", value: n });
      continue;
    }
    if (/[a-zA-Z_]/.test(ch)) {
      let name = "";
      while (i < expr.length && /[a-zA-Z0-9_]/.test(expr[i]!)) { name += expr[i]!; i += 1; }
      tokens.push({ type: "ident", name: name.toLowerCase() });
      continue;
    }
    if (ch === "(" || ch === ")") { tokens.push({ type: "paren", val: ch }); i += 1; continue; }
    if (ch === ",") { tokens.push({ type: "comma" }); i += 1; continue; }
    if ("+-*/^%!".includes(ch)) { tokens.push({ type: "op", op: ch }); i += 1; continue; }
    return { ok: false, error: { title: "Unexpected token", reason: `Character '${ch}' is not supported.`, action: "Use numbers, operators (+ - * / ^ %), or math functions." } };
  }
  return { ok: true, data: tokens };
}

function factorialInt(n: number): number {
  if (n < 0 || !Number.isInteger(n) || n > 170) throw new Error("Factorial requires integer 0–170");
  let acc = 1;
  for (let k = 2; k <= n; k++) acc *= k;
  return acc;
}

export function evaluateMathExpression(
  rawExpr: string,
  angleMode: "deg" | "rad" = "deg",
  lastAnswer = 0
): ToolResult<number> {
  if (!rawExpr.trim()) {
    return { ok: false, error: { title: "Empty expression", reason: "Enter a mathematical expression.", action: "Example: sin(45) * sqrt(2) + 2^3" } };
  }
  const tokRes = tokenizeMath(rawExpr);
  if (!tokRes.ok) return tokRes;
  const tokens = tokRes.data;
  let pos = 0;

  const peek = () => tokens[pos];
  const consume = () => tokens[pos++];

  const toRad = (x: number) => (angleMode === "deg" ? (x * Math.PI) / 180 : x);
  const fromRad = (x: number) => (angleMode === "deg" ? (x * 180) / Math.PI : x);

  const parsePrimary = (): number => {
    const t = peek();
    if (!t) throw new Error("Unexpected end of expression");
    if (t.type === "num") { consume(); return t.value; }
    if (t.type === "paren" && t.val === "(") {
      consume();
      const val = parseExpr();
      const closing = consume();
      if (!closing || closing.type !== "paren" || closing.val !== ")") {
        throw new Error("Missing closing parenthesis ')'");
      }
      return val;
    }
    if (t.type === "ident") {
      consume();
      if (t.name === "pi") return Math.PI;
      if (t.name === "e") return Math.E;
      if (t.name === "ans") return lastAnswer;
      const next = peek();
      if (next?.type === "paren" && next.val === "(") {
        consume();
        const args: number[] = [parseExpr()];
        while (peek()?.type === "comma") { consume(); args.push(parseExpr()); }
        const close = consume();
        if (!close || close.type !== "paren" || close.val !== ")") throw new Error(`Missing ')' after ${t.name}`);
        const a = args[0] ?? 0;
        switch (t.name) {
          case "sin": return Math.sin(toRad(a));
          case "cos": return Math.cos(toRad(a));
          case "tan": return Math.tan(toRad(a));
          case "asin": return fromRad(Math.asin(a));
          case "acos": return fromRad(Math.acos(a));
          case "atan": return fromRad(Math.atan(a));
          case "sqrt": return Math.sqrt(a);
          case "cbrt": return Math.cbrt(a);
          case "abs": return Math.abs(a);
          case "ln": return Math.log(a);
          case "log": case "log10": return Math.log10(a);
          case "log2": return Math.log2(a);
          case "exp": return Math.exp(a);
          case "floor": return Math.floor(a);
          case "ceil": return Math.ceil(a);
          case "round": return Math.round(a);
          case "pow": return Math.pow(a, args[1] ?? 1);
          case "max": return Math.max(...args);
          case "min": return Math.min(...args);
          default: throw new Error(`Unknown function "${t.name}"`);
        }
      }
      throw new Error(`Unknown symbol "${t.name}"`);
    }
    throw new Error("Expected number, constant, or '('");
  };

  const parsePostfix = (): number => {
    let val = parsePrimary();
    while (peek()?.type === "op" && (peek() as { type: "op"; op: string }).op === "!") {
      consume();
      val = factorialInt(val);
    }
    return val;
  };

  const parseUnary = (): number => {
    const t = peek();
    if (t?.type === "op" && (t.op === "-" || t.op === "+")) {
      consume();
      const v = parseUnary();
      return t.op === "-" ? -v : v;
    }
    return parsePostfix();
  };

  const parsePower = (): number => {
    const left = parseUnary();
    const t = peek();
    if (t?.type === "op" && t.op === "^") {
      consume();
      return Math.pow(left, parsePower());
    }
    return left;
  };

  const parseTerm = (): number => {
    let val = parsePower();
    while (peek()?.type === "op" && "*/%".includes((peek() as { type: "op"; op: string }).op)) {
      const op = (consume() as { type: "op"; op: string }).op;
      const right = parsePower();
      if (op === "*") val *= right;
      else if (op === "/") val /= right;
      else val %= right;
    }
    return val;
  };

  const parseExpr = (): number => {
    let val = parseTerm();
    while (peek()?.type === "op" && "+-".includes((peek() as { type: "op"; op: string }).op)) {
      const op = (consume() as { type: "op"; op: string }).op;
      const right = parseTerm();
      val = op === "+" ? val + right : val - right;
    }
    return val;
  };

  try {
    const result = parseExpr();
    if (pos < tokens.length) throw new Error("Unexpected trailing tokens");
    if (!Number.isFinite(result)) throw new Error("Result is infinite or undefined");
    return { ok: true, data: result, meta: { statusNote: `= ${result}` } };
  } catch (err) {
    return {
      ok: false,
      error: { title: "Math evaluation error", reason: err instanceof Error ? err.message : "Invalid expression.", action: "Check parentheses and syntax." },
    };
  }
}
