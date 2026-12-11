import JSZip from "jszip";
import { PDFDocument, StandardFonts, degrees, rgb } from "pdf-lib";
import type { ToolResult } from "@backend/catalog/types";

export interface PdfJsPageProxy {
  getViewport: (params: { scale: number; rotation?: number }) => { width: number; height: number };
  render: (params: { canvasContext: CanvasRenderingContext2D; viewport: { width: number; height: number } }) => { promise: Promise<void> };
  getTextContent: () => Promise<{
    items: Array<{
      str?: string;
      transform?: number[];
      width?: number;
      height?: number;
      fontName?: string;
    }>;
  }>;
  getOperatorList?: () => Promise<{ fnArray: number[]; argsArray: unknown[] }>;
}

export interface PdfJsDocumentProxy {
  numPages: number;
  getPage: (pageNumber: number) => Promise<PdfJsPageProxy>;
  getMetadata: () => Promise<{ info?: Record<string, unknown>; metadata?: unknown }>;
  getAttachments?: () => Promise<Record<string, { filename: string; content: Uint8Array }> | null>;
  destroy: () => Promise<void>;
}

export interface PdfJsModule {
  GlobalWorkerOptions: { workerSrc: string };
  getDocument: (params: { data: Uint8Array; password?: string }) => {
    promise: Promise<PdfJsDocumentProxy>;
  };
}

let cachedPdfJs: PdfJsModule | null = null;

export async function loadPdfJs(): Promise<PdfJsModule> {
  if (typeof window === "undefined") {
    throw new Error("PDF rendering is only available in the browser.");
  }
  if (cachedPdfJs) return cachedPdfJs;
  const mod = (await import("pdfjs-dist/legacy/build/pdf.mjs")) as unknown as PdfJsModule;
  mod.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
  cachedPdfJs = mod;
  return mod;
}

export function toArrayBufferBytes(bytes: Uint8Array): Uint8Array<ArrayBuffer> {
  const copy = new Uint8Array(new ArrayBuffer(bytes.byteLength));
  copy.set(bytes);
  return copy;
}

export function bytesToBlob(bytes: Uint8Array, mime = "application/pdf"): Blob {
  return new Blob([toArrayBufferBytes(bytes)], { type: mime });
}

export function bytesToObjectUrl(bytes: Uint8Array, mime = "application/pdf"): string {
  return URL.createObjectURL(bytesToBlob(bytes, mime));
}

export async function openPdfJsDoc(bytes: Uint8Array, password?: string): Promise<PdfJsDocumentProxy> {
  const pdfjs = await loadPdfJs();
  const loadingTask = pdfjs.getDocument({
    data: toArrayBufferBytes(bytes),
    ...(password !== undefined ? { password } : {}),
  });
  return loadingTask.promise;
}

export async function renderPdfPageToCanvas(
  doc: PdfJsDocumentProxy,
  pageNumber: number,
  scale = 1.5
): Promise<{ canvas: HTMLCanvasElement; width: number; height: number }> {
  const page = await doc.getPage(pageNumber);
  const viewport = page.getViewport({ scale });
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(viewport.width));
  canvas.height = Math.max(1, Math.round(viewport.height));
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("2D canvas context is unavailable.");
  }
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  await page.render({ canvasContext: ctx, viewport }).promise;
  return { canvas, width: canvas.width, height: canvas.height };
}

export async function canvasToBytes(canvas: HTMLCanvasElement, mime = "image/png", quality = 0.92): Promise<Uint8Array<ArrayBuffer>> {
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, mime, quality));
  if (!blob) throw new Error("Failed to encode canvas image.");
  const buf = await blob.arrayBuffer();
  return new Uint8Array(buf);
}

