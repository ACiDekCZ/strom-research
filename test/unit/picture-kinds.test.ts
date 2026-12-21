// Previews of every kind of picture families keep (1220): a GIF (its first picture), a BMP, a TIFF (its first page:
// uncompressed, PackBits, LZW, Deflate, JPEG, CCITT fax Group 3 and 4, strips or tiles, palette, CMYK, 16 bits, turned
// by its Orientation) decoded by strom itself; a WebP through what the system converts with, else none. Samples
// made-up: the same patterns written here, and by libtiff, PIL (Python) and cwebp into test/fixtures/images.

import { test } from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { decodeBmp, isBmp } from "../../src/image/bmp.ts";
import { decodeGif } from "../../src/image/gif.ts";
import { decodeTiff, TiffError } from "../../src/image/tiff.ts";
import { decodeImage, decodePicture, pictureKind } from "../../src/image/index.ts";
import { upright, type RawImage } from "../../src/image/image.ts";
import { makeThumb } from "../../src/core/thumbs.ts";
import { StromError } from "../../src/core/errors.ts";
import { colours, faxRuns, halves, makeTiff, posterized } from "../image-samples.ts";

const fixtures = path.join(import.meta.dirname, "..", "fixtures", "images");
const read = (f: string) => new Uint8Array(fs.readFileSync(path.join(fixtures, f)));
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), "strom náhledy ěš "));
const W = 67;
const H = 41;
const grey = (img: RawImage): RawImage => ({ width: img.width, height: img.height, channels: 1, data: img.data.filter((_, i) => i % 3 === 0) });

function same(got: RawImage, want: RawImage, tolerance = 0, what = ""): void {
  assert.deepEqual([got.width, got.height, got.channels], [want.width, want.height, want.channels], what);
  let max = 0;
  let sum = 0;
  for (let i = 0; i < want.data.length; i++) {
    const d = Math.abs(got.data[i]! - want.data[i]!);
    max = Math.max(max, d);
    sum += d;
  }
  if (tolerance === 0) assert.equal(max, 0, `${what}: pixels differ`);
  else assert.ok(sum / want.data.length <= tolerance, `${what}: mean difference ${(sum / want.data.length).toFixed(2)}`);
}

test("GIF: the first picture of the file, interlaced or not, its transparent pixels on white paper", () => {
  const want = posterized(colours(W, H));
  for (const f of ["pic.gif", "pic-interlaced.gif", "pic-anim.gif"]) same(decodeGif(read(f)), want, 0, f);
  // transparent: the palette's first colour shows the paper
  const t = read("pic-transparent.gif");
  const first = [t[13]!, t[14]!, t[15]!];
  const img = decodeGif(t);
  let paper = 0;
  for (let i = 0; i < W * H; i++) {
    const px = [...img.data.subarray(i * 3, i * 3 + 3)];
    const orig = [...want.data.subarray(i * 3, i * 3 + 3)];
    if (orig.join() === first.join()) {
      assert.deepEqual(px, [255, 255, 255]);
      paper++;
    } else assert.deepEqual(px, orig);
  }
  assert.ok(paper > 0);
  // one pixel, no palette at all (black and white): no error
  const tiny = Uint8Array.from([...Buffer.from("GIF89a"), 1, 0, 1, 0, 0, 0, 0, 0x2c, 0, 0, 0, 0, 1, 0, 1, 0, 0, 2, 2, 0x44, 1, 0, 0x3b]);
  assert.deepEqual([...decodeGif(tiny).data], [0, 0, 0]);
  // cut short: what came is shown, no hang
  const cut = read("pic.gif").subarray(0, 600);
  assert.equal(decodeGif(cut).width, W);
});

