import type { ToolResult } from "@/lib/registry/types";

export type CodeLang = "html" | "css";
export type CodeOp = "format" | "minify";

const VOID_HTML_TAGS = new Set([
  "area",
  "base",
  "br",
  "col",
  "embed",
  "hr",
  "img",
  "input",
  "link",
  "meta",
  "param",
  "source",
  "track",
  "wbr",
]);

const RAW_TEXT_TAGS = new Set(["script", "style", "pre", "textarea"]);

function makeIndent(level: number, size: number | "tab"): string {
  if (size === "tab") return "\t".repeat(level);
  return " ".repeat(level * size);
}

export function formatHtml(source: string, indentSize: 2 | 4 | "tab" = 2): ToolResult<string> {
  const trimmed = source.trim();
  if (!trimmed) {
    return {
      ok: false,
      error: {
        title: "Empty HTML",
        reason: "Paste or load HTML markup to format.",
        action: "Enter HTML tags or click Sample to load an example.",
      },
    };
  }

  const tokens: Array<{ type: "comment" | "doctype" | "raw" | "open" | "close" | "self" | "text"; value: string; tag?: string }> = [];
  let i = 0;

  while (i < trimmed.length) {
    const lt = trimmed.indexOf("<", i);
    if (lt === -1) {
      const text = trimmed.slice(i);
      if (text.trim()) tokens.push({ type: "text", value: text.trim().replace(/\s+/g, " ") });
      break;
    }

    if (lt > i) {
      const text = trimmed.slice(i, lt);
      if (text.trim()) tokens.push({ type: "text", value: text.trim().replace(/\s+/g, " ") });
    }

    if (trimmed.startsWith("<!--", lt)) {
      const end = trimmed.indexOf("-->", lt + 4);
      if (end === -1) {
        return {
          ok: false,
          error: {
            title: "Unclosed HTML comment",
            reason: "Found <!-- without matching --> closing delimiter.",
            action: "Close the HTML comment with -->.",
          },
        };
      }
      tokens.push({ type: "comment", value: trimmed.slice(lt, end + 3) });
      i = end + 3;
      continue;
    }

    if (trimmed.slice(lt, lt + 9).toUpperCase() === "<!DOCTYPE") {
      const gt = trimmed.indexOf(">", lt);
      if (gt === -1) {
        return {
          ok: false,
          error: { title: "Malformed DOCTYPE", reason: "Missing closing > on DOCTYPE.", action: "Add > to close the declaration." },
        };
      }
      tokens.push({ type: "doctype", value: trimmed.slice(lt, gt + 1) });
      i = gt + 1;
      continue;
    }

    let gt = -1;
    let quote: string | null = null;
    for (let k = lt + 1; k < trimmed.length; k++) {
      const ch = trimmed[k]!;
      if (quote) {
        if (ch === quote) quote = null;
      } else if (ch === '"' || ch === "'") {
        quote = ch;
      } else if (ch === ">") {
        gt = k;
        break;
      }
    }

    if (gt === -1) {
      return {
        ok: false,
        error: {
          title: "Unclosed HTML tag",
          reason: `Tag starting near "${trimmed.slice(lt, lt + 24)}" is missing a closing '>'.`,
          action: "Close the tag with '>'.",
        },
      };
    }

    const rawTag = trimmed.slice(lt, gt + 1);
    const isClose = rawTag.startsWith("</");
    const nameMatch = /^<\/?\s*([a-zA-Z0-9:-]+)/.exec(rawTag);
    const tagName = nameMatch ? nameMatch[1]!.toLowerCase() : "";

    if (!isClose && RAW_TEXT_TAGS.has(tagName) && !rawTag.endsWith("/>")) {
      const closeRe = new RegExp(`</${tagName}\\s*>`, "i");
      const closeMatch = closeRe.exec(trimmed.slice(gt + 1));
      if (closeMatch) {
        const endIdx = gt + 1 + closeMatch.index + closeMatch[0].length;
        tokens.push({ type: "raw", value: trimmed.slice(lt, endIdx), tag: tagName });
        i = endIdx;
        continue;
      }
    }

    if (isClose) {
      tokens.push({ type: "close", value: rawTag, tag: tagName });
    } else if (rawTag.endsWith("/>") || VOID_HTML_TAGS.has(tagName)) {
      tokens.push({ type: "self", value: rawTag, tag: tagName });
    } else {
      tokens.push({ type: "open", value: rawTag, tag: tagName });
    }
    i = gt + 1;
  }

  const lines: string[] = [];
  let depth = 0;

  for (let idx = 0; idx < tokens.length; idx++) {
    const tok = tokens[idx]!;
    if (tok.type === "close") {
      depth = Math.max(0, depth - 1);
      lines.push(`${makeIndent(depth, indentSize)}${tok.value}`);
    } else if (tok.type === "open") {
      const next = tokens[idx + 1];
      const afterNext = tokens[idx + 2];
      if (
        next?.type === "text" &&
        afterNext?.type === "close" &&
        afterNext.tag === tok.tag &&
        next.value.length <= 72
      ) {
        lines.push(`${makeIndent(depth, indentSize)}${tok.value}${next.value}${afterNext.value}`);
        idx += 2;
        continue;
      }
      lines.push(`${makeIndent(depth, indentSize)}${tok.value}`);
      depth += 1;
    } else {
      lines.push(`${makeIndent(depth, indentSize)}${tok.value}`);
    }
  }

  return {
    ok: true,
    data: lines.join("\n"),
    meta: { statusNote: `Formatted ${tokens.length} HTML tokens` },
  };
}