export function parsePageSelection(spec: string, totalPages: number): ToolResult<number[]> {
  const clean = spec.trim();
  if (!clean) {
    return {
      ok: false,
      error: { title: "Missing page range", reason: "Specify at least one page number or range.", action: "Example: 1-3, 5, 7-end" },
    };
  }
  const indices: number[] = [];
  const parts = clean.split(/[,\s]+/).filter(Boolean);
  for (const part of parts) {
    const rangeMatch = /^(\d+|start)-(\d+|end)$/i.exec(part);
    if (rangeMatch) {
      const a = rangeMatch[1]!.toLowerCase() === "start" ? 1 : Number(rangeMatch[1]);
      const b = rangeMatch[2]!.toLowerCase() === "end" ? totalPages : Number(rangeMatch[2]);
      if (!Number.isInteger(a) || !Number.isInteger(b) || a < 1 || b < 1 || a > totalPages || b > totalPages) {
        return {
          ok: false,
          error: { title: "Invalid range bounds", reason: `Range "${part}" falls outside 1–${totalPages}.`, action: `Use page numbers between 1 and ${totalPages}.` },
        };
      }
      const step = a <= b ? 1 : -1;
      for (let p = a; step > 0 ? p <= b : p >= b; p += step) {
        indices.push(p - 1);
      }
    } else if (/^(\d+|start|end)$/i.test(part)) {
      const low = part.toLowerCase();
      const p = low === "start" ? 1 : low === "end" ? totalPages : Number(part);
      if (p < 1 || p > totalPages) {
        return {
          ok: false,
          error: { title: "Page out of range", reason: `Page ${p} exceeds document page count (${totalPages}).`, action: `Enter values between 1 and ${totalPages}.` },
        };
      }
      indices.push(p - 1);
    } else {
      return {
        ok: false,
        error: { title: "Unrecognized page token", reason: `Could not parse "${part}".`, action: "Use numbers or ranges like 1-3, 5." },
      };
    }
  }
  return { ok: true, data: indices };
}

export async function createSamplePdfBytes(title = "GetThisShitDone Sample Document", pageCount = 3): Promise<Uint8Array<ArrayBuffer>> {
  const doc = await PDFDocument.create();
  doc.setTitle(title);
  doc.setAuthor("GetThisShitDone Offline Studio");
  doc.setSubject("Sample local PDF generated entirely in the browser");
  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);
  const fontRegular = await doc.embedFont(StandardFonts.Helvetica);

  for (let i = 1; i <= pageCount; i += 1) {
    const page = doc.addPage([595.28, 841.89]);
    page.drawRectangle({ x: 42, y: 745, width: 511, height: 54, color: rgb(0.98, 0.87, 0.25), borderColor: rgb(0.1, 0.1, 0.1), borderWidth: 1.5 });
    page.drawText(`${title} — Page ${i} of ${pageCount}`, { x: 58, y: 766, size: 16, font: fontBold, color: rgb(0.08, 0.08, 0.08) });
    page.drawText("100% Client-Side PDF Processing · Zero Server Uploads", { x: 58, y: 710, size: 11.5, font: fontBold, color: rgb(0.25, 0.25, 0.25) });
    page.drawText(`Section ${i}.1: Overview`, { x: 58, y: 670, size: 14, font: fontBold, color: rgb(0.1, 0.1, 0.1) });
    page.drawText(
      `This page (Page ${i}) is generated deterministically in your browser using pdf-lib. ` +
        "You can merge, split, rotate, watermark, compress, redact, encrypt, inspect, or convert these pages offline.",
      { x: 58, y: 644, size: 11, font: fontRegular, maxWidth: 475, lineHeight: 16, color: rgb(0.2, 0.2, 0.2) }
    );
    page.drawText(`Confidential Reference ID: GTSD-2026-00${i} · Sample Amount: $1,250.00`, {
      x: 58,
      y: 575,
      size: 11,
      font: fontRegular,
      color: rgb(0.2, 0.2, 0.2),
    });
    page.drawText(`Footer Note · getthisshitdone.com · Page ${i}`, { x: 58, y: 48, size: 9.5, font: fontRegular, color: rgb(0.45, 0.45, 0.45), rotate: degrees(0) });
  }

  return toArrayBufferBytes(await doc.save());
}

