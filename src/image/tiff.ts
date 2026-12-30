// TIFF decoder: a page of the file (reduced pictures and masks among them are no pages), as archives and scanners write
// them — uncompressed, PackBits, LZW, Deflate, JPEG, CCITT fax (Group 3 and 4); strips or tiles; 1–16 bits a sample;
// black and white, grey, palette, RGB, CMYK and YCbCr (in a JPEG); turned as its Orientation says. Pure TypeScript.

import zlib from "node:zlib";
import { upright, type RawImage } from "./image.ts";
import { decodeFax } from "./ccitt.ts";
import { decodeJpeg } from "./jpeg-decode.ts";

export class TiffError extends Error {}

/** A TIFF damaged or cut off: no other program reads it either (a TiffError alone: a kind strom does not read). */
export class TiffDamaged extends TiffError {}

const MAX_PIXELS = 150_000_000;

export function isTiff(bytes: Uint8Array): boolean {
  return (bytes[0] === 0x49 && bytes[1] === 0x49 && bytes[2] === 0x2a && bytes[3] === 0) || (bytes[0] === 0x4d && bytes[1] === 0x4d && bytes[2] === 0 && bytes[3] === 0x2a);
}

type Tags = Map<number, number[] | Uint8Array>;

const SIZES: Record<number, number> = { 1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 6: 1, 7: 1, 8: 2, 9: 4, 10: 8, 11: 4, 12: 8, 13: 4 };

function readIfd(v: DataView, bytes: Uint8Array, at: number, le: boolean): { tags: Tags; next: number } {
  const tags: Tags = new Map();
  const n = v.getUint16(at, le);
  for (let i = 0; i < n; i++) {
    const e = at + 2 + i * 12;
    if (e + 12 > bytes.length) break;
    const tag = v.getUint16(e, le);
    const type = v.getUint16(e + 2, le);
    const count = v.getUint32(e + 4, le);
    const size = SIZES[type];
    if (!size) continue;
    const total = size * count;
    const p = total <= 4 ? e + 8 : v.getUint32(e + 8, le);
    if (p + total > bytes.length) continue;
    if (type === 1 || type === 2 || type === 6 || type === 7) {
      tags.set(tag, bytes.subarray(p, p + count));
      continue;
    }
    const vals: number[] = [];
    for (let k = 0; k < count; k++) {
      const q = p + k * size;
      if (type === 3) vals.push(v.getUint16(q, le));
      else if (type === 8) vals.push(v.getInt16(q, le));
      else if (type === 4 || type === 13) vals.push(v.getUint32(q, le));
      else if (type === 9) vals.push(v.getInt32(q, le));
      else if (type === 5) vals.push(v.getUint32(q, le) / (v.getUint32(q + 4, le) || 1));
      else if (type === 10) vals.push(v.getInt32(q, le) / (v.getInt32(q + 4, le) || 1));
      else if (type === 11) vals.push(v.getFloat32(q, le));
      else if (type === 12) vals.push(v.getFloat64(q, le));
    }
    tags.set(tag, vals);
  }
  const end = at + 2 + n * 12;
  return { tags, next: end + 4 <= bytes.length ? v.getUint32(end, le) : 0 };
}

const num = (tags: Tags, tag: number, d: number): number => {
  const t = tags.get(tag);
  return t && t.length ? Number(t[0]) : d;
};
const nums = (tags: Tags, tag: number): number[] => {
  const t = tags.get(tag);
  return t ? Array.from(t, Number) : [];
};

/** Longest side of a small picture beside a big one that is its preview, though the file does not say so. */
const PREVIEW_SIDE = 400;

/**
 * Where the pages of a TIFF begin (its directories), in their order: a reduced picture of another one, a mask, or a
 * small preview of the same shape as a page several times its size is no page. All of them such: the first directory.
 */
