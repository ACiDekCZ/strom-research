// Made-up pictures and documents for the tests of reading: a JPEG with an EXIF orientation, a PDF of scans (one JPEG a
// page, a page turned by /Rotate, objects in an object stream), a PDF of text — never a photo of a real research.

import zlib from "node:zlib";
import { encodeImage } from "../src/image/index.ts";
import type { RawImage } from "../src/image/image.ts";

/** A picture of w×h: its left half dark, its right half light (where it went is seen after any turn). */
export function halves(w: number, h: number): RawImage {
  const data = new Uint8Array(w * h * 3);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) data.fill(x < w / 2 ? 20 : 235, (y * w + x) * 3, (y * w + x) * 3 + 3);
  return { width: w, height: h, channels: 3, data };
}

/** An EXIF APP1 segment with this orientation (big-endian TIFF, one entry). */
export function exifSegment(orient: number): Uint8Array {
  return Uint8Array.from([
    0xff, 0xe1, 0x00, 0x22, ...Buffer.from("Exif\0\0", "latin1"), ...Buffer.from("MM\0*", "latin1"),
    0, 0, 0, 8, 0, 1, 0x01, 0x12, 0, 3, 0, 0, 0, 1, 0, orient, 0, 0, 0, 0, 0, 0,
  ]);
}

/** A JPEG of the picture with an EXIF orientation right after its SOI. */
export function jpegWithOrientation(img: RawImage, orient: number): Uint8Array {
  const jpeg = encodeImage(img, "jpeg", 92);
  return Uint8Array.from([...jpeg.subarray(0, 2), ...exifSegment(orient), ...jpeg.subarray(2)]);
}

export interface PdfPage {
  /** A scan: the JPEG drawn over the whole page (its size the page's), else a page of text. */
  jpeg?: { bytes: Uint8Array; width: number; height: number };
  rotate?: number;
}

/**
 * A PDF of these pages. `objectStream`: the catalog, the page tree and the pages in a compressed object stream (as
 * PDF 1.5 writers do), the images and contents as streams of their own.
 */
export function makePdf(pages: PdfPage[], opts: { objectStream?: boolean } = {}): Uint8Array {
  const objs: (string | { dict: string; data: Uint8Array })[] = [];
  const add = (o: string | { dict: string; data: Uint8Array }) => objs.push(o) as number; // its number
  const catalog = add("");
  const tree = add("");
  const font = add("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>");
  const kids: number[] = [];
  const pageDicts: [number, string][] = [];
  for (const p of pages) {
    const w = p.jpeg ? p.jpeg.width : 595;
    const h = p.jpeg ? p.jpeg.height : 842;
    let res: string;
    let content: string;
    if (p.jpeg) {
      const img = add({ dict: `<< /Type /XObject /Subtype /Image /Width ${p.jpeg.width} /Height ${p.jpeg.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode`, data: p.jpeg.bytes });
      res = `<< /XObject << /Im0 ${img} 0 R >> >>`;
      content = `q ${w} 0 0 ${h} 0 0 cm /Im0 Do Q`;
    } else {
      res = `<< /Font << /F1 ${font} 0 R >> >>`;
      content = "BT /F1 36 Tf 72 700 Td (Testovaci stranka) Tj ET";
    }
    const c = add({ dict: "<< /Filter /FlateDecode", data: zlib.deflateSync(Buffer.from(content, "latin1")) });
    const page = add("");
    kids.push(page);
    pageDicts.push([page, `<< /Type /Page /Parent ${tree} 0 R /MediaBox [0 0 ${w} ${h}] /Resources ${res} /Contents ${c} 0 R${p.rotate ? ` /Rotate ${p.rotate}` : ""} >>`]);
  }
  const catalogDict = `<< /Type /Catalog /Pages ${tree} 0 R >>`;
  const treeDict = `<< /Type /Pages /Kids [${kids.map((k) => `${k} 0 R`).join(" ")}] /Count ${kids.length} >>`;
  const inStream: [number, string][] = [[catalog, catalogDict], [tree, treeDict], ...pageDicts];
  if (opts.objectStream) {
    const bodies = inStream.map(([, d]) => d + "\n");
    let at = 0;
    const header = inStream.map(([n], i) => {
      const s = `${n} ${at}`;
      at += Buffer.byteLength(bodies[i]!, "latin1");
      return s;
    }).join(" ") + "\n";
    const data = zlib.deflateSync(Buffer.from(header + bodies.join(""), "latin1"));
    add({ dict: `<< /Type /ObjStm /N ${inStream.length} /First ${Buffer.byteLength(header, "latin1")} /Filter /FlateDecode`, data });
    for (const [n] of inStream) objs[n - 1] = "";
  } else for (const [n, d] of inStream) objs[n - 1] = d;

  const parts: Buffer[] = [Buffer.from("%PDF-1.5\n%\xe2\xe3\xcf\xd3\n", "latin1")];
  const offsets: number[] = [];
  let size = parts[0]!.length;
  objs.forEach((o, i) => {
    if (o === "") return; // in the object stream
    offsets[i] = size;
    const b =
      typeof o === "string"
        ? Buffer.from(`${i + 1} 0 obj\n${o}\nendobj\n`, "latin1")
        : Buffer.concat([Buffer.from(`${i + 1} 0 obj\n${o.dict} /Length ${o.data.length} >>\nstream\n`, "latin1"), Buffer.from(o.data), Buffer.from("\nendstream\nendobj\n", "latin1")]);
    parts.push(b);
    size += b.length;
  });
  // no cross-reference table for the objects in the stream: readers that need one rebuild it; strom reads none
  const xref = [`xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`, ...objs.map((_, i) => (offsets[i] !== undefined ? `${String(offsets[i]).padStart(10, "0")} 00000 n \n` : "0000000000 65535 f \n"))].join("");
  parts.push(Buffer.from(`${xref}trailer\n<< /Size ${objs.length + 1} /Root ${catalog} 0 R >>\nstartxref\n${size}\n%%EOF\n`, "latin1"));
  return new Uint8Array(Buffer.concat(parts));
}