/* ── OOXML (.docx / .pptx) Offline Text Extractor & Typesetter ─────────────── */

export interface OfficeSection {
  title: string;
  blocks: Array<{ text: string; headingLevel?: number }>;
}

export async function extractOfficeSections(file: File): Promise<ToolResult<OfficeSection[]>> {
  const lower = file.name.toLowerCase();
  if (lower.endsWith(".txt") || lower.endsWith(".md")) {
    const raw = await file.text();
    return {
      ok: true,
      data: [{ title: file.name, blocks: raw.split(/\r?\n/).map((line) => ({ text: line })) }],
    };
  }

  try {
    const buf = await file.arrayBuffer();
    const zip = await JSZip.loadAsync(buf);

    if (lower.endsWith(".docx") || zip.file("word/document.xml")) {
      const xmlText = await zip.file("word/document.xml")?.async("string");
      if (!xmlText) {
        return { ok: false, error: { title: "Invalid DOCX", reason: "Missing word/document.xml inside archive.", action: "Select a valid .docx Word document." } };
      }
      const blocks: Array<{ text: string; headingLevel?: number }> = [];
      if (typeof DOMParser !== "undefined") {
        const doc = new DOMParser().parseFromString(xmlText, "application/xml");
        const paragraphs = Array.from(doc.getElementsByTagNameNS("*", "p"));
        for (const p of paragraphs) {
          const styleEl = p.getElementsByTagNameNS("*", "pStyle")[0];
          const styleVal = styleEl?.getAttribute("w:val") ?? styleEl?.getAttribute("val") ?? "";
          const headingMatch = /Heading(\d)/i.exec(styleVal);
          const texts = Array.from(p.getElementsByTagNameNS("*", "t")).map((n) => n.textContent ?? "");
          const line = texts.join("").trim();
          if (line) {
            blocks.push({ text: line, ...(headingMatch ? { headingLevel: Number(headingMatch[1]) } : {}) });
          } else {
            blocks.push({ text: "" });
          }
        }
      }
      return { ok: true, data: [{ title: file.name, blocks }] };
    }

    const slidePaths = Object.keys(zip.files)
      .filter((k) => /^ppt\/slides\/slide\d+\.xml$/i.test(k))
      .sort((a, b) => {
        const na = Number(/slide(\d+)\.xml/i.exec(a)?.[1] ?? 0);
        const nb = Number(/slide(\d+)\.xml/i.exec(b)?.[1] ?? 0);
        return na - nb;
      });

    if (slidePaths.length > 0) {
      const sections: OfficeSection[] = [];
      for (let i = 0; i < slidePaths.length; i += 1) {
        const slideXml = await zip.file(slidePaths[i]!)?.async("string");
        if (!slideXml) continue;
        const blocks: Array<{ text: string; headingLevel?: number }> = [];
        if (typeof DOMParser !== "undefined") {
          const doc = new DOMParser().parseFromString(slideXml, "application/xml");
          const paragraphs = Array.from(doc.getElementsByTagNameNS("*", "p"));
          paragraphs.forEach((p, idx) => {
            const line = Array.from(p.getElementsByTagNameNS("*", "t"))
              .map((n) => n.textContent ?? "")
              .join("")
              .trim();
            if (line) blocks.push({ text: line, ...(idx === 0 ? { headingLevel: 2 } : {}) });
          });
        }
        sections.push({ title: `Slide ${i + 1}`, blocks });
      }
      return { ok: true, data: sections };
    }

    return {
      ok: false,
      error: { title: "Unsupported Office archive", reason: "Expected a .docx Word document or .pptx PowerPoint deck.", action: "Drop a valid .docx or .pptx file." },
    };
  } catch (err) {
    return {
      ok: false,
      error: { title: "Failed to unpack Office file", reason: err instanceof Error ? err.message : "Archive parsing failed.", action: "Ensure the file is not encrypted or corrupted." },
    };
  }
}

