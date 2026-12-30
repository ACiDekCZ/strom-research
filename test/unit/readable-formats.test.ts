// WebP, TIFF, GIF and BMP for reading (B102): the JPEG made of each as it is shown, by its content whatever its name
// says, every page of a TIFF, the orientation kept where a converter drops it without a word (dwebp), a damaged file and
// a missing converter said with why; a JPEG, a PNG, a HEIC and a PDF as before. Made-up pictures only.

import { test } from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { decodeImage, encodeImage, exifOrientationOf } from "../../src/image/index.ts";
import type { RawImage } from "../../src/image/image.ts";
import { StromError } from "../../src/core/errors.ts";
import { pictureToReadable, readableFile, readableSize, readableTypes, readsPages, WINRT_HEIC, WINRT_PICTURE, type Run } from "../../src/core/readable.ts";
import { halves, jpegWithOrientation, makeBmp, makeTiff, tiffOfPages, webpWithOrientation } from "../image-samples.ts";

const fixtures = path.join(import.meta.dirname, "..", "fixtures", "images");
const webp = new Uint8Array(fs.readFileSync(path.join(fixtures, "pic.webp"))); // 67×41
const gif = new Uint8Array(fs.readFileSync(path.join(fixtures, "pic.gif")));
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), "strom formats ěš "));
const sha = (f: string) => crypto.createHash("sha256").update(fs.readFileSync(f)).digest("hex");
const none = { STROM_NO_CONVERT: "1" };
const picture = (f: string) => decodeImage(new Uint8Array(fs.readFileSync(f)));
const put = (root: string, name: string, bytes: Uint8Array) => {
  const f = path.join(root, name);
  fs.writeFileSync(f, bytes);
  return f;
};
const failure = (f: () => unknown): StromError => {
  try {
    f();
  } catch (e) {
    assert.ok(e instanceof StromError, String(e));
    return e;
  }
  assert.fail("no error");
};
/** How light the middle of a side of a picture is: halves() is dark on its left, light on its right. */
const light = (img: RawImage, x: number, y: number) => img.data[(Math.floor(y * img.height) * img.width + Math.floor(x * img.width)) * img.channels]!;
const isDark = (img: RawImage, x: number, y: number) => light(img, x, y) < 90;
const flat = (w: number, h: number, grey: number): RawImage => ({ width: w, height: h, channels: 3, data: new Uint8Array(w * h * 3).fill(grey) });

/** An uncompressed TIFF with its directory before its picture (makeTiff writes it last). */
function directoryFirst(img: RawImage): Uint8Array {
  const at = 8 + 2 + 9 * 12 + 4;
  const b = Buffer.alloc(at + img.data.length);
  b.write("II*\0", "latin1");
  b.writeUInt32LE(8, 4);
  b.writeUInt16LE(9, 8);
  ([[256, img.width], [257, img.height], [258, 8], [259, 1], [262, 1], [273, at], [277, 1], [278, img.height], [279, img.width * img.height]] as const).forEach(([tag, v], i) => {
    b.writeUInt16LE(tag, 10 + i * 12);
    b.writeUInt16LE(4, 12 + i * 12);
    b.writeUInt32LE(1, 14 + i * 12);
    b.writeUInt32LE(v, 18 + i * 12);
  });
  return new Uint8Array(b);
}

/** A Linux with these programs alone, each giving what `make` writes (a stand-in found by its execute bit: not on Windows). */
function linux(root: string, programs: Record<string, (from: string, to: string) => void>): { env: Record<string, string>; run: Run; calls: string[][] } {
  const bin = path.join(root, "bin");
  fs.mkdirSync(bin, { recursive: true });
  for (const c of Object.keys(programs)) fs.writeFileSync(path.join(bin, c), "", { mode: 0o755 });
  const calls: string[][] = [];
  const run: Run = (cmd, args) => {
    calls.push([cmd, ...args]);
    try {
      programs[cmd]!(args[0]!.replace(/\[0\]$/, ""), args.at(-1)!);
    } catch (e) {
      return { status: 1, stdout: "", stderr: String(e instanceof Error ? e.message : e) };
    }
    return { status: 0, stdout: "", stderr: "" };
  };
  return { env: { PATH: bin }, run, calls };
}

