import type { ToolResult } from "@backend/catalog/types";

export interface FontMetadata {
  sfntVersion: string;
  numTables: number;
  tableTags: string[];
  unitsPerEm: number;
  numGlyphs: number;
  familyName: string;
  subfamilyName: string;
  versionString: string;
}

export function inspectFontBytes(bytes: Uint8Array): ToolResult<FontMetadata> {
  if (bytes.length < 16) {
    return { ok: false, error: { title: "File too small", reason: "Not a valid SFNT/WOFF font file.", action: "Drop a .ttf, .otf, or .woff file." } };
  }

  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const sig = String.fromCharCode(bytes[0]!, bytes[1]!, bytes[2]!, bytes[3]!);

  if (sig === "wOF2") {
    return {
      ok: true,
      data: {
        sfntVersion: "WOFF2 Compressed",
        numTables: view.getUint16(12, false),
        tableTags: ["WOFF2 (loaded via browser FontFace API)"],
        unitsPerEm: 1000,
        numGlyphs: 0,
        familyName: "WOFF2 Font",
        subfamilyName: "Regular",
        versionString: "WOFF 2.0",
      },
      meta: { statusNote: "WOFF2 Font detected" },
    };
  }

  if (sig === "wOFF") {
    return {
      ok: true,
      data: {
        sfntVersion: "WOFF 1.0",
        numTables: view.getUint16(12, false),
        tableTags: ["WOFF (loaded via browser FontFace API)"],
        unitsPerEm: 1000,
        numGlyphs: 0,
        familyName: "WOFF Font",
        subfamilyName: "Regular",
        versionString: "WOFF 1.0",
      },
      meta: { statusNote: "WOFF 1.0 Font detected" },
    };
  }

  const sfntNum = view.getUint32(0, false);
  const isTtf = sfntNum === 0x00010000 || sig === "true";
  const isOtf = sig === "OTTO";
  if (!isTtf && !isOtf) {
    return { ok: false, error: { title: "Unrecognized font header", reason: `Signature "${sig}" is not TTF/OTF/WOFF.`, action: "Upload .ttf, .otf, .woff, or .woff2." } };
  }

  const numTables = view.getUint16(4, false);
  const tables = new Map<string, { offset: number; length: number }>();
  for (let i = 0; i < numTables && 12 + i * 16 + 16 <= bytes.length; i++) {
    const off = 12 + i * 16;
    const tag = String.fromCharCode(bytes[off]!, bytes[off + 1]!, bytes[off + 2]!, bytes[off + 3]!);
    tables.set(tag, {
      offset: view.getUint32(off + 8, false),
      length: view.getUint32(off + 12, false),
    });
  }

  let unitsPerEm = 1000;
  const head = tables.get("head");
  if (head && head.offset + 20 <= bytes.length) {
    unitsPerEm = view.getUint16(head.offset + 18, false);
  }

  let numGlyphs = 0;
  const maxp = tables.get("maxp");
  if (maxp && maxp.offset + 6 <= bytes.length) {
    numGlyphs = view.getUint16(maxp.offset + 4, false);
  }

  let familyName = "Custom Font";
  let subfamilyName = "Regular";
  let versionString = "1.0";
  const nameTbl = tables.get("name");
  if (nameTbl && nameTbl.offset + 6 <= bytes.length) {
    const count = view.getUint16(nameTbl.offset + 2, false);
    const strOff = nameTbl.offset + view.getUint16(nameTbl.offset + 4, false);
    for (let i = 0; i < count && nameTbl.offset + 6 + (i + 1) * 12 <= bytes.length; i++) {
      const recOff = nameTbl.offset + 6 + i * 12;
      const platformId = view.getUint16(recOff, false);
      const nameId = view.getUint16(recOff + 6, false);
      const len = view.getUint16(recOff + 8, false);
      const off = strOff + view.getUint16(recOff + 10, false);
      if (off + len > bytes.length) continue;
      let text = "";
      if (platformId === 3 || platformId === 0) {
        for (let k = 0; k + 1 < len; k += 2) {
          text += String.fromCharCode(view.getUint16(off + k, false));
        }
      } else {
        text = new TextDecoder("latin1").decode(bytes.subarray(off, off + len));
      }
      if (nameId === 1 && text.trim()) familyName = text.trim();
      if (nameId === 2 && text.trim()) subfamilyName = text.trim();
      if (nameId === 5 && text.trim()) versionString = text.trim();
    }
  }

  return {
    ok: true,
    data: {
      sfntVersion: isOtf ? "OpenType CFF (OTF)" : "TrueType (TTF)",
      numTables,
      tableTags: Array.from(tables.keys()),
      unitsPerEm,
      numGlyphs,
      familyName,
      subfamilyName,
      versionString,
    },
    meta: { statusNote: `${familyName} · ${numGlyphs} glyphs` },
  };
}