export async function officeSectionsToPdf(sections: OfficeSection[], title: string): Promise<Uint8Array<ArrayBuffer>> {
  const pdf = await PDFDocument.create();
  pdf.setTitle(title);
  pdf.setCreator("GetThisShitDone Offline Office Converter");
  const regular = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const pageDims: [number, number] = [595.28, 841.89];
  const margin = 52;
  const maxWidth = pageDims[0] - margin * 2;

  for (let sIdx = 0; sIdx < sections.length; sIdx += 1) {
    const sec = sections[sIdx]!;
    let page = pdf.addPage(pageDims);
    let y = pageDims[1] - margin;
    if (sections.length > 1) {
      page.drawText(sec.title.replace(/[^\x20-\xFF]/g, "?"), { x: margin, y, size: 10, font: bold, color: rgb(0.45, 0.45, 0.45) });
      y -= 22;
    }
    for (const blk of sec.blocks) {
      const size = blk.headingLevel === 1 ? 18 : blk.headingLevel === 2 ? 14.5 : blk.headingLevel === 3 ? 12.5 : 11;
      const font = blk.headingLevel ? bold : regular;
      const lh = size * 1.45;
      const clean = blk.text
        .replace(/₹/g, "INR ")
        .replace(/[\u2018\u2019]/g, "'")
        .replace(/[\u201C\u201D]/g, '"')
        .replace(/[\u2013\u2014]/g, "-")
        .replace(/[^\x20-\xFF]/g, "?");
      if (!clean.trim()) {
        y -= lh * 0.6;
        continue;
      }
      const words = clean.split(/\s+/);
      let line = "";
      for (const word of words) {
        const cand = line ? `${line} ${word}` : word;
        if (font.widthOfTextAtSize(cand, size) <= maxWidth) {
          line = cand;
        } else {
          if (y - lh < margin) {
            page = pdf.addPage(pageDims);
            y = pageDims[1] - margin;
          }
          page.drawText(line, { x: margin, y, size, font, color: rgb(0.08, 0.08, 0.08) });
          y -= lh;
          line = word;
        }
      }
      if (line) {
        if (y - lh < margin) {
          page = pdf.addPage(pageDims);
          y = pageDims[1] - margin;
        }
        page.drawText(line, { x: margin, y, size, font, color: rgb(0.08, 0.08, 0.08) });
        y -= lh;
      }
      if (blk.headingLevel) y -= 4;
    }
  }
  return toArrayBufferBytes(await pdf.save());
}

/* ── Standard PDF RC4-128 Encryption (ISO 32000-1 Rev 3) ──────────────────── */

const PDF_PADDING = new Uint8Array([
  0x28, 0xbf, 0x4e, 0x5e, 0x4e, 0x75, 0x8a, 0x41, 0x64, 0x00, 0x4e, 0x56, 0xff, 0xfa, 0x01, 0x08,
  0x2e, 0x2e, 0x00, 0xb6, 0xd0, 0x68, 0x3e, 0x80, 0x2f, 0x0c, 0xa9, 0xfe, 0x64, 0x53, 0x69, 0x7a,
]);