/** The picture with 4 levels a channel (at most 64 colours: a palette of a GIF or a TIFF keeps it exactly). */
export function posterized(img: RawImage): RawImage {
  return { ...img, data: img.data.map((v) => (v & 0xc0) | 0x20) };
}

/** A colour picture of w×h whose every pixel differs from its neighbours (a slip of a decoder shows). */
export function colours(w: number, h: number): RawImage {
  const data = new Uint8Array(w * h * 3);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const o = (y * w + x) * 3;
      data[o] = (x * 7 + y) % 256;
      data[o + 1] = (y * 5 + x * 3) % 256;
      data[o + 2] = ((x ^ y) * 3) % 256;
    }
  return { width: w, height: h, channels: 3, data };
}

/**
 * A black-and-white page of w×h as a grey picture (0 black, 255 white): rows of runs of every length the fax codes
 * have (make-up codes up to 2560 and past them), rows of short runs between (Group 3 and 4 code those against the row
 * above). The same every time.
 */
export function faxRuns(w: number, h: number): RawImage {
  const long = [0, 1, 2, 3, 4, 5, 7, 8, 9, 13, 17, 31, 33, 63, 64, 65, 127, 128, 200, 640, 1000, 1728, 1792, 1800, 2560, 2561];
  let seed = 7;
  const rand = (n: number) => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed % n;
  };
  const data = new Uint8Array(w * h).fill(255);
  for (let y = 0; y < h; y++) {
    let x = 0;
    let black = false;
    while (x < w) {
      const n = y % 3 ? long[rand(long.length)]! : rand(70);
      if (black) data.fill(0, y * w + x, y * w + Math.min(w, x + n));
      x += n;
      black = !black;
    }
  }
  return { width: w, height: h, channels: 1, data };
}

/**
 * A TIFF of the picture, little-endian, in strips of `rows` rows: uncompressed (1), Deflate (8) or PackBits (32773);
 * `bilevel`: a grey picture as 1 bit a pixel (BlackIsZero; `whiteIsZero` the other way), `predictor` 2: horizontal
 * differencing, `orientation` as EXIF's (1–8).
 */