function pagesAt(bytes: Uint8Array): { at: number; tags: Tags }[] {
  if (!isTiff(bytes)) throw bytes[2] === 0x2b || bytes[3] === 0x2b ? new TiffError("a BigTIFF cannot be read") : new TiffDamaged("not a TIFF file");
  const le = bytes[0] === 0x49;
  const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const all: { at: number; tags: Tags }[] = [];
  const seen = new Set<number>();
  for (let at = bytes.length >= 8 ? v.getUint32(4, le) : 0; at && at + 2 <= bytes.length && !seen.has(at) && all.length < MAX_PAGES; ) {
    seen.add(at);
    const d = readIfd(v, bytes, at, le);
    all.push({ at, tags: d.tags });
    at = d.next;
  }
  if (!all.length) throw new TiffDamaged("a damaged TIFF: no picture in it");
  const size = (t: Tags) => ({ w: num(t, 256, 0), h: num(t, 257, 0) });
  // NewSubfileType: 1 a reduced picture, 4 a mask; the older SubfileType: 2 a reduced picture
  const full = all.filter((d) => !(num(d.tags, 254, 0) & 5) && num(d.tags, 255, 0) !== 2);
  const pages = full.filter(({ tags }) => {
    const { w, h } = size(tags);
    if (!w || !h || Math.max(w, h) > PREVIEW_SIDE) return true;
    return !full.some((o) => {
      const s = size(o.tags);
      return s.w >= 3 * w && s.h > 0 && Math.abs((s.w * h) / (s.h * w) - 1) < 0.05;
    });
  });
  return pages.length ? pages : [all[0]!];
}

/** Directories of a TIFF looked at, at most (a damaged file may give no end of them). */
const MAX_PAGES = 4096;

/** How many pages a TIFF has. */
export function tiffPages(bytes: Uint8Array): number {
  return pagesAt(bytes).length;
}

/**
 * Whether a page of a TIFF is not whole: a part of its picture lies past the end of the file, or the file says of
 * another page and ends before it (the pages there would be taken for all of them).
 */
export function tiffCutShort(bytes: Uint8Array, page = 1): boolean {
  const tags = pagesAt(bytes)[page - 1]?.tags;
  if (!tags) return false;
  const tiled = tags.has(322);
  const offsets = nums(tags, tiled ? 324 : 273);
  const counts = nums(tags, tiled ? 325 : 279);
  // a strip that says no length, or too much of one (some writers do): that it begins in the file is all to be known
  const plain = num(tags, 259, 1) === 1;
  if (offsets.some((o, i) => o >= bytes.length || (!plain && o + (counts[i] ?? 0) > bytes.length))) return true;
  if (plain && !tiled && offsets.length) {
    const planes = num(tags, 284, 1) === 2 ? num(tags, 277, 1) : 1;
    const row = Math.ceil((num(tags, 256, 0) * (planes > 1 ? 1 : num(tags, 277, 1)) * (nums(tags, 258)[0] ?? 1)) / 8);
    const height = num(tags, 257, 0);
    const rows = Math.min(height, num(tags, 278, height) || height);
    const last = height - (Math.ceil(height / rows) - 1) * rows;
    const perPlane = offsets.length / planes;
    if (offsets.some((o, i) => o + row * ((i + 1) % perPlane === 0 ? last : rows) > bytes.length)) return true;
  }
  const le = bytes[0] === 0x49;
  const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const seen = new Set<number>();
  let at = v.getUint32(4, le);
  while (at && !seen.has(at) && seen.size < MAX_PAGES) {
    if (at + 2 > bytes.length) return true;
    seen.add(at);
    at = readIfd(v, bytes, at, le).next;
  }
  return false;
}

/** How a page of a TIFF is to be turned to be seen as it is shown (its Orientation, 1–8), undefined when it says none. */
export function tiffOrientation(bytes: Uint8Array, page = 1): number | undefined {
  const d = pagesAt(bytes)[page - 1];
  const o = d ? num(d.tags, 274, 0) : 0;
  return o >= 1 && o <= 8 ? o : undefined;
}

