import type { ToolErrorDetail, ToolResult } from "@backend/catalog/types";
import { makeXmlError, tokenizeXml, type XmlToken } from "./xml-tokenizer";

export type XmlMode = "format" | "minify" | "validate";
export type XmlIndent = 2 | 4 | "tab";

export interface XmlMeta {
  mode: XmlMode;
  valid: boolean;
  rootTag: string;
  elementCount: number;
  attributeCount: number;
  commentCount: number;
  cdataCount: number;
}

function checkDomParser(source: string): ToolErrorDetail | null {
  if (typeof DOMParser === "undefined") return null;
  try {
    const doc = new DOMParser().parseFromString(source, "application/xml");
    const errNode = doc.getElementsByTagName("parsererror")[0];
    if (!errNode) return null;
    const text = (errNode.textContent ?? "XML syntax error").trim();
    const lineMatch = /line\s+(\d+)/i.exec(text);
    const colMatch = /column\s+(\d+)/i.exec(text);
    return {
      title: "Invalid XML",
      reason: text.split(/\r?\n/)[0]?.trim() || "XML parser error",
      action: "Fix the reported syntax or tag nesting error.",
      line: lineMatch?.[1] ? Number(lineMatch[1]) : undefined,
      column: colMatch?.[1] ? Number(colMatch[1]) : undefined,
    };
  } catch {
    return null;
  }
}

function validateXmlStructure(
  input: string,
  tokens: XmlToken[]
): ToolResult<Omit<XmlMeta, "mode">> {
  const stack: Array<{ name: string; pos: number }> = [];
  let rootCount = 0;
  let rootTag = "";
  let elementCount = 0;
  let attributeCount = 0;
  let commentCount = 0;
  let cdataCount = 0;

  for (const tok of tokens) {
    if (tok.kind === "text") {
      if (stack.length === 0 && tok.raw.trim().length > 0) {
        return {
          ok: false,
          error: makeXmlError(input, tok.pos, "Unexpected text outside root XML element.", "Wrap document content inside a single root element."),
        };
      }
      continue;
    }
    if (tok.kind === "comment") {
      commentCount += 1;
      continue;
    }
    if (tok.kind === "cdata") {
      cdataCount += 1;
      if (stack.length === 0) {
        return {
          ok: false,
          error: makeXmlError(input, tok.pos, "CDATA section outside root element.", "Place CDATA inside an XML element."),
        };
      }
      continue;
    }
    if (tok.kind === "open" || tok.kind === "self") {
      elementCount += 1;
      attributeCount += tok.attrCount;
      if (stack.length === 0) {
        rootCount += 1;
        rootTag = tok.name;
        if (rootCount > 1) {
          return {
            ok: false,
            error: makeXmlError(input, tok.pos, `Multiple root elements found ("${tok.name}").`, "XML documents must have exactly one root element."),
          };
        }
      }
      if (tok.kind === "open") stack.push({ name: tok.name, pos: tok.pos });
    } else if (tok.kind === "close") {
      const top = stack.pop();
      if (!top) {
        return {
          ok: false,
          error: makeXmlError(input, tok.pos, `Unexpected closing tag </${tok.name}> with no matching opening tag.`, "Remove the stray closing tag or add its opening tag."),
        };
      }
      if (top.name !== tok.name) {
        return {
          ok: false,
          error: makeXmlError(input, tok.pos, `Mismatched closing tag </${tok.name}>; expected </${top.name}>.`, `Close <${top.name}> before closing outer elements.`),
        };
      }
    }
  }

  if (stack.length > 0) {
    const unclosed = stack[stack.length - 1]!;
    return {
      ok: false,
      error: makeXmlError(input, unclosed.pos, `Unclosed tag <${unclosed.name}>.`, `Add </${unclosed.name}> before the end of the document.`),
    };
  }

  if (rootCount === 0) {
    return {
      ok: false,
      error: {
        title: "Missing root element",
        reason: "No XML elements were found.",
        action: "Provide at least one root XML element.",
      },
    };
  }

  const domErr = checkDomParser(input);
  if (domErr) return { ok: false, error: domErr };

  return {
    ok: true,
    data: { valid: true, rootTag, elementCount, attributeCount, commentCount, cdataCount },
  };
}

export function formatXml(
  input: string,
  options: { mode?: XmlMode; indent?: XmlIndent } = {}
): ToolResult<string, XmlMeta> {
  const { mode = "format", indent = 2 } = options;
  if (!input.trim()) {
    return {
      ok: false,
      error: {
        title: "Empty input",
        reason: "No XML content provided.",
        action: "Paste XML, open an .xml/.svg/.rss file, or click Sample.",
      },
    };
  }

  const tokRes = tokenizeXml(input);
  if (!tokRes.ok) return tokRes;
  const tokens = tokRes.data;

  const structure = validateXmlStructure(input, tokens);
  if (!structure.ok) return structure;
  const meta: XmlMeta = { mode, ...structure.data };

  if (mode === "minify") {
    const min = tokens
      .map((tok) => (tok.kind === "text" ? tok.raw.trim() : tok.raw))
      .join("");
    return { ok: true, data: min, meta };
  }

  const indentStr = indent === "tab" ? "\t" : " ".repeat(indent);
  const lines: string[] = [];
  let depth = 0;

  for (let idx = 0; idx < tokens.length; idx += 1) {
    const tok = tokens[idx]!;
    if (tok.kind === "text") {
      const trimmed = tok.raw.trim();
      if (trimmed) lines.push(`${indentStr.repeat(depth)}${trimmed}`);
      continue;
    }

    if (tok.kind === "open") {
      const next = tokens[idx + 1];
      const nextNext = tokens[idx + 2];
      if (
        next?.kind === "text" &&
        nextNext?.kind === "close" &&
        nextNext.name === tok.name &&
        !next.raw.includes("\n")
      ) {
        lines.push(`${indentStr.repeat(depth)}${tok.raw}${next.raw.trim()}${nextNext.raw}`);
        idx += 2;
        continue;
      }
      if (next?.kind === "close" && next.name === tok.name) {
        lines.push(`${indentStr.repeat(depth)}${tok.raw}${next.raw}`);
        idx += 1;
        continue;
      }
      lines.push(`${indentStr.repeat(depth)}${tok.raw}`);
      depth += 1;
      continue;
    }

    if (tok.kind === "close") {
      depth = Math.max(0, depth - 1);
      lines.push(`${indentStr.repeat(depth)}${tok.raw}`);
      continue;
    }

    lines.push(`${indentStr.repeat(depth)}${tok.raw}`);
  }

  return { ok: true, data: lines.join("\n"), meta };
}