function md5Bytes(input: Uint8Array): Uint8Array {
  const s = [
    7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22,
    5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20,
    4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23,
    6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21,
  ];
  const K = new Uint32Array(64);
  for (let i = 0; i < 64; i += 1) {
    K[i] = Math.floor(Math.abs(Math.sin(i + 1)) * 0x100000000) >>> 0;
  }
  const bitLen = input.length * 8;
  const paddedLen = Math.ceil((input.length + 9) / 64) * 64;
  const buf = new Uint8Array(paddedLen);
  buf.set(input);
  buf[input.length] = 0x80;
  const view = new DataView(buf.buffer);
  view.setUint32(paddedLen - 8, bitLen >>> 0, true);
  view.setUint32(paddedLen - 4, Math.floor(bitLen / 0x100000000) >>> 0, true);

  let a0 = 0x67452301;
  let b0 = 0xefcdab89;
  let c0 = 0x98badcfe;
  let d0 = 0x10325476;

  for (let offset = 0; offset < paddedLen; offset += 64) {
    const M = new Uint32Array(16);
    for (let j = 0; j < 16; j += 1) M[j] = view.getUint32(offset + j * 4, true);
    let A = a0;
    let B = b0;
    let C = c0;
    let D = d0;
    for (let i = 0; i < 64; i += 1) {
      let F = 0;
      let g = 0;
      if (i < 16) {
        F = (B & C) | (~B & D);
        g = i;
      } else if (i < 32) {
        F = (D & B) | (~D & C);
        g = (5 * i + 1) % 16;
      } else if (i < 48) {
        F = B ^ C ^ D;
        g = (3 * i + 5) % 16;
      } else {
        F = C ^ (B | ~D);
        g = (7 * i) % 16;
      }
      const sum = (F + A + K[i]! + M[g]!) >>> 0;
      A = D;
      D = C;
      C = B;
      const shift = s[i]!;
      B = (B + ((sum << shift) | (sum >>> (32 - shift)))) >>> 0;
    }
    a0 = (a0 + A) >>> 0;
    b0 = (b0 + B) >>> 0;
    c0 = (c0 + C) >>> 0;
    d0 = (d0 + D) >>> 0;
  }

  const digest = new Uint8Array(16);
  const outView = new DataView(digest.buffer);
  outView.setUint32(0, a0, true);
  outView.setUint32(4, b0, true);
  outView.setUint32(8, c0, true);
  outView.setUint32(12, d0, true);
  return digest;
}

function rc4(key: Uint8Array, data: Uint8Array): Uint8Array {
  const S = new Uint8Array(256);
  for (let i = 0; i < 256; i += 1) S[i] = i;
  let j = 0;
  for (let i = 0; i < 256; i += 1) {
    j = (j + S[i]! + key[i % key.length]!) & 0xff;
    const tmp = S[i]!;
    S[i] = S[j]!;
    S[j] = tmp;
  }
  const out = new Uint8Array(data.length);
  let i = 0;
  j = 0;
  for (let k = 0; k < data.length; k += 1) {
    i = (i + 1) & 0xff;
    j = (j + S[i]!) & 0xff;
    const tmp = S[i]!;
    S[i] = S[j]!;
    S[j] = tmp;
    out[k] = data[k]! ^ S[(S[i]! + S[j]!) & 0xff]!;
  }
  return out;
}

function padPdfPassword(pass: string): Uint8Array {
  const bytes = new TextEncoder().encode(pass);
  const out = new Uint8Array(32);
  const copyLen = Math.min(32, bytes.length);
  out.set(bytes.subarray(0, copyLen), 0);
  if (copyLen < 32) {
    out.set(PDF_PADDING.subarray(0, 32 - copyLen), copyLen);
  }
  return out;
}

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

function fromHex(hex: string): Uint8Array {
  const clean = hex.replace(/\s+/g, "");
  const padded = clean.length % 2 === 1 ? `${clean}0` : clean;
  const out = new Uint8Array(padded.length / 2);
  for (let i = 0; i < out.length; i += 1) {
    out[i] = Number.parseInt(padded.slice(i * 2, i * 2 + 2), 16) || 0;
  }
  return out;
}

