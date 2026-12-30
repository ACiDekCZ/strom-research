// BMP decoder (Windows bitmaps): 1, 4, 8, 16, 24 and 32 bits a pixel, uncompressed, with bit fields or RLE, rows from
// the bottom or from the top; a JPEG or PNG inside one decoded as such. Pure TypeScript.

import type { RawImage } from "./image.ts";
import { decodeJpeg } from "./jpeg-decode.ts";
import { decodePng } from "./png.ts";

export class BmpError extends Error {}

const MAX_PIXELS = 150_000_000;

/** "BM" and an info header of a size Windows writes. */
export function isBmp(bytes: Uint8Array): boolean {
  if (bytes[0] !== 0x42 || bytes[1] !== 0x4d || bytes.length < 18) return false;
  const header = bytes[14]! | (bytes[15]! << 8) | (bytes[16]! << 16) | (bytes[17]! << 24);
  return [12, 16, 40, 52, 56, 64, 108, 124].includes(header);
}

/** Whether the file ends before the last row of its picture (a compressed one: before the size its header says). */
export function bmpCutShort(bytes: Uint8Array): boolean {
  if (bytes.length < 26) return true;
  const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const dataAt = v.getUint32(10, true);
  const old = v.getUint32(14, true) === 12;
  if (!old && bytes.length < 38) return true;
  const width = old ? v.getUint16(18, true) : v.getInt32(18, true);
  const height = Math.abs(old ? v.getInt16(20, true) : v.getInt32(22, true));
  const bpp = v.getUint16(old ? 24 : 28, true);
  const compression = old || v.getUint32(14, true) < 40 ? 0 : v.getUint32(30, true);
  if (compression !== 0 && compression !== 3 && compression !== 6) return dataAt + v.getUint32(34, true) > bytes.length;
  // the padding of the last row may be left out
  return dataAt + Math.floor((bpp * width + 31) / 32) * 4 * (height - 1) + Math.ceil((bpp * width) / 8) > bytes.length;
}