/**
 * A TIFF as a file whose only page is this one, for a program that reads the first page alone: the same bytes, its
 * header at that page's directory and no directory after it.
 */
export function tiffPageAlone(bytes: Uint8Array, page: number): Uint8Array {
  const d = pagesAt(bytes)[page - 1];
  if (!d) throw new TiffError(`a TIFF with no page ${page}`);
  const le = bytes[0] === 0x49;
  const out = new Uint8Array(bytes);
  const v = new DataView(out.buffer);
  v.setUint32(4, d.at, le);
  const end = d.at + 2 + v.getUint16(d.at, le) * 12;
  if (end + 4 <= out.length) v.setUint32(end, 0, le);
  return out;
}

/** The picture of a page of a TIFF (the first unless asked), turned as its Orientation says. */
export function decodeTiff(bytes: Uint8Array, page = 1): RawImage {
  const le = bytes[0] === 0x49;
  const tags = pagesAt(bytes)[page - 1]?.tags;
  if (!tags) throw new TiffError(`a TIFF with no page ${page}`);
  const width = num(tags, 256, 0);
  const height = num(tags, 257, 0);
  if (!width || !height) throw new TiffDamaged("a damaged TIFF: its picture has no size");
  if (width * height > MAX_PIXELS) throw new TiffError(`a TIFF of ${width}×${height} pixels cannot be read`);
  const compression = num(tags, 259, 1);
  const photometric = num(tags, 262, compression >= 2 && compression <= 4 ? 0 : 1);
  const spp = num(tags, 277, 1);
  const bps = nums(tags, 258)[0] ?? 1;
  const planar = num(tags, 284, 1);
  const predictor = num(tags, 317, 1);
  const reversed = num(tags, 266, 1) === 2;
  const tiled = tags.has(322);
  const tw = tiled ? num(tags, 322, width) : width;
  const th = tiled ? num(tags, 323, height) : Math.min(height, num(tags, 278, height) || height);
  const offsets = nums(tags, tiled ? 324 : 273);
  const counts = nums(tags, tiled ? 325 : 279);
  if (!offsets.length) throw new TiffDamaged("a TIFF with no picture data");
  if (offsets.every((o) => o >= bytes.length)) throw new TiffDamaged("a TIFF cut off before its picture");
  if (![1, 2, 4, 8, 16].includes(bps)) throw new TiffError(`a TIFF of ${bps} bits a sample cannot be read`);
  if (num(tags, 339, 1) === 3) throw new TiffError("a TIFF of floating-point samples cannot be read");
  const across = Math.ceil(width / tw);
  const down = Math.ceil(height / th);
  const planes = planar === 2 ? spp : 1;
  const chunkSpp = planar === 2 ? 1 : spp;
  const fax = compression === 2 || compression === 3 || compression === 4;

  // JPEG: each strip or tile a JPEG of its own, the tables shared; decoded to RGB or grey straight away
  if (compression === 7) return decodeJpegTiff(bytes, tags, width, height, tw, th, across, down, offsets, counts, photometric);
  if (compression === 6) throw new TiffError("a TIFF of old-style JPEG cannot be read");
  if (photometric === 6) throw new TiffError("a TIFF of YCbCr not in a JPEG cannot be read");
  if (fax && (bps !== 1 || spp !== 1)) throw new TiffError("a damaged fax TIFF");

  // samples of the whole picture, plane by plane, each row whole bytes
  const rowBytes = Math.ceil((width * chunkSpp * bps) / 8);
  const planeBytes = rowBytes * height;
  const samples = new Uint8Array(planeBytes * planes);
  const chunkRow = Math.ceil((tw * chunkSpp * bps) / 8);
  for (let plane = 0; plane < planes; plane++) {
    for (let ty = 0; ty < down; ty++) {
      for (let tx = 0; tx < across; tx++) {
        const index = plane * across * down + ty * across + tx;
        const off = offsets[index];
        if (off === undefined) continue;
        const raw = bytes.subarray(off, off + (counts[index] ?? bytes.length - off));
        const rows = tiled ? th : Math.min(th, height - ty * th);
        let chunk: Uint8Array;
        if (fax) {
          const black = decodeFax(raw, tw, rows, { compression: compression as 2 | 3 | 4, t4: num(tags, 292, 0), reversed });
          // as samples of WhiteIsZero: 1 = black
          chunk = new Uint8Array(chunkRow * rows);
          for (let y = 0; y < rows; y++) for (let x = 0; x < tw; x++) if (black[y * tw + x]) chunk[y * chunkRow + (x >> 3)]! |= 0x80 >> (x & 7);
        } else {
          chunk = inflate(raw, compression, chunkRow * rows);
          if (reversed && bps < 8) chunk = chunk.map(reverseBits);
          if (predictor === 2) undoPredictor(chunk, chunkRow, rows, chunkSpp, bps, le);
          else if (predictor !== 1) throw new TiffError("a TIFF with a floating-point predictor cannot be read");
        }
        // into place
        const x0 = Math.ceil((tx * tw * chunkSpp * bps) / 8);
        const take = Math.min(chunkRow, rowBytes - x0);
        for (let y = 0; y < rows; y++) {
          const Y = ty * th + y;
          if (Y >= height) break;
          const from = y * chunkRow;
          if (from >= chunk.length) break;
          samples.set(chunk.subarray(from, Math.min(chunk.length, from + take)), plane * planeBytes + Y * rowBytes + x0);
        }
      }
    }
  }

  // samples to pixels
  const sample = (plane: number, x: number, y: number, s: number): number => {
    const bit = (x * chunkSpp + s) * bps;
    const p = plane * planeBytes + y * rowBytes;
    if (bps === 8) return samples[p + (bit >> 3)]!;
    if (bps === 16) return samples[p + (bit >> 3) + (le ? 1 : 0)]!; // the higher byte
    const val = (samples[p + (bit >> 3)]! >> (8 - bps - (bit & 7))) & ((1 << bps) - 1);
    return Math.round((val * 255) / ((1 << bps) - 1));
  };
  const at3 = (x: number, y: number, s: number) => (planar === 2 ? sample(s, x, y, 0) : sample(0, x, y, s));
  const extra = nums(tags, 338);
  const grey = photometric === 0 || photometric === 1 || photometric === 4;
  const out = new Uint8Array(width * height * (grey ? 1 : 3));
  const alphaOf = (x: number, y: number, first: number) => (extra[0] === 1 || extra[0] === 2) && spp > first ? at3(x, y, first) : 255;
  const flat = (val: number, a: number) => Math.round((val * a + 255 * (255 - a)) / 255);
  if (grey) {
    for (let y = 0; y < height; y++)
      for (let x = 0; x < width; x++) {
        let g = at3(x, y, 0);
        if (photometric === 0) g = 255 - g;
        out[y * width + x] = flat(g, alphaOf(x, y, 1));
      }
    return upright({ width, height, channels: 1, data: out }, num(tags, 274, 1));
  }
  if (photometric === 3) {
    const map = nums(tags, 320);
    const n = 1 << bps;
    if (map.length < n * 3) throw new TiffError("a palette TIFF with no palette");
    for (let y = 0; y < height; y++)
      for (let x = 0; x < width; x++) {
        const bit = x * chunkSpp * bps;
        const p = y * rowBytes;
        const q = p + (bit >> 3);
        const i = bps === 8 ? samples[q]! : bps === 16 ? (le ? samples[q]! | (samples[q + 1]! << 8) : (samples[q]! << 8) | samples[q + 1]!) : (samples[q]! >> (8 - bps - (bit & 7))) & (n - 1);
        const o = (y * width + x) * 3;
        out[o] = map[i]! >> 8;
        out[o + 1] = map[n + i]! >> 8;
        out[o + 2] = map[2 * n + i]! >> 8;
      }
    return upright({ width, height, channels: 3, data: out }, num(tags, 274, 1));
  }
  if (photometric === 2 || photometric === 5) {
    const cmyk = photometric === 5;
    const first = cmyk ? 4 : 3;
    if (spp < first) throw new TiffError("a damaged colour TIFF");
    for (let y = 0; y < height; y++)
      for (let x = 0; x < width; x++) {
        const a = alphaOf(x, y, first);
        const o = (y * width + x) * 3;
        if (cmyk) {
          const k = 255 - at3(x, y, 3);
          for (let c = 0; c < 3; c++) out[o + c] = flat(Math.round(((255 - at3(x, y, c)) * k) / 255), a);
        } else for (let c = 0; c < 3; c++) out[o + c] = flat(at3(x, y, c), a);
      }
    return upright({ width, height, channels: 3, data: out }, num(tags, 274, 1));
  }
  throw new TiffError(`a TIFF of this colour model (${photometric}) cannot be read`);
}