test("a TIFF, a GIF and a BMP are read everywhere without a program: a JPEG of them, whatever the file is called; the original as it was", () => {
  const root = tmp();
  for (const [name, bytes, w, h] of [
    ["Křest.tif", makeTiff(halves(60, 40), { compression: 8 }), 60, 40],
    ["Лхота.jpg", makeTiff(halves(60, 40)), 60, 40],
    ["Lhota.bmp", makeBmp(halves(60, 40), { bpp: 24 }), 60, 40],
    ["Lhota.png", makeBmp(halves(60, 40), { bpp: 24 }), 60, 40],
    ["pic.jpeg", gif, 0, 0],
    ["bez přípony", gif, 0, 0],
  ] as const) {
    const file = put(root, name, bytes);
    const before = sha(file);
    const r = readableFile(root, file, { env: none });
    assert.equal(r.pages, 1, name);
    assert.match(r.file, /\.strom[\\/]converted[\\/][0-9a-f]{16}[\\/]1\.jpg$/, name);
    const img = picture(r.file);
    if (w) {
      assert.deepEqual([img.width, img.height], [w, h], name);
      assert.ok(isDark(img, 0.2, 0.5) && !isDark(img, 0.8, 0.5), name);
      assert.deepEqual(readableSize(root, file, { env: none }), { width: w, height: h }, name);
    }
    assert.equal(sha(file), before, `${name}: the original as it was`);
    assert.equal(failure(() => readableFile(root, file, { env: none, page: 2 })).code, "read.page", name);
  }
});

test("whole files of other writers are not taken for cut ones: every sample here, a picture before its directory and after it", () => {
  const root = tmp();
  const samples = fs.readdirSync(fixtures).filter((f) => /\.(tiff?|gif|bmp)$/.test(f));
  assert.ok(samples.length >= 3);
  for (const f of samples) assert.ok(readableSize(root, path.join(fixtures, f), { env: none }), f);
  assert.deepEqual(readableSize(root, put(root, "vpředu.tif", directoryFirst(flat(60, 40, 200))), { env: none }), { width: 60, height: 40 });
  for (const bpp of [1, 4, 8, 24, 32] as const) assert.ok(readableSize(root, put(root, `b${bpp}.bmp`, makeBmp(halves(33, 21), { bpp })), { env: none }), `${bpp}`);
  assert.ok(readableSize(root, put(root, "rle.bmp", makeBmp(halves(33, 21), { bpp: 8, rle8: true })), { env: none }));
});

test("a name says nothing: a JPEG or a PNG called .webp or .tif is read as it is, a text called .tif is no picture", () => {
  const root = tmp();
  for (const [name, bytes] of [["Lhota.webp", encodeImage(halves(10, 10), "png")], ["Lhota.tif", encodeImage(halves(10, 10), "jpeg")]] as const) {
    const file = put(root, name, bytes);
    assert.deepEqual(readableFile(root, file, { env: none }), { file, pages: 1, how: "as-is" });
  }
  const text = failure(() => readableFile(root, put(root, "Zápis.tif", Buffer.from("<html>403</html>")), { env: none }));
  assert.equal(text.code, "read.type");
  assert.match(text.message, /Zápis\.tif is no picture a reader reads .*or a damaged one/);
  assert.ok(readsPages(put(root, "bez přípony", makeBmp(halves(4, 4), { bpp: 24 }))) && readsPages("Lhota.WEBP") && !readsPages(put(root, "text.txt", Buffer.from("nic"))));
});

test("a TIFF of several pages: each page its own JPEG, turned as it says, how many there are, none past the last", () => {
  const root = tmp();
  const file = put(root, "Dopis.tif", tiffOfPages([
    makeTiff(flat(30, 40, 40), { compression: 8, rows: 7 }),
    makeTiff(halves(60, 20), { orientation: 6 }),
    makeTiff(flat(50, 10, 220), { compression: 32773 }),
  ]));
  const page = (n: number) => {
    const r = readableFile(root, file, { env: none, page: n });
    assert.equal(r.pages, 3);
    return picture(r.file);
  };
  const [a, b, c] = [page(1), page(2), page(3)];
  assert.deepEqual([[a.width, a.height], [b.width, b.height], [c.width, c.height]], [[30, 40], [20, 60], [50, 10]]);
  assert.ok(isDark(a, 0.5, 0.5) && !isDark(c, 0.5, 0.5));
  assert.ok(isDark(b, 0.5, 0.2) && !isDark(b, 0.5, 0.8), "turned a quarter to the right: its left is on the top");
  const past = failure(() => readableFile(root, file, { env: none, page: 4 }));
  assert.equal(past.code, "read.page");
  assert.match(past.message, /has 3 pages, no page 4/);
});

