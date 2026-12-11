export interface TextStats {
  words: number;
  characters: number;
  charactersNoSpaces: number;
  sentences: number;
  paragraphs: number;
  lines: number;
  readingSeconds: number;
  speakingSeconds: number;
  topWords: Array<{ word: string; count: number }>;
}

export function analyzeTextStats(text: string): TextStats {
  const wordsArr = text.trim() ? text.trim().split(/\s+/) : [];
  const words = wordsArr.length;
  const characters = text.length;
  const charactersNoSpaces = text.replace(/\s/g, "").length;
  const sentences = text.trim()
    ? text.split(/[.!?]+(?:\s|$)/).filter((s) => s.trim().length > 0).length
    : 0;
  const paragraphs = text.trim()
    ? text.split(/\r?\n\s*\r?\n/).filter((p) => p.trim().length > 0).length
    : 0;
  const lines = text ? text.split(/\r?\n/).length : 0;

  const freq = new Map<string, number>();
  for (const w of wordsArr) {
    const clean = w.toLowerCase().replace(/^[^a-z0-9]+|[^a-z0-9]+$/g, "");
    if (clean.length >= 2) freq.set(clean, (freq.get(clean) ?? 0) + 1);
  }
  const topWords = Array.from(freq.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([word, count]) => ({ word, count }));

  return {
    words,
    characters,
    charactersNoSpaces,
    sentences,
    paragraphs,
    lines,
    readingSeconds: Math.ceil((words / 225) * 60),
    speakingSeconds: Math.ceil((words / 135) * 60),
    topWords,
  };
}

export type TextCleanOp =
  | "trimLines"
  | "collapseSpaces"
  | "removeEmptyLines"
  | "dedupeLines"
  | "sortNatural"
  | "reverseLines"
  | "shuffleLines"
  | "stripHtml"
  | "smartQuotesToStraight";

export type TextExtractKind = "urls" | "emails" | "hashtags" | "mentions" | "numbers" | "phones";

export function runTextCleanOp(text: string, op: TextCleanOp): string {
  switch (op) {
    case "trimLines":
      return text.split(/\r?\n/).map((l) => l.trim()).join("\n");
    case "collapseSpaces":
      return text.split(/\r?\n/).map((l) => l.replace(/[ \t]{2,}/g, " ")).join("\n");
    case "removeEmptyLines":
      return text.split(/\r?\n/).filter((l) => l.trim().length > 0).join("\n");
    case "dedupeLines":
      return Array.from(new Set(text.split(/\r?\n/))).join("\n");
    case "sortNatural":
      return text.split(/\r?\n/).sort((a, b) => a.localeCompare(b, undefined, { numeric: true })).join("\n");
    case "reverseLines":
      return text.split(/\r?\n/).reverse().join("\n");
    case "shuffleLines": {
      const arr = text.split(/\r?\n/);
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = arr[i]!;
        arr[i] = arr[j]!;
        arr[j] = tmp;
      }
      return arr.join("\n");
    }
    case "stripHtml":
      return text.replace(/<[^>]+>/g, "");
    case "smartQuotesToStraight":
      return text
        .replace(/[\u2018\u2019]/g, "'")
        .replace(/[\u201C\u201D]/g, '"')
        .replace(/\u2014/g, "--")
        .replace(/\u2013/g, "-");
  }
}

const EXTRACT_RES: Record<TextExtractKind, RegExp> = {
  urls: /https?:\/\/[^\s<>"{}|\\^`[\]]+/g,
  emails: /[\w.+-]+@[\w.-]+\.[a-zA-Z]{2,}/g,
  hashtags: /#[A-Za-z0-9_]+/g,
  mentions: /@[A-Za-z0-9_.]+/g,
  numbers: /-?\d+(?:\.\d+)?/g,
  phones: /(?:\+?\d{1,3}[\s.-]?)?(?:\(\d{3}\)|\d{3})[\s.-]?\d{3}[\s.-]?\d{4}/g,
};

export function extractTextEntities(text: string, kind: TextExtractKind, unique = true): string[] {
  const found = text.match(EXTRACT_RES[kind]) ?? [];
  return unique ? Array.from(new Set(found)) : found;
}

export function generateLoremText(unit: "paragraphs" | "sentences" | "words", count: number): string {
  const sentences = [
    "Local-first software keeps user documents safely inside browser memory without remote latency.",
    "Clean typography and tactile spacing transform everyday utilities into effortless workspaces.",
    "Web Workers isolate heavy transformations so keystrokes remain instant on large files.",
    "Structured schemas validate external payloads before downstream parsers process records.",
    "Predictable keyboard shortcuts eliminate mouse roundtrips during repetitive formatting.",
    "Zero-upload privacy removes compliance friction across regulated engineering teams.",
  ];
  const n = Math.max(1, Math.min(50, count));
  if (unit === "words") {
    const words = sentences.join(" ").split(/\s+/);
    return Array.from({ length: n }, (_, i) => words[i % words.length]!).join(" ");
  }
  if (unit === "sentences") {
    return Array.from({ length: n }, (_, i) => sentences[i % sentences.length]!).join(" ");
  }
  return Array.from({ length: n }, (_, p) =>
    Array.from({ length: 3 }, (__, s) => sentences[(p * 2 + s) % sentences.length]!).join(" ")
  ).join("\n\n");
}
