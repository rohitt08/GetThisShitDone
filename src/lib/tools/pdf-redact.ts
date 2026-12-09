export interface PdfTextItem {
  str?: string;
  transform?: number[];
  width?: number;
  height?: number;
}

export interface RedactionBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface PositionedSpan {
  start: number;
  end: number;
  length: number;
  tx: number;
  ty: number;
  width: number;
  height: number;
}

/**
 * Reconstructs visual lines from PDF.js text items so phrases split across
 * multiple kerning/font runs still match and yield exact PDF-space boxes.
 */
export function findPdfRedactionBoxes(
  items: readonly PdfTextItem[],
  rawTerms: readonly string[]
): { boxes: RedactionBox[]; matchCount: number } {
  const terms = rawTerms.map((t) => t.trim().toLowerCase()).filter(Boolean);
  if (terms.length === 0 || items.length === 0) {
    return { boxes: [], matchCount: 0 };
  }

  const normalizedItems = items
    .filter((it) => Boolean(it.str) && Array.isArray(it.transform) && it.transform.length >= 6)
    .map((it) => {
      const tr = it.transform!;
      const tx = tr[4] ?? 0;
      const ty = tr[5] ?? 0;
      const height = Math.max(
        8,
        Math.hypot(tr[2] ?? 0, tr[3] ?? 0) || Math.hypot(tr[0] ?? 0, tr[1] ?? 0) || it.height || 12
      );
      const str = it.str!;
      const width = Math.max(4, it.width ?? str.length * height * 0.55);
      return { str, tx, ty, width, height };
    });

  // Group into horizontal text lines by baseline Y
  const lines: Array<{ y: number; items: typeof normalizedItems }> = [];
  for (const item of normalizedItems) {
    const tol = Math.max(3, item.height * 0.45);
    const line = lines.find((l) => Math.abs(l.y - item.ty) <= tol);
    if (line) {
      line.items.push(item);
    } else {
      lines.push({ y: item.ty, items: [item] });
    }
  }

  const boxes: RedactionBox[] = [];
  let matchCount = 0;

  for (const line of lines) {
    line.items.sort((a, b) => a.tx - b.tx);
    let lineText = "";
    const spans: PositionedSpan[] = [];

    for (let i = 0; i < line.items.length; i += 1) {
      const cur = line.items[i]!;
      const prev = i > 0 ? line.items[i - 1]! : null;
      if (prev) {
        const gap = cur.tx - (prev.tx + prev.width);
        if (
          gap > cur.height * 0.2 &&
          !lineText.endsWith(" ") &&
          !cur.str.startsWith(" ")
        ) {
          lineText += " ";
        }
      }
      const start = lineText.length;
      lineText += cur.str;
      spans.push({
        start,
        end: lineText.length,
        length: cur.str.length,
        tx: cur.tx,
        ty: cur.ty,
        width: cur.width,
        height: cur.height,
      });
    }

    const lowerLine = lineText.toLowerCase();
    for (const term of terms) {
      let fromIndex = 0;
      while (fromIndex <= lowerLine.length - term.length) {
        const foundAt = lowerLine.indexOf(term, fromIndex);
        if (foundAt === -1) break;
        const matchEnd = foundAt + term.length;
        matchCount += 1;

        for (const span of spans) {
          if (span.end <= foundAt || span.start >= matchEnd || span.length <= 0) continue;
          const localStart = Math.max(0, foundAt - span.start);
          const localEnd = Math.min(span.length, matchEnd - span.start);
          const ratioStart = localStart / span.length;
          const ratioEnd = localEnd / span.length;
          boxes.push({
            x: span.tx + span.width * ratioStart,
            y: span.ty,
            width: Math.max(4, span.width * (ratioEnd - ratioStart)),
            height: span.height,
          });
        }
        fromIndex = matchEnd;
      }
    }
  }

  return { boxes, matchCount };
}