function reverseBits(b: number): number {
  b = ((b & 0xf0) >> 4) | ((b & 0x0f) << 4);
  b = ((b & 0xcc) >> 2) | ((b & 0x33) << 2);
  return ((b & 0xaa) >> 1) | ((b & 0x55) << 1);
}

/** A strip or tile uncompressed (`size`: what it should give; a short one is padded with zeros). */
function inflate(raw: Uint8Array, compression: number, size: number): Uint8Array {
  let data: Uint8Array;
  if (compression === 1) data = raw;
  else if (compression === 32773) data = packBits(raw, size);
  else if (compression === 5) data = lzw(raw, size);
  else if (compression === 8 || compression === 32946) {
    try {
      data = new Uint8Array(zlib.inflateSync(raw));
    } catch {
      data = new Uint8Array(zlib.inflateSync(raw, { finishFlush: zlib.constants.Z_SYNC_FLUSH }));
    }
  } else throw new TiffError(`a TIFF compressed so (${compression}) cannot be read`);
  if (data.length >= size) return data.subarray(0, size);
  const full = new Uint8Array(size);
  full.set(data);
  return full;
}

function packBits(raw: Uint8Array, size: number): Uint8Array {
  const out = new Uint8Array(size);
  let o = 0;
  let p = 0;
  while (p < raw.length && o < size) {
    const n = (raw[p++]! << 24) >> 24;
    if (n >= 0) {
      const len = Math.min(n + 1, size - o);
      out.set(raw.subarray(p, p + len), o);
      o += len;
      p += n + 1;
    } else if (n !== -128) {
      const len = Math.min(1 - n, size - o);
      out.fill(raw[p++] ?? 0, o, o + len);
      o += len;
    }
  }
  return out;
}