export function makeTiff(img: RawImage, o: { compression?: 1 | 8 | 32773; rows?: number; bilevel?: boolean; whiteIsZero?: boolean; predictor?: 1 | 2; orientation?: number } = {}): Uint8Array {
  const { width: w, height: h, channels: c } = img;
  const compression = o.compression ?? 1;
  const rows = o.rows ?? h;
  const rowBytes = o.bilevel ? Math.ceil(w / 8) : w * c;
  const strips: Uint8Array[] = [];
  for (let y0 = 0; y0 < h; y0 += rows) {
    const n = Math.min(rows, h - y0);
    const raw = new Uint8Array(rowBytes * n);
    for (let y = 0; y < n; y++)
      for (let x = 0; x < w; x++) {
        if (o.bilevel) {
          const white = img.data[(y0 + y) * w + x]! >= 128;
          if (white !== !!o.whiteIsZero) raw[y * rowBytes + (x >> 3)]! |= 0x80 >> (x & 7);
        } else for (let k = 0; k < c; k++) raw[y * rowBytes + x * c + k] = img.data[((y0 + y) * w + x) * c + k]!;
      }
    if (o.predictor === 2)
      for (let y = 0; y < n; y++) for (let i = rowBytes - 1; i >= c; i--) raw[y * rowBytes + i] = (raw[y * rowBytes + i]! - raw[y * rowBytes + i - c]!) & 255;
    strips.push(compression === 8 ? new Uint8Array(zlib.deflateSync(raw)) : compression === 32773 ? packBits(raw) : raw);
  }
  const entries: [number, number, number[]][] = [
    [256, 4, [w]],
    [257, 4, [h]],
    [258, 3, o.bilevel ? [1] : Array(c).fill(8)],
    [259, 3, [compression]],
    [262, 3, [o.bilevel && o.whiteIsZero ? 0 : c === 3 ? 2 : 1]],
    [273, 4, []], // filled below
    [274, 3, [o.orientation ?? 1]],
    [277, 3, [o.bilevel ? 1 : c]],
    [278, 4, [rows]],
    [279, 4, strips.map((s) => s.length)],
    ...(o.predictor === 2 ? [[317, 3, [2]] as [number, number, number[]]] : []),
  ];
  // header, then the strips, then the values that do not fit in an entry, then the directory
  let at = 8;
  const offsets = strips.map((s) => {
    const p = at;
    at += s.length;
    return p;
  });
  entries[5]![2] = offsets; // 273
  // values and the directory on a word boundary
  const extra: Buffer[] = at & 1 ? [Buffer.alloc(1)] : [];
  at += at & 1;
  const dirEntries: Buffer[] = [];
  for (const [tag, type, vals] of entries) {
    const size = type === 3 ? 2 : 4;
    const data = Buffer.alloc(vals.length * size);
    vals.forEach((v, i) => (size === 2 ? data.writeUInt16LE(v, i * 2) : data.writeUInt32LE(v, i * 4)));
    const e = Buffer.alloc(12);
    e.writeUInt16LE(tag, 0);
    e.writeUInt16LE(type, 2);
    e.writeUInt32LE(vals.length, 4);
    if (data.length <= 4) data.copy(e, 8);
    else {
      e.writeUInt32LE(at, 8);
      extra.push(data);
      at += data.length + (data.length & 1);
      if (data.length & 1) extra.push(Buffer.alloc(1));
    }
    dirEntries.push(e);
  }
  const head = Buffer.from([0x49, 0x49, 0x2a, 0, 0, 0, 0, 0]);
  head.writeUInt32LE(at, 4);
  const count = Buffer.alloc(2);
  count.writeUInt16LE(entries.length);
  return new Uint8Array(Buffer.concat([head, ...strips, ...extra, count, ...dirEntries, Buffer.alloc(4)]));
}

/** TIFFs of one page each (makeTiff) as one TIFF of those pages, in their order: a scanner's document. */
export function tiffOfPages(pages: Uint8Array[]): Uint8Array {
  const parts: Buffer[] = [];
  let size = 0;
  let link = 4; // where the next page's directory is written: the header's own field first
  pages.forEach((page, i) => {
    const b = Buffer.from(page);
    const base = size;
    const dir = b.readUInt32LE(4);
    const n = b.readUInt16LE(dir);
    for (let k = 0; k < n; k++) {
      const e = dir + 2 + k * 12;
      const bytes = b.readUInt32LE(e + 4) * (b.readUInt16LE(e + 2) === 3 ? 2 : 4);
      // the strips' places, wherever they are written, then the place of what does not fit in the entry
      if (b.readUInt16LE(e) === 273) {
        const at = bytes > 4 ? b.readUInt32LE(e + 8) : e + 8;
        for (let j = 0; j < bytes; j += 4) b.writeUInt32LE(b.readUInt32LE(at + j) + base, at + j);
      }
      if (bytes > 4) b.writeUInt32LE(b.readUInt32LE(e + 8) + base, e + 8);
    }
    parts.push(b);
    size += b.length;
    if (size & 1) {
      parts.push(Buffer.alloc(1));
      size++;
    }
    if (i) {
      const whole = Buffer.concat(parts);
      whole.writeUInt32LE(base + dir, link);
      parts.splice(0, parts.length, whole);
    }
    link = base + dir + 2 + n * 12;
  });
  return new Uint8Array(Buffer.concat(parts));
}

