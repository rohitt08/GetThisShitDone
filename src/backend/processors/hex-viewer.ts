export interface HexDumpRow {
  offset: string;
  hexCols: string[];
  ascii: string;
}

export function buildHexDump(
  bytes: Uint8Array,
  maxBytes = 16384,
  bytesPerRow = 16
): { rows: HexDumpRow[]; truncated: boolean } {
  const limit = Math.min(bytes.length, maxBytes);
  const rows: HexDumpRow[] = [];
  for (let i = 0; i < limit; i += bytesPerRow) {
    const hexCols: string[] = [];
    let ascii = "";
    for (let j = 0; j < bytesPerRow; j++) {
      if (i + j < limit) {
        const b = bytes[i + j]!;
        hexCols.push(b.toString(16).toUpperCase().padStart(2, "0"));
        ascii += b >= 32 && b <= 126 ? String.fromCharCode(b) : ".";
      } else {
        hexCols.push("  ");
        ascii += " ";
      }
    }
    rows.push({
      offset: i.toString(16).toUpperCase().padStart(8, "0"),
      hexCols,
      ascii,
    });
  }
  return { rows, truncated: bytes.length > maxBytes };
}
