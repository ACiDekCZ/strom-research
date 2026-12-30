// GIF decoder: the first picture of the file (an animation shows its first frame), its transparent pixels on white
// paper. Pure TypeScript (LZW as GIF has it: least significant bit first, codes of 3–12 bits).

import type { RawImage } from "./image.ts";

export class GifError extends Error {}

/** The most pixels decoded (a preview of anything larger is refused, not run out of memory). */
const MAX_PIXELS = 150_000_000;

export function isGif(bytes: Uint8Array): boolean {
  return bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x38;
}

/** Whether the file ends within its first picture. */
export function gifCutShort(bytes: Uint8Array): boolean {
  if (bytes.length < 13) return true;
  let pos = 13 + (bytes[10]! & 0x80 ? 3 << ((bytes[10]! & 7) + 1) : 0);
  /** Past the blocks that begin here; undefined when the file ends before their end. */
  const past = (p: number): number | undefined => {
    while (p < bytes.length) {
      const n = bytes[p]!;
      if (!n) return p + 1;
      p += n + 1;
    }
    return undefined;
  };
  while (pos < bytes.length) {
    const kind = bytes[pos];
    if (kind === 0x2c) return past(pos + 11 + (bytes[pos + 9]! & 0x80 ? 3 << ((bytes[pos + 9]! & 7) + 1) : 0)) === undefined;
    if (kind !== 0x21) return false; // its end, or damaged: the decoder says which
    const next = past(pos + 2);
    if (next === undefined) return true;
    pos = next;
  }
  return true;
}

export function decodeGif(bytes: Uint8Array): RawImage {
  if (!isGif(bytes) || bytes.length < 13) throw new GifError("not a GIF file");
  const u16 = (p: number) => bytes[p]! | (bytes[p + 1]! << 8);
  let width = u16(6);
  let height = u16(8);
  const packed = bytes[10]!;
  let pos = 13;
  let global: Uint8Array | undefined;
  if (packed & 0x80) {
    const n = 3 << ((packed & 7) + 1);
    global = bytes.subarray(pos, pos + n);
    pos += n;
  }
  let transparent = -1;
  const skipBlocks = () => {
    while (pos < bytes.length) {
      const n = bytes[pos++]!;
      if (n === 0) return;
      pos += n;
    }
  };
  while (pos < bytes.length) {
    const kind = bytes[pos++]!;
    if (kind === 0x3b) break; // the end, and no picture
    if (kind === 0x21) {
      const label = bytes[pos++]!;
      if (label === 0xf9 && bytes[pos] === 4) {
        if (bytes[pos + 1]! & 1) transparent = bytes[pos + 4]!;
      }
      skipBlocks();
      continue;
    }
    if (kind !== 0x2c) throw new GifError("a GIF damaged before its first picture");
    const left = u16(pos);
    const top = u16(pos + 2);
    const w = u16(pos + 4);
    const h = u16(pos + 6);
    const flags = bytes[pos + 8]!;
    pos += 9;
    let palette = global;
    if (flags & 0x80) {
      const n = 3 << ((flags & 7) + 1);
      palette = bytes.subarray(pos, pos + n);
      pos += n;
    }
    if (!palette) palette = Uint8Array.from([0, 0, 0, 255, 255, 255]); // none given: black and white
    if (!width || !height) {
      width = left + w;
      height = top + h;
    }
    if (!width || !height || width * height > MAX_PIXELS) throw new GifError(`a GIF of ${width}×${height} pixels is too large`);
    const minSize = bytes[pos++]!;
    if (minSize < 2 || minSize > 11) throw new GifError("a GIF with a damaged picture");
    // the picture's data: sub-blocks joined
    const parts: Uint8Array[] = [];
    let total = 0;
    while (pos < bytes.length) {
      const n = bytes[pos++]!;
      if (n === 0) break;
      parts.push(bytes.subarray(pos, pos + n));
      total += n;
      pos += n;
    }
    // cut off before anything of the picture: none (one cut in the middle shows what it has)
    if (parts.every((p) => !p.length)) throw new GifError("a GIF cut off before its picture");
    const data = new Uint8Array(total);
    let at = 0;
    for (const p of parts) {
      data.set(p, at);
      at += p.length;
    }
    const indexes = lzw(data, minSize, w * h);
    const out = new Uint8Array(width * height * 3).fill(255);
    const rows = flags & 0x40 ? interlacedRows(h) : undefined;
    for (let r = 0; r < h; r++) {
      const y = top + (rows ? rows[r]! : r);
      if (y >= height) continue;
      for (let x = 0; x < w; x++) {
        const X = left + x;
        if (X >= width) break;
        const i = indexes[r * w + x]!;
        if (i === transparent || i * 3 + 2 >= palette.length) continue;
        const o = (y * width + X) * 3;
        out[o] = palette[i * 3]!;
        out[o + 1] = palette[i * 3 + 1]!;
        out[o + 2] = palette[i * 3 + 2]!;
      }
    }
    return { width, height, channels: 3, data: out };
  }
  throw new GifError("a GIF with no picture");
}

/** The rows of an interlaced picture in the order they come: every 8th from 0, every 8th from 4, every 4th from 2, every 2nd from 1. */
function interlacedRows(h: number): number[] {
  const rows: number[] = [];
  for (const [start, step] of [[0, 8], [4, 8], [2, 4], [1, 2]] as const) for (let y = start; y < h; y += step) rows.push(y);
  return rows;
}

/** LZW of GIF: `count` indexes (what is missing of a cut file stays 0). */
function lzw(data: Uint8Array, minSize: number, count: number): Uint8Array {
  const out = new Uint8Array(count);
  const clear = 1 << minSize;
  const end = clear + 1;
  const prefix = new Int32Array(4096);
  const suffix = new Uint8Array(4096);
  const length = new Int32Array(4096);
  const first = new Uint8Array(4096);
  for (let i = 0; i < clear; i++) {
    prefix[i] = -1;
    suffix[i] = i;
    first[i] = i;
    length[i] = 1;
  }
  let size = minSize + 1;
  let next = clear + 2;
  let prev = -1;
  let o = 0;
  let bits = 0;
  let acc = 0;
  let p = 0;
  while (o < count) {
    while (bits < size && p < data.length) {
      acc |= data[p++]! << bits;
      bits += 8;
    }
    if (bits < size) break;
    const code = acc & ((1 << size) - 1);
    acc >>>= size;
    bits -= size;
    if (code === clear) {
      size = minSize + 1;
      next = clear + 2;
      prev = -1;
      continue;
    }
    if (code === end) break;
    let c = code;
    if (prev !== -1 && next < 4096) {
      // the new entry: the previous string and the first of this one (of itself when it is the one being made)
      const f = code < next ? first[code]! : first[prev]!;
      prefix[next] = prev;
      suffix[next] = f;
      first[next] = first[prev]!;
      length[next] = length[prev]! + 1;
      next++;
      if (next === 1 << size && size < 12) size++;
    } else if (code >= next) break; // damaged
    if (c >= next) break;
    const len = length[c]!;
    let w = o + len - 1;
    while (c !== -1) {
      if (w < count) out[w] = suffix[c]!;
      w--;
      c = prefix[c]!;
    }
    o += len;
    prev = code;
  }
  return out;
}