/** LZW as TIFF has it: most significant bit first, the code growing one code early. */
function lzw(raw: Uint8Array, size: number): Uint8Array {
  const out = new Uint8Array(size);
  const prefix = new Int32Array(4096);
  const suffix = new Uint8Array(4096);
  const length = new Int32Array(4096);
  const first = new Uint8Array(4096);
  for (let i = 0; i < 256; i++) {
    prefix[i] = -1;
    suffix[i] = i;
    first[i] = i;
    length[i] = 1;
  }
  let width = 9;
  let next = 258;
  let prev = -1;
  let o = 0;
  let bits = 0;
  let acc = 0;
  let p = 0;
  while (o < size) {
    while (bits < width && p < raw.length) {
      acc = ((acc << 8) | raw[p++]!) & 0xffffff;
      bits += 8;
    }
    if (bits < width) break;
    const code = (acc >> (bits - width)) & ((1 << width) - 1);
    bits -= width;
    if (code === 256) {
      width = 9;
      next = 258;
      prev = -1;
      continue;
    }
    if (code === 257) break;
    if (prev === -1) {
      if (code > 255) break;
      out[o++] = code;
      prev = code;
      continue;
    }
    if (code > next || next >= 4096) break;
    const f = code < next ? first[code]! : first[prev]!;
    prefix[next] = prev;
    suffix[next] = f;
    first[next] = first[prev]!;
    length[next] = length[prev]! + 1;
    next++;
    if (next + 1 >= 1 << width && width < 12) width++;
    let c = code;
    const len = length[c]!;
    let w = o + len - 1;
    while (c !== -1) {
      if (w < size) out[w] = suffix[c]!;
      w--;
      c = prefix[c]!;
    }
    o += len;
    prev = code;
  }
  return out;
}

