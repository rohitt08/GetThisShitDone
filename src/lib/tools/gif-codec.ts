// Pure TypeScript GIF89a LZW Animated GIF Encoder + Frame Delay Control

function quantize6x6x6Palette(): number[] {
  const pal: number[] = [];
  for (let r = 0; r < 6; r++) {
    for (let g = 0; g < 6; g++) {
      for (let b = 0; b < 6; b++) {
        pal.push(r * 51, g * 51, b * 51);
      }
    }
  }
  while (pal.length < 256 * 3) pal.push(0, 0, 0);
  return pal;
}

const WEB216 = quantize6x6x6Palette();

function rgbaToPaletteIndices(rgba: Uint8ClampedArray): Uint8Array {
  const pixels = rgba.length / 4;
  const idx = new Uint8Array(pixels);
  for (let i = 0; i < pixels; i++) {
    const off = i * 4;
    const r = Math.min(5, Math.round(rgba[off]! / 51));
    const g = Math.min(5, Math.round(rgba[off + 1]! / 51));
    const b = Math.min(5, Math.round(rgba[off + 2]! / 51));
    idx[i] = r * 36 + g * 6 + b;
  }
  return idx;
}

function lzwEncodeGif(indices: Uint8Array, minCodeSize = 8): number[] {
  const clearCode = 1 << minCodeSize;
  const eoiCode = clearCode + 1;
  const bytes: number[] = [minCodeSize];
  const subBlock: number[] = [];

  let bitBuf = 0;
  let bitLen = 0;
  const pushCode = (code: number, width: number) => {
    bitBuf |= code << bitLen;
    bitLen += width;
    while (bitLen >= 8) {
      subBlock.push(bitBuf & 0xff);
      if (subBlock.length === 255) {
        bytes.push(255, ...subBlock);
        subBlock.length = 0;
      }
      bitBuf >>>= 8;
      bitLen -= 8;
    }
  };

  let codeSize = minCodeSize + 1;
  let nextCode = eoiCode + 1;
  let dict = new Map<string, number>();

  const resetDict = () => {
    dict = new Map();
    codeSize = minCodeSize + 1;
    nextCode = eoiCode + 1;
  };

  pushCode(clearCode, codeSize);
  resetDict();

  if (indices.length > 0) {
    let cur = String(indices[0]!);
    for (let i = 1; i < indices.length; i++) {
      const ch = String(indices[i]!);
      const combo = `${cur},${ch}`;
      if (dict.has(combo)) {
        cur = combo;
      } else {
        const outCode = cur.includes(",") ? dict.get(cur)! : Number(cur);
        pushCode(outCode, codeSize);
        if (nextCode < 4096) {
          dict.set(combo, nextCode++);
          if (nextCode > 1 << codeSize && codeSize < 12) codeSize += 1;
        } else {
          pushCode(clearCode, codeSize);
          resetDict();
        }
        cur = ch;
      }
    }
    const lastCode = cur.includes(",") ? dict.get(cur)! : Number(cur);
    pushCode(lastCode, codeSize);
  }

  pushCode(eoiCode, codeSize);
  if (bitLen > 0) subBlock.push(bitBuf & 0xff);
  if (subBlock.length > 0) bytes.push(subBlock.length, ...subBlock);
  bytes.push(0); // block terminator
  return bytes;
}

export interface GifFrameInput {
  width: number;
  height: number;
  rgba: Uint8ClampedArray;
  delayMs: number;
}

export function encodeAnimatedGif(frames: GifFrameInput[], loopCount = 0): Uint8Array {
  const first = frames[0];
  if (!first) return new Uint8Array();
  const w = first.width;
  const h = first.height;
  const out: number[] = [];

  const pushStr = (s: string) => {
    for (let i = 0; i < s.length; i++) out.push(s.charCodeAt(i));
  };
  const pushU16 = (v: number) => {
    out.push(v & 0xff, (v >> 8) & 0xff);
  };

  pushStr("GIF89a");
  pushU16(w);
  pushU16(h);
  out.push(0xf7, 0x00, 0x00); // GCT flag + 8-bit color + size 256
  out.push(...WEB216);

  // NETSCAPE2.0 looping extension
  out.push(0x21, 0xff, 0x0b);
  pushStr("NETSCAPE2.0");
  out.push(0x03, 0x01);
  pushU16(loopCount);
  out.push(0x00);

  for (const frame of frames) {
    const delayCs = Math.max(2, Math.round(frame.delayMs / 10));
    out.push(0x21, 0xf9, 0x04, 0x04);
    pushU16(delayCs);
    out.push(0x00, 0x00);

    out.push(0x2c);
    pushU16(0);
    pushU16(0);
    pushU16(frame.width);
    pushU16(frame.height);
    out.push(0x00);

    const indexed = rgbaToPaletteIndices(frame.rgba);
    out.push(...lzwEncodeGif(indexed, 8));
  }

  out.push(0x3b); // Trailer
  return new Uint8Array(out);
}