function parsePdfLiteralString(src: Uint8Array, startIndex: number): { value: Uint8Array; endIndex: number } {
  const out: number[] = [];
  let i = startIndex + 1;
  let depth = 1;
  while (i < src.length && depth > 0) {
    const ch = src[i]!;
    if (ch === 0x5c) {
      i += 1;
      const esc = src[i] ?? 0;
      if (esc === 0x6e) out.push(0x0a);
      else if (esc === 0x72) out.push(0x0d);
      else if (esc === 0x74) out.push(0x09);
      else if (esc === 0x62) out.push(0x08);
      else if (esc === 0x66) out.push(0x0c);
      else if (esc === 0x28 || esc === 0x29 || esc === 0x5c) out.push(esc);
      else if (esc >= 0x30 && esc <= 0x37) {
        let oct = String.fromCharCode(esc);
        if (i + 1 < src.length && src[i + 1]! >= 0x30 && src[i + 1]! <= 0x37) {
          i += 1;
          oct += String.fromCharCode(src[i]!);
        }
        if (i + 1 < src.length && src[i + 1]! >= 0x30 && src[i + 1]! <= 0x37) {
          i += 1;
          oct += String.fromCharCode(src[i]!);
        }
        out.push(Number.parseInt(oct, 8) & 0xff);
      } else if (esc === 0x0d || esc === 0x0a) {
        if (esc === 0x0d && src[i + 1] === 0x0a) i += 1;
      } else {
        out.push(esc);
      }
      i += 1;
      continue;
    }
    if (ch === 0x28) {
      depth += 1;
      out.push(ch);
    } else if (ch === 0x29) {
      depth -= 1;
      if (depth > 0) out.push(ch);
    } else {
      out.push(ch);
    }
    i += 1;
  }
  return { value: new Uint8Array(out), endIndex: i };
}

function concatChunks(chunks: Uint8Array[]): Uint8Array<ArrayBuffer> {
  const total = chunks.reduce((acc, c) => acc + c.length, 0);
  const out = new Uint8Array(new ArrayBuffer(total));
  let offset = 0;
  for (const c of chunks) {
    out.set(c, offset);
    offset += c.length;
  }
  return out;
}