/** A BMP written as Windows writes them. */
function makeBmp(img: RawImage, o: { bpp: 1 | 4 | 8 | 24 | 32; topDown?: boolean; rle8?: boolean }): Uint8Array {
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

test("BMP: 1, 4, 8, 24 and 32 bits a pixel, bit fields, RLE8, rows from the bottom or the top", () => {
  const want = colours(W, H);
  same(decodeBmp(makeBmp(want, { bpp: 24 })), want, 0, "24 bits, rows padded");
  same(decodeBmp(makeBmp(want, { bpp: 32, topDown: true })), want, 0, "32 bits, bit fields, from the top");
  const few = posterized(colours(W, H));
  same(decodeBmp(read("pic-8.bmp")), few, 0, "8 bits (PIL)");
  same(decodeBmp(makeBmp(few, { bpp: 8, rle8: true })), few, 0, "RLE8");
  const bw = halves(W, H);
  const bwRgb: RawImage = { width: W, height: H, channels: 3, data: bw.data.map((v) => (v < 128 ? 0 : 255)) };
  same(decodeBmp(makeBmp(bwRgb, { bpp: 1 })), bwRgb, 0, "1 bit");
  same(decodeBmp(makeBmp(bwRgb, { bpp: 4, topDown: true })), bwRgb, 0, "4 bits");
  // told by its content, not its name
  assert.ok(isBmp(makeBmp(want, { bpp: 24 })));
  assert.equal(pictureKind(makeBmp(want, { bpp: 24 })), "bmp");
  assert.ok(!isBmp(Buffer.from("BM is a text that begins so")));
});

test("TIFF: every compression archives and scanners write, strips or tiles, grey, palette, RGB, CMYK, 16 bits", () => {
  const rgb = colours(W, H);
  const g = grey(rgb);
  for (const compression of [1, 8, 32773] as const) {
    same(decodeTiff(makeTiff(rgb, { compression, rows: 16 })), rgb, 0, `RGB ${compression}`);
    same(decodeTiff(makeTiff(g, { compression, rows: 7 })), g, 0, `grey ${compression}`);
  }
  same(decodeTiff(makeTiff(rgb, { compression: 8, predictor: 2, rows: 16 })), rgb, 0, "Deflate with the predictor");
  same(decodeTiff(read("tiff-rgb-lzw-pred.tif")), rgb, 0, "LZW with the predictor (libtiff)");
  same(decodeTiff(read("tiff-rgb-tiled-lzw.tif")), rgb, 0, "tiles of LZW");
  same(decodeTiff(read("tiff-rgb-planar-zip.tif")), rgb, 0, "each colour its own plane");
  same(decodeTiff(read("tiff-cmyk-lzw.tif")), rgb, 0, "CMYK");
  same(decodeTiff(read("tiff-pal-lzw.tif")), posterized(rgb), 0, "palette");
  same(decodeTiff(read("tiff-grey16-zip-pred.tif")), g, 0, "16 bits, Deflate with the predictor");
  // JPEG inside: YCbCr, RGB, grey, tiles — near the picture (JPEG loses a little)
  for (const f of ["tiff-rgb-jpeg.tif", "tiff-rgb-jpeg-rgb.tif", "tiff-rgb-tiled-jpeg.tif"]) same(decodeTiff(read(f)), rgb, 12, f);
  same(decodeTiff(read("tiff-grey-jpeg.tif")), g, 4, "grey JPEG");
  // turned as its Orientation says
  const lying = makeTiff(halves(40, 20), { orientation: 6 });
  same(decodeTiff(lying), upright(halves(40, 20), 6), 0, "Orientation 6");
});

test("TIFF of a fax: Modified Huffman, Group 3 one- and two-dimensional, Group 4, bits from the lowest, white as zero", () => {
  const page = faxRuns(2700, 24);
  same(decodeTiff(makeTiff(page, { bilevel: true })), page, 0, "uncompressed bits");
  same(decodeTiff(makeTiff(page, { bilevel: true, whiteIsZero: true, compression: 32773 })), page, 0, "PackBits, white as zero");
  for (const f of ["tiff-fax-g4.tif", "tiff-fax-g4-lsb.tif", "tiff-fax-g4-whiteiszero.tif", "tiff-fax-g3-2d.tif", "tiff-fax-g3-1d-fill.tif", "tiff-fax-mh.tif"]) same(decodeTiff(read(f)), page, 0, f);
});

test("a picture too large or damaged: an error, never a hang or a crash", () => {
  const huge = makeTiff(halves(4, 4));
  const v = new DataView(huge.buffer);
  const dir = v.getUint32(4, true);
  // the width entry made 100 000 × the height 100 000
  for (let i = 0; i < v.getUint16(dir, true); i++) {
    const e = dir + 2 + i * 12;
    if (v.getUint16(e, true) === 256 || v.getUint16(e, true) === 257) v.setUint32(e + 8, 100_000, true);
  }
  assert.throws(() => decodeTiff(huge), TiffError);
  assert.throws(() => decodeTiff(read("tiff-fax-g4.tif").subarray(0, 300)));
  const g4 = read("tiff-fax-g4.tif").slice();
  for (let i = 8; i < 600; i += 7) g4[i] = 0xff;
  try {
    decodeTiff(g4);
  } catch {
    // damaged data said, or shown as far as it goes
  }
  assert.throws(() => decodePicture(Buffer.from("not a picture at all")));
});

test("previews of a GIF, a BMP and a TIFF made by strom itself; a WebP and an unreadable TIFF through the system, else none", () => {
  const root = tmp();
  const put = (name: string, bytes: Uint8Array) => {
    const f = path.join(root, name);
    fs.writeFileSync(f, bytes);
    return { f, sha: crypto.createHash("sha256").update(bytes).digest("hex") };
  };
  const none = { PATH: "", STROM_NO_CONVERT: "1" };
  const big = colours(600, 300);
  for (const [name, bytes] of [
    ["Lhota obrázek.gif", read("pic-anim.gif")],
    ["Lhoták.bmp", makeBmp(big, { bpp: 24 })],
    ["Lhota fax.tif", read("tiff-fax-g4.tif")],
    ["Лхота.tiff", makeTiff(big, { compression: 8 })],
  ] as const) {
    const { f, sha } = put(name, bytes);
    const thumb = makeThumb(root, f, sha, 256, none);
    const img = decodeImage(new Uint8Array(fs.readFileSync(thumb)));
    assert.ok(Math.max(img.width, img.height) <= 256, name);
    assert.ok(img.width > 0 && img.height > 0, name);
  }
  // nothing converts here: a WebP has none (the app shows its icon), an old-style JPEG TIFF neither
  const webp = put("Lhota.webp", read("pic.webp"));
  let e: unknown;
  try {
    makeThumb(root, webp.f, webp.sha, 128, none);
  } catch (err) {
    e = err;
  }
  assert.ok(e instanceof StromError);
  assert.equal(e.code, "thumb.type");
  const oldJpeg = makeTiff(halves(8, 8));
  const dv = new DataView(oldJpeg.buffer);
  const dir = dv.getUint32(4, true);
  for (let i = 0; i < dv.getUint16(dir, true); i++) if (dv.getUint16(dir + 2 + i * 12, true) === 259) dv.setUint16(dir + 2 + i * 12 + 8, 6, true);
  const old = put("Lhota starý.tif", oldJpeg);
  assert.throws(() => makeThumb(root, old.f, old.sha, 128, none), (err: unknown) => err instanceof StromError && err.code === "thumb.type");
  // the original never changed, no work folder left
  assert.deepEqual(fs.readdirSync(path.join(root, ".strom", "thumbs")).filter((f) => f.startsWith(".")), []);
});

// found 2026-12-21 (1221): a converter here that cannot convert a picture gave thumb.failed (the bridge's 500), not
// thumb.type (its 415: the app shows its icon). Stand-in programs found by their execute bit: none on Windows.
test("a TIFF strom does not read and a WebP the system's converter cannot convert: no preview of this kind (thumb.type), nothing kept", { skip: process.platform === "win32" }, () => {
  const root = tmp();
  const bin = path.join(root, "bin");
  fs.mkdirSync(bin);
  for (const c of ["sips", "magick"]) fs.writeFileSync(path.join(bin, c), "#!/bin/sh\necho 'Error: Cannot extract image from file' >&2\nexit 1\n", { mode: 0o755 });
  const env = { PATH: bin };
  const lzma = makeTiff(halves(8, 8));
  const dv = new DataView(lzma.buffer);
  const dir = dv.getUint32(4, true);
  for (let i = 0; i < dv.getUint16(dir, true); i++) if (dv.getUint16(dir + 2 + i * 12, true) === 259) dv.setUint16(dir + 2 + i * 12 + 8, 34925, true);
  assert.throws(() => decodeTiff(lzma), TiffError);
  for (const [name, bytes] of [
    ["Lhota LZMA.tif", lzma],
    ["Лхота.webp", read("pic.webp")],
  ] as const) {
    const f = path.join(root, name);
    fs.writeFileSync(f, bytes);
    const sha = crypto.createHash("sha256").update(bytes).digest("hex");
    let e: unknown;
    try {
      makeThumb(root, f, sha, 128, env);
    } catch (err) {
      e = err;
    }
    assert.ok(e instanceof StromError, name);
    assert.equal(e.code, "thumb.type", `${name}: ${e.message}`);
    assert.match(e.message, /Cannot extract image/u, name);
    assert.deepEqual(fs.readFileSync(f), Buffer.from(bytes), `${name}: the original as it was`);
  }
  // no preview kept, no work folder left
  assert.deepEqual(fs.readdirSync(path.join(root, ".strom", "thumbs")), []);
});