test("a WebP lying on its side is read upright where its converter drops the orientation without a word (dwebp), and where it keeps it", { skip: process.platform === "win32" }, () => {
  for (const [orient, dark] of [[1, [0.2, 0.5]], [3, [0.8, 0.5]], [6, [0.5, 0.2]], [8, [0.5, 0.8]]] as const) {
    // dwebp's PNG has the pixels as they lie; ImageMagick's JPEG the same and the EXIF with it
    for (const [program, picked] of [["dwebp", encodeImage(halves(67, 41), "png")], ["magick", jpegWithOrientation(halves(67, 41), orient)]] as const) {
      const root = tmp();
      const { env, run, calls } = linux(root, { [program]: (_from, to) => fs.writeFileSync(to, picked) });
      const file = put(root, "Fotka – Žofie.webp", webpWithOrientation(webp, 67, 41, orient));
      const r = readableFile(root, file, { env, platform: "linux", run });
      assert.equal(r.how, program);
      const bytes = new Uint8Array(fs.readFileSync(r.file));
      assert.equal(exifOrientationOf(bytes) ?? 1, 1, `${program} ${orient}: nothing left to turn`);
      const img = decodeImage(bytes);
      assert.deepEqual([img.width, img.height], orient > 4 ? [41, 67] : [67, 41], `${program} ${orient}`);
      assert.ok(isDark(img, dark[0], dark[1]) && !isDark(img, 1 - dark[0], 1 - dark[1]), `${program} ${orient}`);
      readableFile(root, file, { env, platform: "linux", run });
      assert.equal(calls.length, 1, "made once, then from the cache");
    }
  }
  // Windows decodes it as it lies too: the turn is strom's alone, never done twice
  assert.match(WINRT_PICTURE, /IgnoreExifOrientation/);
  assert.match(WINRT_HEIC, /RespectExifOrientation/);
});

test("the system's own converter gives a WebP as it lies, and strom turns it", { skip: process.platform !== "darwin" || !fs.existsSync("/usr/bin/sips") }, () => {
  const root = tmp();
  const env = { PATH: "/usr/bin:/bin" };
  const shown = (orient: number) => picture(readableFile(root, put(root, `o${orient}.webp`, webpWithOrientation(webp, 67, 41, orient)), { env }).file);
  const up = shown(1);
  const side = shown(6);
  assert.deepEqual([up.width, up.height, side.width, side.height], [67, 41, 41, 67]);
  // the upright one's top left is the turned one's top right
  for (const [x, y] of [[0.1, 0.1], [0.5, 0.3], [0.9, 0.8]] as const) assert.ok(Math.abs(light(up, x, y) - light(side, 1 - y, x)) < 40, `${x},${y}`);
});