/** A simple WebP (one VP8 or VP8L chunk) of w×h with an EXIF orientation, in the extended form a phone writes. */
export function webpWithOrientation(webp: Uint8Array, w: number, h: number, orient: number): Uint8Array {
  const chunk = (name: string, data: Uint8Array) => {
    const head = Buffer.alloc(8);
    head.write(name, "latin1");
    head.writeUInt32LE(data.length, 4);
    return Buffer.concat([head, data, Buffer.alloc(data.length & 1)]);
  };
  const vp8x = Buffer.alloc(10);
  vp8x[0] = 0x08; // it has an EXIF
  vp8x.writeUIntLE(w - 1, 4, 3);
  vp8x.writeUIntLE(h - 1, 7, 3);
  const exif = exifSegment(orient).subarray(10); // its TIFF alone, without the JPEG's segment and "Exif"
  const body = Buffer.concat([Buffer.from("WEBP", "latin1"), chunk("VP8X", vp8x), Buffer.from(webp).subarray(12), chunk("EXIF", exif)]);
  const head = Buffer.alloc(8);
  head.write("RIFF", "latin1");
  head.writeUInt32LE(body.length, 4);
  return new Uint8Array(Buffer.concat([head, body]));
}

function packBits(raw: Uint8Array): Uint8Array {
  const out: number[] = [];
  let p = 0;
  while (p < raw.length) {
    let run = 1;
    while (p + run < raw.length && run < 128 && raw[p + run] === raw[p]) run++;
    if (run > 1) {
      out.push(257 - run, raw[p]!);
      p += run;
      continue;
    }
    let lit = 1;
    while (p + lit < raw.length && lit < 128 && !(p + lit + 1 < raw.length && raw[p + lit] === raw[p + lit + 1])) lit++;
    out.push(lit - 1, ...raw.subarray(p, p + lit));
    p += lit;
  }
  return Uint8Array.from(out);
}

/** A BMP written as Windows writes them. */
export function makeBmp(img: RawImage, o: { bpp: 1 | 4 | 8 | 24 | 32; topDown?: boolean; rle8?: boolean }): Uint8Array {
  const { width: w, height: h } = img;
  const palette: number[][] = [];
  const index = (x: number, y: number) => {
    const c = [...img.data.subarray((y * w + x) * 3, (y * w + x) * 3 + 3)];
    let i = palette.findIndex((p) => p.join() === c.join());
    if (i < 0) i = palette.push(c) - 1;
    return i;
  };
  const rows: number[][] = [];
  for (let r = 0; r < h; r++) {
    const y = o.topDown ? r : h - 1 - r;
    const row: number[] = [];
    if (o.bpp === 24) for (let x = 0; x < w; x++) row.push(img.data[(y * w + x) * 3 + 2]!, img.data[(y * w + x) * 3 + 1]!, img.data[(y * w + x) * 3]!);
    else if (o.bpp === 32) for (let x = 0; x < w; x++) row.push(img.data[(y * w + x) * 3 + 2]!, img.data[(y * w + x) * 3 + 1]!, img.data[(y * w + x) * 3]!, 0);
    else if (o.rle8) {
      for (let x = 0; x < w; ) {
        const i = index(x, y);
        let n = 1;
        while (x + n < w && n < 255 && index(x + n, y) === i) n++;
        row.push(n, i);
        x += n;
      }
      row.push(0, 0);
    } else {
      const bits: number[] = [];
      for (let x = 0; x < w; x++) bits.push(index(x, y));
      for (let x = 0; x < w; x += 8 / o.bpp) {
        let b = 0;
        for (let k = 0; k < 8 / o.bpp; k++) b = (b << o.bpp) | (bits[x + k] ?? 0);
        row.push(b);
      }
    }
    if (!o.rle8) while (row.length % 4) row.push(0);
    rows.push(row);
  }
  if (o.rle8) rows.at(-1)!.push(0, 1);
  const pixels = Uint8Array.from(rows.flat());
  const pal = o.bpp <= 8 ? Uint8Array.from(palette.flatMap((c) => [c[2]!, c[1]!, c[0]!, 0])) : new Uint8Array(0);
  const masks = o.bpp === 32 ? Buffer.alloc(12) : Buffer.alloc(0);
  if (o.bpp === 32) [0xff0000, 0xff00, 0xff].forEach((m, i) => masks.writeUInt32LE(m, i * 4));
  const head = Buffer.alloc(54);
  const at = 54 + masks.length + pal.length;
  head.write("BM", 0, "latin1");
  head.writeUInt32LE(at + pixels.length, 2);
  head.writeUInt32LE(at, 10);
  head.writeUInt32LE(40, 14);
  head.writeInt32LE(w, 18);
  head.writeInt32LE(o.topDown ? -h : h, 22);
  head.writeUInt16LE(1, 26);
  head.writeUInt16LE(o.bpp, 28);
  head.writeUInt32LE(o.rle8 ? 1 : o.bpp === 32 ? 3 : 0, 30);
  head.writeUInt32LE(o.bpp <= 8 ? palette.length : 0, 46);
  return new Uint8Array(Buffer.concat([head, masks, pal, pixels]));
}
