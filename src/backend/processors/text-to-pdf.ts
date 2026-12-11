import DOMPurify from "dompurify";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import type { ToolResult } from "@backend/catalog/types";

export type TextPdfSource = "text" | "markdown" | "html";
export type PdfPagePreset = "A4" | "Letter";

function htmlToPlainLines(rawHtml: string): string[] {
  if (typeof DOMParser === "undefined") {
    return rawHtml
      .replace(/<[^>]+>/g, " ")
      .split(/\r?\n/)
      .map((l) => l.replace(/\s+/g, " ").trim());
  }
  const clean = DOMPurify.sanitize(rawHtml, { USE_PROFILES: { html: true } });
  const parser = new DOMParser();
  const doc = parser.parseFromString(clean, "text/html");
  const text = doc.body.textContent ?? "";
  return text.split(/\r?\n/).map((l) => l.replace(/\s+/g, " ").trim());
}

function markdownToStyledLines(md: string): Array<{ text: string; size: number; bold: boolean }> {
  const lines = md.split(/\r?\n/);
  const out: Array<{ text: string; size: number; bold: boolean }> = [];
  for (const raw of lines) {
    if (raw.startsWith("# ")) {
      out.push({ text: raw.slice(2).trim(), size: 20, bold: true });
    } else if (raw.startsWith("## ")) {
      out.push({ text: raw.slice(3).trim(), size: 16, bold: true });
    } else if (raw.startsWith("### ")) {
      out.push({ text: raw.slice(4).trim(), size: 13.5, bold: true });
    } else if (/^[-*]\s+/.test(raw)) {
      out.push({ text: `• ${raw.replace(/^[-*]\s+/, "").replace(/\*\*([^*]+)\*\*/g, "$1")}`, size: 11, bold: false });
    } else {
      out.push({
        text: raw.replace(/\*\*([^*]+)\*\*/g, "$1").replace(/`([^`]+)`/g, "$1"),
        size: 11,
        bold: false,
      });
    }
  }
  return out;
}

export async function generatePdfFromText(
  content: string,
  options: {
    source: TextPdfSource;
    pageSize?: PdfPagePreset;
    fontSize?: number;
    title?: string;
  }
): Promise<ToolResult<Uint8Array>> {
  const trimmed = content.trim();
  if (!trimmed) {
    return {
      ok: false,
      error: { title: "Empty content", reason: "Enter text, Markdown, or HTML to export as PDF.", action: "Type content or click Sample." },
    };
  }

  try {
    const doc = await PDFDocument.create();
    if (options.title) doc.setTitle(options.title);
    const fontRegular = await doc.embedFont(StandardFonts.Helvetica);
    const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);

    const dims: [number, number] = options.pageSize === "Letter" ? [612, 792] : [595.28, 841.89];
    const margin = 52;
    const maxWidth = dims[0] - margin * 2;
    const baseSize = options.fontSize ?? 11;

    const styledLines =
      options.source === "markdown"
        ? markdownToStyledLines(content)
        : options.source === "html"
          ? htmlToPlainLines(content).map((t) => ({ text: t, size: baseSize, bold: false }))
          : content.split(/\r?\n/).map((t) => ({ text: t, size: baseSize, bold: false }));

    let page = doc.addPage(dims);
    let y = dims[1] - margin;

    for (const entry of styledLines) {
      const font = entry.bold ? fontBold : fontRegular;
      const lineHeight = entry.size * 1.45;
      const words = entry.text.split(/\s+/);
      let currentLine = "";

      const flushLine = (textLine: string) => {
        if (y - lineHeight < margin) {
          page = doc.addPage(dims);
          y = dims[1] - margin;
        }
        const safeLine = textLine.replace(/[^\x20-\xFF]/g, "?");
        page.drawText(safeLine, { x: margin, y, size: entry.size, font, color: rgb(0.08, 0.08, 0.08) });
        y -= lineHeight;
      };

      if (!entry.text.trim()) {
        y -= lineHeight * 0.6;
        continue;
      }

      for (const word of words) {
        const candidate = currentLine ? `${currentLine} ${word}` : word;
        const safeCandidate = candidate.replace(/[^\x20-\xFF]/g, "?");
        if (font.widthOfTextAtSize(safeCandidate, entry.size) > maxWidth && currentLine) {
          flushLine(currentLine);
          currentLine = word;
        } else {
          currentLine = candidate;
        }
      }
      if (currentLine) flushLine(currentLine);
    }

    const bytes = await doc.save();
    return {
      ok: true,
      data: bytes,
      meta: { statusNote: `${doc.getPageCount()} PDF ${doc.getPageCount() === 1 ? "page" : "pages"} generated` },
    };
  } catch (err) {
    return {
      ok: false,
      error: {
        title: "PDF generation failed",
        reason: err instanceof Error ? err.message : "Could not build PDF document.",
        action: "Check input encoding or length.",
      },
    };
  }
}