export async function encryptPdfRc4128(
  sourceBytes: Uint8Array,
  options: {
    userPassword: string;
    ownerPassword?: string;
    allowPrint?: boolean;
    allowModify?: boolean;
    allowCopy?: boolean;
    allowAnnotate?: boolean;
  }
): Promise<Uint8Array<ArrayBuffer>> {
  // Normalize via pdf-lib without object streams so every indirect object is cleanly parseable
  const srcDoc = await PDFDocument.load(sourceBytes, { ignoreEncryption: true });
  const rawPdf = await srcDoc.save({ useObjectStreams: false });
  const latin1 = new TextDecoder("latin1").decode(rawPdf);
  const headerEnd = latin1.indexOf("\n") + 1;
  const headerBytes = rawPdf.subarray(0, headerEnd);

  // Build P permission integer per ISO 32000-1 Table 22
  let P = -3904; // base reserved bits 1,2=0, 7-8=1, 13-32=1
  if (options.allowPrint !== false) P |= 4;
  if (options.allowModify) P |= 8;
  if (options.allowCopy !== false) P |= 16;
  if (options.allowAnnotate) P |= 32;

  const fileId = crypto.getRandomValues(new Uint8Array(16));
  const ownerPass = options.ownerPassword || options.userPassword || "getthisshitdone-owner";

  // Algorithm 3: O value (32 bytes)
  let ownerHash = md5Bytes(padPdfPassword(ownerPass));
  for (let i = 0; i < 50; i += 1) ownerHash = md5Bytes(ownerHash.subarray(0, 16));
  let O = rc4(ownerHash.subarray(0, 16), padPdfPassword(options.userPassword));
  for (let i = 1; i <= 19; i += 1) {
    const xorKey = ownerHash.subarray(0, 16).map((b) => b ^ i);
    O = rc4(xorKey, O);
  }

  // Algorithm 2: File encryption key (16 bytes)
  const pBytes = new Uint8Array(4);
  new DataView(pBytes.buffer).setInt32(0, P, true);
  const keySeed = concatChunks([padPdfPassword(options.userPassword), O, pBytes, fileId]);
  let fileKey = md5Bytes(keySeed);
  for (let i = 0; i < 50; i += 1) fileKey = md5Bytes(fileKey.subarray(0, 16));

  // Algorithm 5: U value (32 bytes)
  const uHash = md5Bytes(concatChunks([PDF_PADDING, fileId]));
  let U = rc4(fileKey, uHash);
  for (let i = 1; i <= 19; i += 1) {
    const xorKey = fileKey.map((b) => b ^ i);
    U = rc4(xorKey, U);
  }
  const uFinal = concatChunks([U, crypto.getRandomValues(new Uint8Array(16))]);

  // Parse all indirect objects from rawPdf
  const objHeaderRegex = /(?:^|\r?\n)(\d+)\s+(\d+)\s+obj\b/g;
  const rawObjects: Array<{ num: number; gen: number; start: number; bodyStart: number; bodyEnd: number }> = [];
  let m: RegExpExecArray | null;
  while ((m = objHeaderRegex.exec(latin1)) !== null) {
    const objNum = Number(m[1]);
    const genNum = Number(m[2]);
    const bodyStart = m.index + m[0].length;
    const endIdx = latin1.indexOf("endobj", bodyStart);
    if (endIdx !== -1) {
      rawObjects.push({ num: objNum, gen: genNum, start: m.index, bodyStart, bodyEnd: endIdx });
    }
  }

  const trailerMatch = /trailer\s*(<<[\s\S]*?>>)/m.exec(latin1);
  const rootRefMatch = /\/Root\s+(\d+\s+\d+\s+R)/.exec(trailerMatch?.[1] ?? "");
  const infoRefMatch = /\/Info\s+(\d+\s+\d+\s+R)/.exec(trailerMatch?.[1] ?? "");

  const encObjNum = rawObjects.reduce((mx, o) => Math.max(mx, o.num), 0) + 1;
  const enc = new TextEncoder();
  const parts: Uint8Array[] = [headerBytes];
  const offsets = new Map<number, number>();
  let cursor = headerBytes.length;

  for (const obj of rawObjects) {
    offsets.set(obj.num, cursor);
    const bodyBytes = rawPdf.subarray(obj.bodyStart, obj.bodyEnd);
    const bodyStr = new TextDecoder("latin1").decode(bodyBytes);

    // Build per-object RC4 key (Algorithm 1)
    const objSeed = new Uint8Array(fileKey.length + 5);
    objSeed.set(fileKey, 0);
    objSeed[fileKey.length] = obj.num & 0xff;
    objSeed[fileKey.length + 1] = (obj.num >> 8) & 0xff;
    objSeed[fileKey.length + 2] = (obj.num >> 16) & 0xff;
    objSeed[fileKey.length + 3] = obj.gen & 0xff;
    objSeed[fileKey.length + 4] = (obj.gen >> 8) & 0xff;
    const objKey = md5Bytes(objSeed);

    const streamKw = /\bstream\r?\n/.exec(bodyStr);
    let transformedBody: Uint8Array;

    const encryptDictAndPrimitives = (slice: Uint8Array): Uint8Array => {
      const outChunks: Uint8Array[] = [];
      let i = 0;
      let lastPush = 0;
      while (i < slice.length) {
        const b = slice[i]!;
        if (b === 0x25) {
          // Skip comment until EOL
          while (i < slice.length && slice[i] !== 0x0a && slice[i] !== 0x0d) i += 1;
        } else if (b === 0x28) {
          outChunks.push(slice.subarray(lastPush, i));
          const parsed = parsePdfLiteralString(slice, i);
          const encrypted = rc4(objKey, parsed.value);
          outChunks.push(enc.encode(`<${toHex(encrypted)}>`));
          i = parsed.endIndex;
          lastPush = i;
        } else if (b === 0x3c) {
          if (slice[i + 1] === 0x3c) {
            i += 2;
          } else {
            outChunks.push(slice.subarray(lastPush, i));
            const closeIdx = slice.indexOf(0x3e, i + 1);
            const end = closeIdx === -1 ? slice.length : closeIdx + 1;
            const hexStr = new TextDecoder("latin1").decode(slice.subarray(i + 1, end - 1));
            const encrypted = rc4(objKey, fromHex(hexStr));
            outChunks.push(enc.encode(`<${toHex(encrypted)}>`));
            i = end;
            lastPush = i;
          }
        } else {
          i += 1;
        }
      }
      outChunks.push(slice.subarray(lastPush));
      return concatChunks(outChunks);
    };

    if (streamKw) {
      const streamDataStart = streamKw.index + streamKw[0].length;
      const endStreamIdx = bodyStr.lastIndexOf("endstream");
      let streamDataEnd = endStreamIdx === -1 ? bodyBytes.length : endStreamIdx;
      if (streamDataEnd > streamDataStart && bodyBytes[streamDataEnd - 1] === 0x0a) {
        streamDataEnd -= 1;
        if (streamDataEnd > streamDataStart && bodyBytes[streamDataEnd - 1] === 0x0d) {
          streamDataEnd -= 1;
        }
      }
      const preStream = encryptDictAndPrimitives(bodyBytes.subarray(0, streamKw.index));
      const streamHeader = bodyBytes.subarray(streamKw.index, streamDataStart);
      const encryptedStream = rc4(objKey, bodyBytes.subarray(streamDataStart, streamDataEnd));
      const trailerPart = bodyBytes.subarray(streamDataEnd);
      transformedBody = concatChunks([preStream, streamHeader, encryptedStream, trailerPart]);
    } else {
      transformedBody = encryptDictAndPrimitives(bodyBytes);
    }

    const head = enc.encode(`${obj.num} ${obj.gen} obj`);
    const tail = enc.encode("endobj\n");
    parts.push(head, transformedBody, tail);
    cursor += head.length + transformedBody.length + tail.length;
  }

  // Append /Encrypt object (unencrypted itself!)
  offsets.set(encObjNum, cursor);
  const encObjBytes = enc.encode(
    `${encObjNum} 0 obj\n<<\n/Filter /Standard\n/V 2\n/R 3\n/Length 128\n/P ${P}\n/O <${toHex(O)}>\n/U <${toHex(uFinal)}>\n>>\nendobj\n`
  );
  parts.push(encObjBytes);
  cursor += encObjBytes.length;

  const xrefOffset = cursor;
  const maxObjNum = encObjNum;
  const xrefLines = [`xref\n0 ${maxObjNum + 1}\n0000000000 65535 f \n`];
  for (let n = 1; n <= maxObjNum; n += 1) {
    const off = offsets.get(n);
    if (off !== undefined) {
      xrefLines.push(`${String(off).padStart(10, "0")} 00000 n \n`);
    } else {
      xrefLines.push("0000000000 65535 f \n");
    }
  }

  const fileIdHex = toHex(fileId);
  const rootEntry = rootRefMatch ? `/Root ${rootRefMatch[1]}` : "/Root 1 0 R";
  const infoEntry = infoRefMatch ? `\n/Info ${infoRefMatch[1]}` : "";
  const trailerStr =
    `${xrefLines.join("")}trailer\n<<\n/Size ${maxObjNum + 1}\n${rootEntry}${infoEntry}\n/Encrypt ${encObjNum} 0 R\n/ID [<${fileIdHex}><${fileIdHex}>]\n>>\nstartxref\n${xrefOffset}\n%%EOF\n`;
  parts.push(enc.encode(trailerStr));

  return concatChunks(parts);
}