test("damaged: said so, whatever kind, and nothing left of the try; the next try the same", { skip: process.platform === "win32" }, () => {
  const root = tmp();
  const { env, run, calls } = linux(root, { dwebp: () => { throw new Error("cannot decode"); } });
  const two = tiffOfPages([makeTiff(halves(60, 40)), makeTiff(halves(60, 40))]);
  const cut = (bytes: Uint8Array, at: number) => bytes.slice(0, Math.floor(bytes.length * at));
  for (const [name, bytes] of [
    ["začátek.tif", makeTiff(halves(60, 40), { compression: 8 }).slice(0, 60)],
    // its pages after the cut would go unsaid: the first page is whole
    ["druhá strana chybí.tif", two.slice(0, two.length / 2 + 40)],
    // the directory at the front, as other writers have it: the picture's end alone is missing
    ["konec chybí.tif", directoryFirst(flat(60, 40, 200)).slice(0, 2000)],
    ["začátek.bmp", makeBmp(halves(60, 40), { bpp: 24 }).slice(0, 40)],
    ["půlka.bmp", cut(makeBmp(halves(60, 40), { bpp: 24 }), 0.5)],
    ["začátek.gif", gif.slice(0, 40)],
    ["půlka.gif", cut(gif, 0.5)],
    ["začátek.webp", webp.slice(0, 60)],
    ["skoro celý.webp", cut(webp, 0.95)],
  ] as const) {
    const file = put(root, name, bytes);
    for (let i = 0; i < 2; i++) {
      const e = failure(() => readableFile(root, file, { env, platform: "linux", run }));
      assert.equal(e.code, "read.convert", `${name}: ${e.message}`);
      assert.ok(e.message.includes(name), e.message);
      assert.ok(e.hint, name);
    }
    assert.equal(readableSize(root, file, { env }), undefined, name);
  }
  assert.equal(calls.length, 0, "a file cut short is not given to a program: some show what is left of it as a whole picture");
  assert.deepEqual(fs.readdirSync(path.join(root, ".strom", "converted")), []);
});

test("a program that cannot convert a whole WebP: its words said, nothing kept", { skip: process.platform === "win32" }, () => {
  const root = tmp();
  const { env, run } = linux(root, { dwebp: () => { throw new Error("cannot decode: animated"); } });
  const e = failure(() => readableFile(root, put(root, "Lhota.webp", webp), { env, platform: "linux", run }));
  assert.deepEqual([e.code, /cannot decode: animated/.test(e.message)], ["read.convert", true]);
});

test("nothing converts a WebP here: said with what to install on Linux, a JPEG of it elsewhere; the name in the words is the one given", () => {
  const root = tmp();
  const file = put(root, "a1b2c3.webp", webp);
  for (const [platform, hint] of [["linux", /install dwebp .* or ImageMagick/], ["darwin", /save it as JPEG/], ["win32", /save it as JPEG/]] as const) {
    const e = failure(() => readableFile(root, file, { env: none, platform, name: "M0012 (Křest.webp)" }));
    assert.equal(e.code, "read.type");
    assert.match(e.message, /^M0012 \(Křest\.webp\): a WebP picture cannot be converted on this computer — the original stays as it is$/);
    assert.match(e.hint!, hint);
  }
  assert.ok(!readableTypes(none).includes("image/webp"));
});

test("a kind of TIFF strom does not read goes to the system, one page at a time; where nothing converts it, its kind is said", { skip: process.platform === "win32" }, () => {
  const root = tmp();
  // compression 34712 (JPEG 2000): written into the directory of a plain one
  const odd = (img: RawImage) => {
    const b = Buffer.from(makeTiff(img));
    const dir = b.readUInt32LE(4);
    for (let i = 0; i < b.readUInt16LE(dir); i++) if (b.readUInt16LE(dir + 2 + i * 12) === 259) b.writeUInt16LE(34712, dir + 2 + i * 12 + 8);
    return new Uint8Array(b);
  };
  const file = put(root, "Kniha.tif", tiffOfPages([odd(halves(20, 10)), odd(halves(30, 10))]));
  const seen: number[] = [];
  const { env, run } = linux(root, {
    magick: (from, to) => {
      const b = fs.readFileSync(from);
      seen.push(b.readUInt32LE(b.readUInt32LE(4) + 2 + 8)); // its first page's width
      fs.writeFileSync(to, encodeImage(halves(seen.at(-1)!, 10), "jpeg"));
    },
  });
  const r = readableFile(root, file, { env, platform: "linux", run, page: 2 });
  assert.deepEqual([r.pages, r.how, picture(r.file).width, seen], [2, "magick", 30, [30]]);
  const e = failure(() => readableFile(tmp(), file, { env: none, platform: "linux" }));
  assert.equal(e.code, "read.type");
  assert.match(e.message, /this TIFF \(.+\) cannot be converted on this computer/);
  assert.match(e.hint!, /install ImageMagick/);
  // the page alone never stays behind
  const out = path.join(root, "out");
  fs.mkdirSync(out);
  pictureToReadable(file, "tiff", out, { env, platform: "linux", run, page: 1 });
  assert.deepEqual(fs.readdirSync(out), ["picture.jpg"]);
});