export function decodeBmp(bytes: Uint8Array): RawImage {
  if (!isBmp(bytes)) throw new BmpError("not a BMP file");
  const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const dataAt = v.getUint32(10, true);
  const header = v.getUint32(14, true);
  let width: number;
  let height: number;
  let bpp: number;
  let compression = 0;
  let colours = 0;
  let masks: number[] | undefined;
  if (header === 12) {
    width = v.getUint16(18, true);
    height = v.getInt16(20, true);
    bpp = v.getUint16(24, true);
  } else {
    width = v.getInt32(18, true);
    height = v.getInt32(22, true);
    bpp = v.getUint16(28, true);
    if (header >= 40) {
      compression = v.getUint32(30, true);
      colours = v.getUint32(46, true);
    }
    if (compression === 3 || compression === 6) {
      // bit fields: in the header from version 2 on, else right after it
      const at = header >= 52 ? 54 : 14 + header;
      masks = [v.getUint32(at, true), v.getUint32(at + 4, true), v.getUint32(at + 8, true)];
    }
  }
  const topDown = height < 0;
  height = Math.abs(height);
  if (compression === 4 || compression === 5) {
    const inside = bytes.subarray(dataAt);
    return compression === 4 ? decodeJpeg(inside) : decodePng(inside);
  }
  if (width <= 0 || height <= 0 || width * height > MAX_PIXELS) throw new BmpError(`a BMP of ${width}×${height} pixels cannot be read`);
  if (![1, 2, 4, 8, 16, 24, 32].includes(bpp)) throw new BmpError(`a BMP of ${bpp} bits a pixel cannot be read`);
  if (dataAt >= bytes.length) throw new BmpError("a BMP cut off before its picture");
  let palette: number[][] = [];
  if (bpp <= 8) {
    const entry = header === 12 ? 3 : 4;
    const n = Math.min(colours || 1 << bpp, 256);
    const at = 14 + header + (masks && header < 52 ? 12 : 0);
    for (let i = 0; i < n && at + i * entry + 2 < bytes.length; i++) {
      const p = at + i * entry;
      palette.push([bytes[p + 2]!, bytes[p + 1]!, bytes[p]!]);
    }
    if (!palette.length) palette = [[0, 0, 0], [255, 255, 255]];
  }
  const out = new Uint8Array(width * height * 3);
  const put = (x: number, y: number, r: number, g: number, b: number) => {
    const row = topDown ? y : height - 1 - y;
    const o = (row * width + x) * 3;
    out[o] = r;
    out[o + 1] = g;
    out[o + 2] = b;
  };
  const indexed = (x: number, y: number, i: number) => {
    const c = palette[i] ?? palette[0]!;
    put(x, y, c[0]!, c[1]!, c[2]!);
  };
  if (compression === 1 || compression === 2) {
    rle(bytes, dataAt, width, height, compression === 2, indexed);
    return { width, height, channels: 3, data: out };
  }
  if (compression !== 0 && compression !== 3 && compression !== 6) throw new BmpError(`a BMP compressed so (${compression}) cannot be read`);
  if (!masks) masks = bpp === 16 ? [0x7c00, 0x03e0, 0x001f] : [0xff0000, 0x00ff00, 0x0000ff];
  const field = masks.map((m) => {
    let shift = 0;
    while (m && !((m >>> shift) & 1)) shift++;
    let bits = 0;
    while ((m >>> (shift + bits)) & 1) bits++;
    return { m: m >>> 0, shift, max: (1 << bits) - 1 || 1 };
  });
  const take = (px: number, k: number) => {
    const f = field[k]!;
    return Math.round((((px & f.m) >>> f.shift) * 255) / f.max);
  };
  const stride = Math.floor((bpp * width + 31) / 32) * 4;
  for (let y = 0; y < height; y++) {
    const row = dataAt + y * stride;
    if (row + Math.ceil((bpp * width) / 8) > bytes.length) break; // a cut file: the rest stays black
    for (let x = 0; x < width; x++) {
      if (bpp === 24) put(x, y, bytes[row + x * 3 + 2]!, bytes[row + x * 3 + 1]!, bytes[row + x * 3]!);
      else if (bpp === 32) {
        const px = v.getUint32(row + x * 4, true);
        put(x, y, take(px, 0), take(px, 1), take(px, 2));
      } else if (bpp === 16) {
        const px = v.getUint16(row + x * 2, true);
        put(x, y, take(px, 0), take(px, 1), take(px, 2));
      } else {
        const bit = x * bpp;
        const i = (bytes[row + (bit >> 3)]! >> (8 - bpp - (bit & 7))) & ((1 << bpp) - 1);
        indexed(x, y, i);
      }
    }
  }
  return { width, height, channels: 3, data: out };
}

/** RLE8 or RLE4: rows from the bottom; what it skips stays the first colour of the palette. */
function rle(bytes: Uint8Array, at: number, width: number, height: number, four: boolean, set: (x: number, y: number, i: number) => void): void {
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) set(x, y, 0);
  let x = 0;
  let y = 0;
  let p = at;
  const one = (i: number) => {
    if (x < width && y < height) set(x, y, i);
    x++;
  };
  while (p + 1 < bytes.length && y < height) {
    const n = bytes[p++]!;
    const c = bytes[p++]!;
    if (n > 0) {
      for (let k = 0; k < n; k++) one(four ? (k & 1 ? c & 15 : c >> 4) : c);
      continue;
    }
    if (c === 0) {
      x = 0;
      y++;
    } else if (c === 1) break;
    else if (c === 2) {
      x += bytes[p++]!;
      y += bytes[p++]!;
    } else {
      // c pixels as they are, padded to a whole word
      const len = four ? Math.ceil(c / 2) : c;
      for (let k = 0; k < c; k++) {
        const b = bytes[p + (four ? k >> 1 : k)] ?? 0;
        one(four ? (k & 1 ? b & 15 : b >> 4) : b);
      }
      p += len + (len & 1);
    }
  }
}
