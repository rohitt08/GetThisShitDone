import type { FileKind } from "@backend/catalog/types";

export interface SignatureMatch {
  kind: Exclude<FileKind, "any">;
  format: string;
}

export interface DetectedFile {
  file: File;
  name: string;
  size: number;
  type: string;
  kind: Exclude<FileKind, "any">;
  format: string;
  textPreview?: string;
}

function startsWithBytes(bytes: Uint8Array, sig: readonly number[], offset = 0): boolean {
  if (bytes.length < offset + sig.length) return false;
  for (let i = 0; i < sig.length; i += 1) {
    if (bytes[offset + i] !== sig[i]) return false;
  }
  return true;
}

function asciiAt(bytes: Uint8Array, offset: number, length: number): string {
  if (bytes.length < offset + length) return "";
  let out = "";
  for (let i = 0; i < length; i += 1) {
    out += String.fromCharCode(bytes[offset + i]!);
  }
  return out;
}

function getExt(filename: string): string {
  const idx = filename.lastIndexOf(".");
  if (idx === -1 || idx === filename.length - 1) return "";
  return filename.slice(idx + 1).toLowerCase();
}

function isMostlyText(bytes: Uint8Array): boolean {
  if (bytes.length === 0) return true;
  let controlCount = 0;
  for (let i = 0; i < bytes.length; i += 1) {
    const b = bytes[i]!;
    if (b === 0x00) return false;
    const isAllowedControl = b === 0x09 || b === 0x0a || b === 0x0d;
    if (b < 0x20 && !isAllowedControl) {
      controlCount += 1;
    }
  }
  return controlCount / bytes.length < 0.02;
}

function stripLeadingSqlComments(input: string): string {
  let s = input.trimStart();
  while (true) {
    if (s.startsWith("--")) {
      const nl = s.indexOf("\n");
      s = nl === -1 ? "" : s.slice(nl + 1).trimStart();
    } else if (s.startsWith("/*")) {
      const end = s.indexOf("*/");
      s = end === -1 ? "" : s.slice(end + 2).trimStart();
    } else {
      break;
    }
  }
  return s;
}

function countCsvColumns(line: string, delimiter: string): number {
  let cols = 1;
  let inQuotes = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i]!;
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      cols += 1;
    }
  }
  return cols;
}

function looksLikeCsv(text: string): "csv" | "tsv" | null {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .slice(0, 6);
  if (lines.length < 2) return null;

  for (const delim of ["\t", ",", ";", "|"] as const) {
    const firstCols = countCsvColumns(lines[0]!, delim);
    if (firstCols >= 2 && lines.every((l) => countCsvColumns(l, delim) === firstCols)) {
      return delim === "\t" ? "tsv" : "csv";
    }
  }
  return null;
}

