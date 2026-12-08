export interface WhitespaceReport {
  visualized: string;
  spaces: number;
  tabs: number;
  crlf: number;
  lf: number;
  zeroWidth: number;
  trailingSpacesLines: number;
}

const INVISIBLE_RE = /(?:\u200B|\u200C|\u200D|\uFEFF|\u00AD|\u2060)/g;

export function analyzeWhitespace(text: string): WhitespaceReport {
  const crlf = (text.match(/\r\n/g) ?? []).length;
  const withoutCrlf = text.replace(/\r\n/g, "\n");
  const lf = (withoutCrlf.match(/\n/g) ?? []).length - crlf;
  const spaces = (text.match(/ /g) ?? []).length;
  const tabs = (text.match(/\t/g) ?? []).length;
  const zeroWidth = (text.match(INVISIBLE_RE) ?? []).length;
  const trailingSpacesLines = text
    .split(/\r?\n/)
    .filter((l) => /[ \t]+$/.test(l)).length;

  const visualized = text
    .replace(/\r\n/g, "␍␊\n")
    .replace(/\r/g, "␍")
    .replace(/(?<!␍)\n/g, "↵\n")
    .replace(/\t/g, "→   ")
    .replace(/ /g, "·")
    .replace(/\u00A0/g, "⍽")
    .replace(INVISIBLE_RE, "[ZW]");

  return {
    visualized,
    spaces,
    tabs,
    crlf,
    lf,
    zeroWidth,
    trailingSpacesLines,
  };
}

export function cleanInvisibleChars(text: string): string {
  return text.replace(INVISIBLE_RE, "").replace(/\u00A0/g, " ");
}