/** Horizontal differencing undone: each sample the sum of those before it in its row. */
function undoPredictor(chunk: Uint8Array, rowBytes: number, rows: number, spp: number, bps: number, le: boolean): void {
  if (bps === 8) {
    for (let y = 0; y < rows; y++) {
      const r = y * rowBytes;
      for (let i = spp; i < rowBytes; i++) chunk[r + i] = (chunk[r + i]! + chunk[r + i - spp]!) & 255;
    }
  } else if (bps === 16) {
    const v = new DataView(chunk.buffer, chunk.byteOffset, chunk.byteLength);
    for (let y = 0; y < rows; y++) {
      const r = y * rowBytes;
      for (let i = spp; i < rowBytes / 2; i++) v.setUint16(r + i * 2, (v.getUint16(r + i * 2, le) + v.getUint16(r + (i - spp) * 2, le)) & 0xffff, le);
    }
  } else throw new TiffError(`a TIFF with a predictor of ${bps} bits cannot be read`);
}

function decodeJpegTiff(bytes: Uint8Array, tags: Tags, width: number, height: number, tw: number, th: number, across: number, down: number, offsets: number[], counts: number[], photometric: number): RawImage {
  const tables = tags.get(347);
  const t = tables instanceof Uint8Array && tables.length > 4 ? tables.subarray(0, tables.length - 2) : undefined; // its SOI, no EOI
  // an RGB TIFF's JPEG is not YCbCr: an Adobe segment says so to the decoder
  const adobeRgb = photometric === 2 ? Uint8Array.from([0xff, 0xee, 0, 14, 0x41, 0x64, 0x6f, 0x62, 0x65, 0, 100, 0, 0, 0, 0, 0]) : undefined;
  let out: RawImage | undefined;
  for (let ty = 0; ty < down; ty++)
    for (let tx = 0; tx < across; tx++) {
      const i = ty * across + tx;
      const off = offsets[i];
      if (off === undefined) continue;
      const raw = bytes.subarray(off, off + (counts[i] ?? bytes.length - off));
      const body = raw[0] === 0xff && raw[1] === 0xd8 ? raw.subarray(2) : raw;
      const parts = [Uint8Array.from([0xff, 0xd8]), ...(adobeRgb ? [adobeRgb] : []), ...(t ? [t.subarray(2)] : []), body];
      const whole = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
      let at = 0;
      for (const p of parts) {
        whole.set(p, at);
        at += p.length;
      }
      const img = decodeJpeg(whole);
      out ??= { width, height, channels: img.channels, data: new Uint8Array(width * height * img.channels) };
      const c = out.channels;
      for (let y = 0; y < Math.min(img.height, th); y++) {
        const Y = ty * th + y;
        if (Y >= height) break;
        for (let x = 0; x < Math.min(img.width, tw); x++) {
          const X = tx * tw + x;
          if (X >= width) break;
          for (let k = 0; k < c; k++) out.data[(Y * width + X) * c + k] = img.data[(y * img.width + x) * img.channels + (img.channels === c ? k : 0)]!;
        }
      }
    }
  if (!out) throw new TiffError("a TIFF with no picture data");
  return upright(out, num(tags, 274, 1));
}
