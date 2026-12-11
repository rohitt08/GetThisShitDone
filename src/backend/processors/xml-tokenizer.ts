import type { ToolErrorDetail, ToolResult } from "@backend/catalog/types";
import { indexToLineColumn } from "./json/parse";

export type XmlToken =
  | { kind: "decl" | "doctype" | "pi" | "comment" | "cdata"; raw: string; pos: number }
  | { kind: "open" | "self"; name: string; raw: string; attrCount: number; pos: number }
  | { kind: "close"; name: string; raw: string; pos: number }
  | { kind: "text"; raw: string; pos: number };

const VALID_ENTITY_RE = /^&(?:amp|lt|gt|quot|apos|#\d+|#x[0-9a-fA-F]+);/;

export function makeXmlError(
  source: string,
  pos: number,
  reason: string,
  action: string
): ToolErrorDetail {
  const coords = indexToLineColumn(source, pos);
  return { title: "Invalid XML", reason, action, line: coords.line, column: coords.column };
}

function validateAndCountAttrs(source: string, tagPos: number, attrText: string): ToolResult<number> {
  let i = 0;
  let count = 0;
  const seen = new Set<string>();

  while (i < attrText.length) {
    while (i < attrText.length && /\s/.test(attrText[i]!)) i += 1;
    if (i >= attrText.length) break;

    const nameMatch = /^[A-Za-z_:][A-Za-z0-9_.:-]*/.exec(attrText.slice(i));
    if (!nameMatch) {
      return {
        ok: false,
        error: makeXmlError(
          source,
          tagPos + i,
          `Invalid attribute syntax near "${attrText.slice(i, i + 20)}".`,
          "Ensure attribute names are valid XML names followed by =\"value\"."
        ),
      };
    }

    const attrName = nameMatch[0];
    if (seen.has(attrName)) {
      return {
        ok: false,
        error: makeXmlError(source, tagPos + i, `Duplicate attribute "${attrName}" on element.`, "Remove or rename the duplicate attribute."),
      };
    }
    seen.add(attrName);
    i += attrName.length;

    while (i < attrText.length && /\s/.test(attrText[i]!)) i += 1;
    if (attrText[i] !== "=") {
      return {
        ok: false,
        error: makeXmlError(source, tagPos + i, `Attribute "${attrName}" is missing '='.`, 'Assign a quoted value like attr="value".'),
      };
    }
    i += 1;

    while (i < attrText.length && /\s/.test(attrText[i]!)) i += 1;
    const quote = attrText[i];
    if (quote !== '"' && quote !== "'") {
      return {
        ok: false,
        error: makeXmlError(source, tagPos + i, `Attribute "${attrName}" value must be quoted.`, 'Wrap attribute values in "..." or \'...\'.'),
      };
    }
    i += 1;

    const closeIdx = attrText.indexOf(quote, i);
    if (closeIdx === -1) {
      return {
        ok: false,
        error: makeXmlError(source, tagPos + i, `Unterminated quote for attribute "${attrName}".`, "Add the matching closing quote."),
      };
    }
    const val = attrText.slice(i, closeIdx);
    if (val.includes("<")) {
      return {
        ok: false,
        error: makeXmlError(source, tagPos + i, `Unescaped '<' inside attribute "${attrName}".`, "Escape '<' as &lt; inside attribute values."),
      };
    }
    for (let a = 0; a < val.length; a += 1) {
      if (val[a] === "&" && !VALID_ENTITY_RE.test(val.slice(a))) {
        return {
          ok: false,
          error: makeXmlError(source, tagPos + i + a, `Unescaped '&' in attribute "${attrName}".`, "Escape literal ampersands as &amp;."),
        };
      }
    }
    count += 1;
    i = closeIdx + 1;
  }

  return { ok: true, data: count };
}

function findTagEnd(source: string, start: number): number {
  let quote: string | null = null;
  for (let i = start; i < source.length; i += 1) {
    const ch = source[i]!;
    if (quote) {
      if (ch === quote) quote = null;
    } else if (ch === '"' || ch === "'") {
      quote = ch;
    } else if (ch === ">") {
      return i;
    }
  }
  return -1;
}

export function tokenizeXml(source: string): ToolResult<XmlToken[]> {
  const tokens: XmlToken[] = [];
  let i = 0;

  while (i < source.length) {
    if (source[i] !== "<") {
      const nextTag = source.indexOf("<", i);
      const end = nextTag === -1 ? source.length : nextTag;
      const text = source.slice(i, end);
      for (let t = 0; t < text.length; t += 1) {
        if (text[t] === "&" && !VALID_ENTITY_RE.test(text.slice(t))) {
          return {
            ok: false,
            error: makeXmlError(source, i + t, "Unescaped '&' in XML text content.", "Replace literal '&' with &amp;."),
          };
        }
      }
      tokens.push({ kind: "text", raw: text, pos: i });
      i = end;
      continue;
    }

    if (source.startsWith("<!--", i)) {
      const end = source.indexOf("-->", i + 4);
      if (end === -1) {
        return { ok: false, error: makeXmlError(source, i, "Unclosed XML comment.", "End comments with -->.") };
      }
      tokens.push({ kind: "comment", raw: source.slice(i, end + 3), pos: i });
      i = end + 3;
      continue;
    }

    if (source.startsWith("<![CDATA[", i)) {
      const end = source.indexOf("]]>", i + 9);
      if (end === -1) {
        return { ok: false, error: makeXmlError(source, i, "Unclosed CDATA section.", "End CDATA blocks with ]]>.") };
      }
      tokens.push({ kind: "cdata", raw: source.slice(i, end + 3), pos: i });
      i = end + 3;
      continue;
    }

    if (source.startsWith("<?", i)) {
      const end = source.indexOf("?>", i + 2);
      if (end === -1) {
        return { ok: false, error: makeXmlError(source, i, "Unclosed processing instruction.", "Terminate processing instructions with ?>.") };
      }
      const raw = source.slice(i, end + 2);
      tokens.push({ kind: /^<\?xml(?:\s|\?>)/i.test(raw) ? "decl" : "pi", raw, pos: i });
      i = end + 2;
      continue;
    }

    if (source.startsWith("<!DOCTYPE", i) || source.startsWith("<!doctype", i)) {
      const end = findTagEnd(source, i + 2);
      if (end === -1) {
        return { ok: false, error: makeXmlError(source, i, "Unclosed DOCTYPE declaration.", "Close the DOCTYPE tag with >.") };
      }
      tokens.push({ kind: "doctype", raw: source.slice(i, end + 1), pos: i });
      i = end + 1;
      continue;
    }

    const tagEnd = findTagEnd(source, i + 1);
    if (tagEnd === -1) {
      return { ok: false, error: makeXmlError(source, i, "Unclosed XML tag '<'.", "Add '>' to close the tag.") };
    }

    const rawTag = source.slice(i, tagEnd + 1);
    const inner = source.slice(i + 1, tagEnd);

    if (inner.startsWith("/")) {
      const name = inner.slice(1).trim();
      if (!/^[A-Za-z_:][A-Za-z0-9_.:-]*$/.test(name)) {
        return { ok: false, error: makeXmlError(source, i, `Malformed closing tag </${inner.slice(1)}>.`, "Check the closing tag name.") };
      }
      tokens.push({ kind: "close", name, raw: `</${name}>`, pos: i });
      i = tagEnd + 1;
      continue;
    }

    const selfClosing = inner.endsWith("/");
    const body = selfClosing ? inner.slice(0, -1) : inner;
    const nameMatch = /^([A-Za-z_:][A-Za-z0-9_.:-]*)/.exec(body);
    if (!nameMatch?.[1]) {
      return { ok: false, error: makeXmlError(source, i, `Malformed opening tag "${rawTag}".`, "Provide a valid element tag name.") };
    }

    const name = nameMatch[1];
    const attrRes = validateAndCountAttrs(source, i + 1 + name.length, body.slice(name.length));
    if (!attrRes.ok) return attrRes;

    tokens.push({ kind: selfClosing ? "self" : "open", name, raw: rawTag, attrCount: attrRes.data, pos: i });
    i = tagEnd + 1;
  }

  return { ok: true, data: tokens };
}