export function classifyText(
  text: string,
  filenameOrExt = ""
): { kind: Exclude<FileKind, "unknown" | "any">; format: string } {
  const ext = filenameOrExt.includes(".")
    ? getExt(filenameOrExt)
    : filenameOrExt.toLowerCase();
  const trimmed = text.trim();
  const lower = trimmed.toLowerCase();

  // SVG
  if (
    lower.startsWith("<svg") ||
    (lower.includes("<svg") &&
      (lower.includes("http://www.w3.org/2000/svg") || ext === "svg"))
  ) {
    return { kind: "svg", format: "svg" };
  }

  // JSON / JSONL
  if (ext === "json" || ext === "geojson" || ext === "jsonl" || ext === "ndjson") {
    return { kind: "json", format: ext };
  }
  if (trimmed.startsWith("{") || trimmed.startsWith("[")) {
    try {
      JSON.parse(trimmed);
      return { kind: "json", format: "json" };
    } catch {
      // Check JSON Lines or partial JSON prefix (e.g. >512B buffer slice)
      const firstLine = trimmed.split(/\r?\n/)[0]?.trim() ?? "";
      if (firstLine.startsWith("{") && firstLine.endsWith("}")) {
        try {
          JSON.parse(firstLine);
          return { kind: "json", format: "jsonl" };
        } catch {
          // continue
        }
      }
      if (/^(\{\s*"[^"]+"\s*:|\[\s*(\{|"|true|false|null|\d))/.test(trimmed)) {
        return { kind: "json", format: "json" };
      }
    }
  }

  // HTML
  if (
    lower.startsWith("<!doctype html") ||
    lower.startsWith("<html") ||
    ext === "html" ||
    ext === "htm"
  ) {
    return { kind: "html", format: "html" };
  }

  // XML
  if (
    lower.startsWith("<?xml") ||
    ext === "xml" ||
    ext === "rss" ||
    ext === "atom" ||
    ext === "plist" ||
    (/^<[a-zA-Z_][\w:.-]*(\s|>)/.test(trimmed) && /<\/[a-zA-Z_][\w:.-]*>\s*$/.test(trimmed))
  ) {
    return { kind: "xml", format: ext === "rss" || ext === "atom" ? ext : "xml" };
  }

  // SQL
  const sqlStart = stripLeadingSqlComments(trimmed);
  if (
    ext === "sql" ||
    /^(SELECT\s+|INSERT\s+INTO\s+|UPDATE\s+\S+\s+SET\s+|DELETE\s+FROM\s+|CREATE\s+(?:OR\s+REPLACE\s+)?(?:TABLE|VIEW|INDEX|DATABASE|SCHEMA|FUNCTION|TRIGGER)\s+|ALTER\s+TABLE\s+|WITH\s+[a-zA-Z_][\w]*\s+AS\s*\(|DROP\s+(?:TABLE|VIEW|INDEX|DATABASE)\s+)/i.test(
      sqlStart
    )
  ) {
    return { kind: "sql", format: "sql" };
  }

  // CSV / TSV
  if (ext === "csv" || ext === "tsv") {
    return { kind: "csv", format: ext };
  }
  const csvFormat = looksLikeCsv(trimmed);
  if (csvFormat) {
    return { kind: "csv", format: csvFormat };
  }

  // YAML
  if (ext === "yaml" || ext === "yml") {
    return { kind: "yaml", format: "yaml" };
  }
  const nonEmptyLines = trimmed
    .split(/\r?\n/)
    .map((l) => l.trimEnd())
    .filter((l) => l.trim() && !l.trimStart().startsWith("#"));
  if (
    trimmed.startsWith("---\n") ||
    trimmed.startsWith("---\r\n") ||
    (nonEmptyLines.length >= 2 &&
      nonEmptyLines.filter((l) => /^[a-zA-Z0-9_.-]+\s*:\s*/.test(l.trimStart()) || /^-\s+\S+/.test(l.trimStart()))
        .length >= Math.min(2, nonEmptyLines.length))
  ) {
    return { kind: "yaml", format: "yaml" };
  }

  // Markdown
  if (
    ext === "md" ||
    ext === "mdx" ||
    ext === "markdown" ||
    (/^#{1,6}\s+\S+/m.test(trimmed) && (trimmed.includes("```") || /\[[^\]]+\]\([^)]+\)/.test(trimmed) || /^[-*]\s+/m.test(trimmed)))
  ) {
    return { kind: "markdown", format: "markdown" };
  }

  return { kind: "text", format: ext || "txt" };
}

export function sniffSignature(
  bytes: Uint8Array,
  filename = ""
): SignatureMatch {
  const ext = getExt(filename);

  // PNG
  if (startsWithBytes(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) {
    return { kind: "image", format: "png" };
  }
  // JPEG
  if (startsWithBytes(bytes, [0xff, 0xd8, 0xff])) {
    return { kind: "image", format: "jpeg" };
  }
  // GIF87a / GIF89a
  if (
    startsWithBytes(bytes, [0x47, 0x49, 0x46, 0x38, 0x37, 0x61]) ||
    startsWithBytes(bytes, [0x47, 0x49, 0x46, 0x38, 0x39, 0x61])
  ) {
    return { kind: "image", format: "gif" };
  }
  // RIFF containers (WebP, WAVE, AVI)
  if (asciiAt(bytes, 0, 4) === "RIFF" && bytes.length >= 12) {
    const fourcc = asciiAt(bytes, 8, 4);
    if (fourcc === "WEBP") return { kind: "image", format: "webp" };
    if (fourcc === "WAVE") return { kind: "audio", format: "wav" };
    if (fourcc === "AVI ") return { kind: "video", format: "avi" };
  }
  // ISO BMFF ftyp (AVIF, HEIC, M4A, MP4, MOV)
  if (asciiAt(bytes, 4, 4) === "ftyp") {
    const brand = asciiAt(bytes, 8, 4).toLowerCase();
    if (brand === "avif" || brand === "avis") return { kind: "image", format: "avif" };
    if (brand === "heic" || brand === "heix" || brand === "mif1") {
      return { kind: "image", format: "heic" };
    }
    if (brand === "m4a " || brand === "m4b ") return { kind: "audio", format: "m4a" };
    return { kind: "video", format: ext === "mov" ? "mov" : "mp4" };
  }
  // BMP
  if (startsWithBytes(bytes, [0x42, 0x4d])) {
    return { kind: "image", format: "bmp" };
  }
  // TIFF LE / BE
  if (
    startsWithBytes(bytes, [0x49, 0x49, 0x2a, 0x00]) ||
    startsWithBytes(bytes, [0x4d, 0x4d, 0x00, 0x2a])
  ) {
    return { kind: "image", format: "tiff" };
  }
  // ICO
  if (startsWithBytes(bytes, [0x00, 0x00, 0x01, 0x00])) {
    return { kind: "image", format: "ico" };
  }
  // PDF
  if (asciiAt(bytes, 0, 5) === "%PDF-") {
    return { kind: "pdf", format: "pdf" };
  }
  // Fonts
  const head4 = asciiAt(bytes, 0, 4);
  if (head4 === "wOF2") return { kind: "font", format: "woff2" };
  if (head4 === "wOFF") return { kind: "font", format: "woff" };
  if (head4 === "OTTO") return { kind: "font", format: "otf" };
  if (startsWithBytes(bytes, [0x00, 0x01, 0x00, 0x00, 0x00])) {
    return { kind: "font", format: "ttf" };
  }
  // ZIP & OOXML containers
  if (
    startsWithBytes(bytes, [0x50, 0x4b, 0x03, 0x04]) ||
    startsWithBytes(bytes, [0x50, 0x4b, 0x05, 0x06]) ||
    startsWithBytes(bytes, [0x50, 0x4b, 0x07, 0x08])
  ) {
    if (ext === "docx" || ext === "pptx" || ext === "xlsx" || ext === "epub") {
      return { kind: "zip", format: ext };
    }
    return { kind: "zip", format: "zip" };
  }
  // Audio
  if (
    asciiAt(bytes, 0, 3) === "ID3" ||
    startsWithBytes(bytes, [0xff, 0xfb]) ||
    startsWithBytes(bytes, [0xff, 0xf3]) ||
    startsWithBytes(bytes, [0xff, 0xf2])
  ) {
    return { kind: "audio", format: "mp3" };
  }
  if (head4 === "fLaC") return { kind: "audio", format: "flac" };
  if (head4 === "OggS") return { kind: "audio", format: "ogg" };
  // Video WebM
  if (startsWithBytes(bytes, [0x1a, 0x45, 0xdf, 0xa3])) {
    return { kind: "video", format: "webm" };
  }

  // Text classification fallback
  if (isMostlyText(bytes)) {
    const decoded = new TextDecoder("utf-8", { fatal: false }).decode(bytes);
    return classifyText(decoded, filename);
  }

  return { kind: "unknown", format: ext || "bin" };
}

async function readBlobBytes(blob: Blob): Promise<Uint8Array> {
  if (typeof blob.arrayBuffer === "function") {
    return new Uint8Array(await blob.arrayBuffer());
  }
  return new Promise<Uint8Array>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      resolve(new Uint8Array(reader.result as ArrayBuffer));
    };
    reader.onerror = () =>
      reject(reader.error ?? new Error("Failed to read file slice"));
    reader.readAsArrayBuffer(blob);
  });
}

export async function detectFile(file: File): Promise<DetectedFile> {
  const headBytes = await readBlobBytes(file.slice(0, 512));
  const firstMatch = sniffSignature(headBytes, file.name);

  if (
    isMostlyText(headBytes) &&
    firstMatch.kind !== "image" &&
    firstMatch.kind !== "pdf" &&
    firstMatch.kind !== "zip" &&
    firstMatch.kind !== "font" &&
    firstMatch.kind !== "audio" &&
    firstMatch.kind !== "video"
  ) {
    const sampleSize = Math.min(file.size, 8192);
    const sampleBytes = await readBlobBytes(file.slice(0, sampleSize));
    const decoded = new TextDecoder("utf-8", { fatal: false }).decode(sampleBytes);
    const refined = classifyText(decoded, file.name);
    return {
      file,
      name: file.name,
      size: file.size,
      type: file.type,
      kind: refined.kind,
      format: refined.format,
      textPreview: decoded,
    };
  }

  return {
    file,
    name: file.name,
    size: file.size,
    type: file.type,
    kind: firstMatch.kind,
    format: firstMatch.format,
  };
}

export async function detectFiles(
  files: readonly File[]
): Promise<DetectedFile[]> {
  return Promise.all(files.map((f) => detectFile(f)));
}