export function minifyHtml(source: string): ToolResult<string> {
  const trimmed = source.trim();
  if (!trimmed) {
    return {
      ok: false,
      error: {
        title: "Empty HTML",
        reason: "Paste HTML markup to minify.",
        action: "Provide HTML content or click Sample.",
      },
    };
  }

  const preserved: string[] = [];
  const placeholderText = trimmed.replace(
    /<(pre|textarea|script|style)\b[^>]*>[\s\S]*?<\/\1>/gi,
    (match) => {
      const id = preserved.length;
      preserved.push(match);
      return `__UNIKIT_RAW_${id}__`;
    }
  );

  const stripped = placeholderText
    .replace(/<!--(?!\[if)[\s\S]*?-->/g, "")
    .replace(/>\s+</g, "><")
    .replace(/\s{2,}/g, " ")
    .trim();

  const restored = stripped.replace(/__UNIKIT_RAW_(\d+)__/g, (_, num: string) => {
    const block = preserved[Number(num)] ?? "";
    return block.startsWith("<style")
      ? block.replace(/>\s*([\s\S]*?)\s*</, (_m, inner: string) => {
          const min = minifyCss(inner);
          return `>${min.ok ? min.data : inner.trim()}<`;
        })
      : block;
  });

  return {
    ok: true,
    data: restored,
    meta: { statusNote: `Minified HTML (${trimmed.length} -> ${restored.length} chars)` },
  };
}

export function formatCss(source: string, indentSize: 2 | 4 | "tab" = 2): ToolResult<string> {
  const trimmed = source.trim();
  if (!trimmed) {
    return {
      ok: false,
      error: {
        title: "Empty CSS",
        reason: "Paste a CSS stylesheet to format.",
        action: "Provide CSS rules or click Sample.",
      },
    };
  }

  let out = "";
  let level = 0;
  let i = 0;
  let quote: string | null = null;
  let parenDepth = 0;

  const pushIndent = (lvl: number) => makeIndent(lvl, indentSize);

  while (i < trimmed.length) {
    const ch = trimmed[i]!;
    const next = trimmed[i + 1] ?? "";

    if (quote) {
      out += ch;
      if (ch === "\\" && i + 1 < trimmed.length) {
        out += next;
        i += 2;
        continue;
      }
      if (ch === quote) quote = null;
      i += 1;
      continue;
    }

    if (ch === "/" && next === "*") {
      const end = trimmed.indexOf("*/", i + 2);
      if (end === -1) {
        return {
          ok: false,
          error: { title: "Unclosed CSS comment", reason: "Missing closing */ on comment block.", action: "Add */ to close the comment." },
        };
      }
      const comment = trimmed.slice(i, end + 2).trim();
      out = out.trimEnd() + (out ? "\n" : "") + pushIndent(level) + comment + "\n" + pushIndent(level);
      i = end + 2;
      continue;
    }

    if (ch === '"' || ch === "'") {
      quote = ch;
      out += ch;
      i += 1;
      continue;
    }

    if (ch === "(") parenDepth += 1;
    if (ch === ")" && parenDepth > 0) parenDepth -= 1;

    if (parenDepth === 0 && ch === "{") {
      level += 1;
      out = out.replace(/\s+$/, "") + " {\n" + pushIndent(level);
      i += 1;
      while (i < trimmed.length && /\s/.test(trimmed[i]!)) i += 1;
      continue;
    }

    if (parenDepth === 0 && ch === "}") {
      level -= 1;
      if (level < 0) {
        return {
          ok: false,
          error: { title: "Unmatched CSS brace", reason: "Found unexpected closing '}'.", action: "Remove extra '}' or balance braces." },
        };
      }
      out = out.replace(/\s+$/, "");
      if (!out.endsWith("{")) out += "\n";
      out += pushIndent(level) + "}";
      i += 1;
      while (i < trimmed.length && /\s/.test(trimmed[i]!)) i += 1;
      if (i < trimmed.length) {
        out += "\n" + (level === 0 ? "\n" : "") + pushIndent(level);
      }
      continue;
    }

    if (parenDepth === 0 && ch === ";") {
      out = out.replace(/\s+$/, "") + ";";
      i += 1;
      while (i < trimmed.length && /\s/.test(trimmed[i]!)) i += 1;
      if (i < trimmed.length && trimmed[i] !== "}") {
        out += "\n" + pushIndent(level);
      }
      continue;
    }

    if (parenDepth === 0 && ch === ":" && level > 0 && !trimmed.slice(i).match(/^:(?:hover|focus|active|before|after|first|last|nth|not|is|where|has)/)) {
      out = out.replace(/\s+$/, "") + ": ";
      i += 1;
      while (i < trimmed.length && /\s/.test(trimmed[i]!)) i += 1;
      continue;
    }

    if (/\s/.test(ch)) {
      if (!out.endsWith(" ") && !out.endsWith("\n") && !out.endsWith("\t")) {
        out += " ";
      }
      i += 1;
      continue;
    }

    out += ch;
    i += 1;
  }

  if (level !== 0) {
    return {
      ok: false,
      error: {
        title: "Unclosed CSS block",
        reason: `Missing ${level} closing '}' ${level === 1 ? "brace" : "braces"}.`,
        action: "Add missing '}' to balance stylesheet blocks.",
      },
    };
  }

  const cleaned = out.trim();
  return {
    ok: true,
    data: cleaned,
    meta: { statusNote: `Formatted CSS (${cleaned.split("\n").length} lines)` },
  };
}

export function minifyCss(source: string): ToolResult<string> {
  const trimmed = source.trim();
  if (!trimmed) {
    return {
      ok: false,
      error: {
        title: "Empty CSS",
        reason: "Paste CSS rules to minify.",
        action: "Provide CSS content or click Sample.",
      },
    };
  }

  let braceBalance = 0;
  let out = "";
  let quote: string | null = null;
  let i = 0;

  while (i < trimmed.length) {
    const ch = trimmed[i]!;
    const next = trimmed[i + 1] ?? "";

    if (quote) {
      out += ch;
      if (ch === "\\" && i + 1 < trimmed.length) {
        out += next;
        i += 2;
        continue;
      }
      if (ch === quote) quote = null;
      i += 1;
      continue;
    }

    if (ch === "/" && next === "*") {
      const end = trimmed.indexOf("*/", i + 2);
      if (end === -1) {
        return {
          ok: false,
          error: { title: "Unclosed CSS comment", reason: "Missing closing */.", action: "Add */ to close comment." },
        };
      }
      if (trimmed[i + 2] === "!") {
        out += trimmed.slice(i, end + 2);
      }
      i = end + 2;
      continue;
    }

    if (ch === '"' || ch === "'") {
      quote = ch;
      out += ch;
      i += 1;
      continue;
    }

    if (ch === "{") braceBalance += 1;
    if (ch === "}") {
      braceBalance -= 1;
      if (braceBalance < 0) {
        return {
          ok: false,
          error: { title: "Unmatched CSS brace", reason: "Found unexpected closing '}'.", action: "Remove extra '}'." },
        };
      }
    }

    if (/\s/.test(ch)) {
      const prevChar = out[out.length - 1] ?? "";
      let nextNonWs = "";
      for (let j = i + 1; j < trimmed.length; j++) {
        if (!/\s/.test(trimmed[j]!)) {
          nextNonWs = trimmed[j]!;
          break;
        }
      }
      const noSpaceChars = "{}:;,>";
      if (
        prevChar &&
        nextNonWs &&
        !noSpaceChars.includes(prevChar) &&
        !noSpaceChars.includes(nextNonWs)
      ) {
        out += " ";
      }
      i += 1;
      while (i < trimmed.length && /\s/.test(trimmed[i]!)) i += 1;
      continue;
    }

    if (ch === ";" && next === "}") {
      i += 1;
      continue;
    }

    out += ch;
    i += 1;
  }

  if (braceBalance !== 0) {
    return {
      ok: false,
      error: { title: "Unclosed CSS block", reason: "Unbalanced '{' / '}' braces.", action: "Add missing '}' braces." },
    };
  }

  const finalCss = out.replace(/;}/g, "}").trim();
  return {
    ok: true,
    data: finalCss,
    meta: { statusNote: `Minified CSS (${trimmed.length} -> ${finalCss.length} chars)` },
  };
}
