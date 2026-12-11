export type CaseStyle =
  | "camel"
  | "pascal"
  | "snake"
  | "kebab"
  | "screamingSnake"
  | "dot"
  | "path"
  | "lower"
  | "upper"
  | "title"
  | "sentence";

const LOWER_WORDS = new Set(["a", "an", "and", "as", "at", "but", "by", "for", "if", "in", "nor", "of", "on", "or", "per", "the", "to", "vs"]);

export function splitIdentifierWords(input: string): string[] {
  return input
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2")
    .replace(/[^a-zA-Z0-9]+/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

export function convertCase(input: string, style: CaseStyle, perLine = false): string {
  if (!input) return "";
  if (perLine && input.includes("\n")) {
    return input
      .split(/\r?\n/)
      .map((line) => convertCase(line, style, false))
      .join("\n");
  }

  if (style === "lower") return input.toLowerCase();
  if (style === "upper") return input.toUpperCase();
  if (style === "sentence") {
    return input
      .toLowerCase()
      .replace(/(^\s*[a-z]|[.!?]\s+[a-z])/g, (m) => m.toUpperCase());
  }
  if (style === "title") {
    const words = input.trim().split(/(\s+)/);
    let wordIdx = 0;
    const totalWords = words.filter((w) => !/^\s+$/.test(w)).length;
    return words
      .map((tok) => {
        if (/^\s+$/.test(tok) || !tok) return tok;
        const lower = tok.toLowerCase();
        const isEdge = wordIdx === 0 || wordIdx === totalWords - 1;
        wordIdx += 1;
        if (!isEdge && LOWER_WORDS.has(lower)) return lower;
        return lower[0]!.toUpperCase() + lower.slice(1);
      })
      .join("");
  }

  const words = splitIdentifierWords(input).map((w) => w.toLowerCase());
  if (words.length === 0) return "";

  switch (style) {
    case "camel":
      return words[0]! + words.slice(1).map((w) => w[0]!.toUpperCase() + w.slice(1)).join("");
    case "pascal":
      return words.map((w) => w[0]!.toUpperCase() + w.slice(1)).join("");
    case "snake":
      return words.join("_");
    case "kebab":
      return words.join("-");
    case "screamingSnake":
      return words.map((w) => w.toUpperCase()).join("_");
    case "dot":
      return words.join(".");
    case "path":
      return words.join("/");
  }
}
