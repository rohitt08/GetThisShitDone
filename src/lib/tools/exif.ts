export interface ParsedExifInfo {
  width: number;
  height: number;
  hasExif: boolean;
  tags: Array<{ tag: string; value: string }>;
}

const IFD_TAGS: Record<number, string> = {
  0x010f: "Camera Make",
  0x0110: "Camera Model",
  0x0112: "Orientation",
  0x0131: "Software",
  0x0132: "DateTime",
  0x013b: "Artist",
  0x8298: "Copyright",
};

export function parseImageExifBinary(bytes: Uint8Array, width: number, height: number): ParsedExifInfo {
  const tags: Array<{ tag: string; value: string }> = [];
  let hasExif = false;

  if (bytes.length > 12 && bytes[0] === 0xff && bytes[1] === 0xd8) {
    let pos = 2;
    while (pos + 4 < bytes.length) {
      if (bytes[pos] !== 0xff) break;
      const marker = bytes[pos + 1]!;
      if (marker === 0xda || marker === 0xd9) break;
      const segLen = (bytes[pos + 2]! << 8) | bytes[pos + 3]!;
      if (marker === 0xe1 && pos + 10 < bytes.length) {
        const hdr = String.fromCharCode(bytes[pos + 4]!, bytes[pos + 5]!, bytes[pos + 6]!, bytes[pos + 7]!);
        if (hdr === "Exif") {
          hasExif = true;
          const tiffStart = pos + 10;
          const little = bytes[tiffStart] === 0x49 && bytes[tiffStart + 1] === 0x49;
          const view = new DataView(bytes.buffer, bytes.byteOffset + tiffStart, Math.max(0, bytes.length - tiffStart));
          if (view.byteLength >= 8) {
            const ifd0Off = view.getUint32(4, little);
            if (ifd0Off + 2 < view.byteLength) {
              const count = view.getUint16(ifd0Off, little);
              for (let i = 0; i < count && ifd0Off + 2 + (i + 1) * 12 <= view.byteLength; i++) {
                const entry = ifd0Off + 2 + i * 12;
                const tagId = view.getUint16(entry, little);
                const type = view.getUint16(entry + 2, little);
                const valCount = view.getUint32(entry + 4, little);
                const name = IFD_TAGS[tagId];
                if (!name) continue;
                if (type === 2 && valCount > 0 && valCount < 120) {
                  const strOff = valCount <= 4 ? entry + 8 : view.getUint32(entry + 8, little);
                  if (strOff + valCount <= view.byteLength) {
                    const txt = new TextDecoder("latin1")
                      .decode(bytes.subarray(tiffStart + strOff, tiffStart + strOff + valCount - 1))
                      .replace(/\0/g, "")
                      .trim();
                    if (txt) tags.push({ tag: name, value: txt });
                  }
                } else if (type === 3) {
                  tags.push({ tag: name, value: String(view.getUint16(entry + 8, little)) });
                }
              }
            }
          }
          break;
        }
      }
      if (segLen < 2) break;
      pos += 2 + segLen;
    }
  }

  return { width, height, hasExif, tags };
}
