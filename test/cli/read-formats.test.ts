// Images that are no JPEG or PNG, read on every way strom reads (B102): the readers of a book, their crops and halves, a
// blind reader, the finder and the checker of an entry, the writer of its words, a source read again, the files of the
// material sorted, a document of several pages, a view of the agent (the bridge: live-read.test; a result looked at:
// result-review.test) — each gets the JPEG made of the image, as it is shown, whatever its file is called; what cannot
// be read is said with why, no reader is started for it and the others are read. Made-up pictures and names only.

import { test } from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { decodeImage, encodeImage } from "../../src/image/index.ts";
import type { RawImage } from "../../src/image/image.ts";
import type { Media } from "../../src/core/model.ts";
import { Tree } from "../../src/core/tree.ts";
import { hasGit, World } from "../helpers.ts";
import { jpegWithOrientation, makeBmp, makeTiff, tiffOfPages, webpWithOrientation } from "../image-samples.ts";

// a WebP converted by a stand-in found by its execute bit: not on Windows
const opts = { skip: !hasGit || process.platform === "win32", timeout: 240_000 };
const fixtures = path.join(import.meta.dirname, "..", "fixtures", "images");

const W = 1600;
const H = 1200;
const COLOURS = { red: [200, 30, 30], green: [30, 160, 30], blue: [30, 30, 200], yellow: [220, 210, 40] } as const;
type Colour = keyof typeof COLOURS;
/** Red and green above, blue and yellow below: what a reader was given of an image is told by its colours. */
function quarters(w = W, h = H): RawImage {
  const data = new Uint8Array(w * h * 3);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) data.set(COLOURS[y < h / 2 ? (x < w / 2 ? "red" : "green") : x < w / 2 ? "blue" : "yellow"], (y * w + x) * 3);
  return { width: w, height: h, channels: 3, data };
}
/** The picture as it lies in a file whose orientation is 6: shown, it is the picture again. */
function lying(img: RawImage): RawImage {
  const { width: w, height: h } = img;
  const data = new Uint8Array(w * h * 3);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) for (let k = 0; k < 3; k++) data[((w - 1 - x) * h + y) * 3 + k] = img.data[(y * w + x) * 3 + k]!;
  return { width: h, height: w, channels: 3, data };
}
const colourAt = (img: RawImage, x: number, y: number): Colour => {
  const p = (Math.floor(y * img.height) * img.width + Math.floor(x * img.width)) * img.channels;
  const far = (c: Colour) => COLOURS[c].reduce((n, v, i) => n + Math.abs(v - img.data[p + i]!), 0);
  return (Object.keys(COLOURS) as Colour[]).sort((a, b) => far(a) - far(b))[0]!;
};
// (between the lines of a grid, which are at tenths)
const corners = (img: RawImage) => [colourAt(img, 0.23, 0.23), colourAt(img, 0.77, 0.23), colourAt(img, 0.23, 0.77), colourAt(img, 0.77, 0.77)];
const WHOLE = ["red", "green", "blue", "yellow"];

// a reader that keeps the pictures it was given (one folder a reader) and reports nothing found; of an entry: where it
// is, that its cut-out is right, its words
const READER = `import fs from "node:fs";
import path from "node:path";
const p = process.env.STROM_PROMPT ?? "";
const dir = fs.mkdtempSync(path.join(process.env.SEEN, "r" + String(fs.readdirSync(process.env.SEEN).length).padStart(2, "0") + "-"));
fs.writeFileSync(path.join(dir, "prompt.txt"), p);
for (const m of p.matchAll(/^[^\\/\\n]*?(M\\d{4}|open|page \\d+|cut-out)[^\\/\\n]*: (\\/[^\\n]*\\.(?:jpg|png))/gm)) fs.copyFileSync(m[2], path.join(dir, String(fs.readdirSync(dir).length).padStart(2, "0") + " " + m[1] + path.extname(m[2])));
const report = /Write your report to (.+?) AS YOU GO/.exec(p)?.[1];
let out = "";
if (p.includes("find that entry on it")) for (const m of p.matchAll(/^### (S\\d{4}) — .*\\n(?:(?!###)[\\s\\S])*?^image (M\\d{4}):/gm)) out += "## " + m[1] + " · " + m[2] + "\\nresult: found\\nregion: 0.6,0.1,0.3,0.3\\n\\n";
else if (p.includes("cut-out of a scan")) for (const m of p.matchAll(/^### (S\\d{4}) · (M\\d{4}) — /gm)) out += "## " + m[1] + " · " + m[2] + "\\nverdict: ok\\n\\n";
else if (p.includes("write the entry's words")) for (const m of p.matchAll(/^### (S\\d{4}) — /gm)) out += "## " + m[1] + "\\nresult: read\\ntranscript:\\nJoannes Lhoták\\n\\n";
else if (p.includes("hold the words against it")) for (const m of p.matchAll(/^### (S\\d{4}) — /gm)) out += "## " + m[1] + "\\nverdict: ok\\ntranscript:\\nwhy: as written\\n\\n";
else if (/^- M\\d{4} · image /m.test(p)) for (const n of new Set([...p.matchAll(/^- (M\\d{4}) · image (\\d+)/gm)].map((m) => m[2] + " · " + m[1]))) out += "## Image " + n + "\\nresult: nothing\\n\\n";
else {
  fs.writeFileSync(report, fs.readFileSync(report, "utf8").replace("<!-- next block -->", "## Document\\nkind: other\\nlanguage: cs\\nlegible: yes\\n\\n## Entry e1 · page 1\\nregion: 0.05,0.3,0.9,0.2\\ntranscript: Jan Lhoták\\ntranslation: Jan Lhoták\\n\\n## Context\\ncontext: List.\\n\\ndone: 1 entries\\n<!-- next block -->"));
  process.exit(0);
}
fs.appendFileSync(report, out);
`;

const webp = new Uint8Array(fs.readFileSync(path.join(fixtures, "pic.webp")));

/** A research whose WebPs are converted by a stand-in that gives them lying, as their file has them (nothing said of it). */
async function research(): Promise<{ w: World; dir: string; seen: () => { prompt: string; pictures: { of: string; img: RawImage }[] }[] }> {
  const w = new World();
  await w.withTree("Lhotákovi");
  const bin = path.join(w.dir, "převodníky");
  fs.mkdirSync(bin);
  fs.writeFileSync(path.join(bin, "lying.png"), encodeImage(lying(quarters()), "png"));
  // sips on macOS, magick or dwebp on Linux: the picture asked for is their last argument
  for (const c of ["sips", "magick", "dwebp"]) fs.writeFileSync(path.join(bin, c), `#!/bin/sh\nfor a; do :; done\ncp '${path.join(bin, "lying.png")}' "$a"\n`, { mode: 0o755 });
  const kept = path.join(w.dir, "viděno");
  fs.mkdirSync(kept);
  fs.writeFileSync(path.join(w.dir, "reader.mjs"), READER);
  Object.assign(w.env, { PATH: `${bin}${path.delimiter}${w.env.PATH ?? process.env.PATH ?? ""}`, STROM_RUNNER_SCRIPT: path.join(w.dir, "reader.mjs"), SEEN: kept });
  await w.ok(["recordset", "add", "Kniha N 1850-1870", "--kinds", "baptism", "--places", "Lhota", "--years", "1850-1870"]);
  const dir = path.join(w.dir, "kniha ř");
  fs.mkdirSync(dir);
  let from = 0;
  const seen = () => {
    const all = fs.readdirSync(kept).sort();
    const now = all.slice(from);
    from = all.length;
    return now.map((r) => ({
      prompt: fs.readFileSync(path.join(kept, r, "prompt.txt"), "utf8"),
      pictures: fs.readdirSync(path.join(kept, r)).filter((f) => f !== "prompt.txt").sort().map((f) => ({ of: /(M\d{4}|open|page \d+|cut-out)/.exec(f)![1]!, img: decodeImage(new Uint8Array(fs.readFileSync(path.join(kept, r, f)))) })),
    }));
  };
  return { w, dir, seen };
}

/** The same picture in every format, two of them lying on their side, two under the name of another. */
const EVERY: [name: string, bytes: () => Uint8Array][] = [
  ["s01.jpg", () => encodeImage(quarters(), "jpeg", 92)],
  ["s02.tif", () => makeTiff(lying(quarters()), { compression: 8, orientation: 6 })],
  ["s03.bmp", () => makeBmp(quarters(), { bpp: 24 })],
  ["s04.webp", () => webpWithOrientation(webp, 67, 41, 6)],
  ["s05.jpg", () => makeBmp(quarters(), { bpp: 32 })],
  ["s06.gif", () => makeTiff(quarters(), { compression: 32773 })],
];
const put = (dir: string, files: [name: string, bytes: () => Uint8Array][]) => files.forEach(([n, b]) => fs.writeFileSync(path.join(dir, n), b()));
const sha = (f: string) => crypto.createHash("sha256").update(fs.readFileSync(f)).digest("hex");

test("strom read: every image of a book as it is shown, whole, in a crop and by a blind reader; the files as they were", opts, async () => {
  const { w, dir, seen } = await research();
  try {
    put(dir, EVERY);
    fs.copyFileSync(path.join(fixtures, "pic.gif"), path.join(dir, "s07.gif"));
    await w.ok(["media", "add", dir, "--recordset", "B1"]);
    const list = Tree.open(w.cwd, w.env).list<Media>("media");
    assert.equal(list.length, 7);
    const shas = () => list.map((m) => sha(path.join(w.home, "shared", m.file)));
    const before = shas();
    for (const more of [[], ["--blind"]]) {
      const r = await w.ok(["read", "B1", "--images", "1-7", "--whole", "--question", "Křty Lhotáků", "--agent", "script", ...more]);
      assert.match(r.out, /read 7 images/);
      assert.doesNotMatch(r.out, /NOT re/);
      const pictures = seen().flatMap((s) => s.pictures);
      assert.deepEqual(pictures.map((p) => p.of), ["M0001", "M0002", "M0003", "M0004", "M0005", "M0006", "M0007"]);
      for (const p of pictures.slice(0, 6)) {
        assert.deepEqual(corners(p.img), WHOLE, p.of);
        assert.deepEqual([p.img.width, p.img.height], [pictures[0]!.img.width, pictures[0]!.img.height], `${p.of}: as large as the JPEG`);
      }
    }
    // a place of it: where it is on the picture as it is shown, the top right quarter
    await w.ok(["read", "B1", "--images", "1-6", "--crop", "0.55,0.05,0.4,0.4", "--question", "Křty Lhotáků", "--agent", "script"]);
    const crops = seen().flatMap((s) => s.pictures);
    assert.equal(crops.length, 6);
    for (const p of crops) {
      assert.deepEqual(corners(p.img), ["green", "green", "green", "green"], p.of);
      assert.deepEqual([p.img.width, p.img.height], [crops[0]!.img.width, crops[0]!.img.height], p.of);
    }
    assert.deepEqual(shas(), before);
  } finally {
    w.cleanup();
  }
});

test("strom read --crop of a HEIC photo: the place on the picture as it is shown; one not converted here said with why, never the whole image instead", opts, async () => {
  const { w, dir, seen } = await research();
  try {
    // a photo lying on its side: the converters give the JPEG of it as it is shown (sips keeps its EXIF, the view turns it)
    const bin = path.join(w.dir, "heic");
    fs.mkdirSync(bin);
    fs.writeFileSync(path.join(bin, "photo.jpg"), jpegWithOrientation(lying(quarters()), 6));
    for (const c of ["sips", "heif-convert", "magick"]) fs.writeFileSync(path.join(bin, c), `#!/bin/sh\nfor a; do :; done\ncp '${path.join(bin, "photo.jpg")}' "$a"\n`, { mode: 0o755 });
    w.env.PATH = `${bin}${path.delimiter}${w.env.PATH}`;
    put(dir, [
      ["s01.jpg", EVERY[0]![1]],
      ["s02.heic", () => Buffer.concat([Buffer.from([0, 0, 0, 0x18]), Buffer.from("ftypheic\0\0\0\0mif1heic", "latin1"), Buffer.alloc(64)])],
    ]);
    await w.ok(["media", "add", dir, "--recordset", "B1"]);
    const last = Tree.open(w.cwd, w.env).list<Media>("media").length;
    assert.equal(last, 2);
    const crop = ["--crop", "0.55,0.05,0.4,0.4", "--question", "Křty Lhotáků", "--agent", "script"];
    await w.ok(["read", "B1", "--images", `1-${last}`, ...crop]);
    const crops = seen().flatMap((s) => s.pictures);
    assert.equal(crops.length, last);
    for (const p of crops) assert.deepEqual(corners(p.img), ["green", "green", "green", "green"], p.of);
    // the head of the report says the part read
    const reports = path.join(w.cwd, "notes", "readings");
    assert.ok(fs.readdirSync(reports).some((f) => /^Image: M0002 .*crop 0\.55,0\.05,0\.4,0\.4/mu.test(fs.readFileSync(path.join(reports, f), "utf8"))));

    // nothing converts it here: why, and no reader starts
    fs.rmSync(path.join(w.cwd, ".strom", "converted"), { recursive: true, force: true });
    const none = await w.run(["read", "B1", "--images", "2", ...crop], { env: { STROM_NO_CONVERT: "1" } });
    assert.notEqual(none.code, 0);
    assert.match(none.err, /M0002 \(s02\.heic\): fotku HEIC nejde/);
    assert.equal(seen().length, 0);
  } finally {
    w.cleanup();
  }
});

test("strom read: an image that cannot be read is left out and said with why, the others are read; none of them: no reader starts, a task waits instead of reading them again", opts, async () => {
  const { w, dir, seen } = await research();
  try {
    put(dir, [
      EVERY[0]!,
      ["s02.bmp", () => EVERY[2]![1]().slice(0, 100_000)],
      ["s03.webp", () => webp],
      ["s04.tif", () => tiffOfPages([makeTiff(quarters()), makeTiff(quarters())])],
    ]);
    await w.ok(["media", "add", dir, "--recordset", "B1"]);
    const none = { env: { STROM_NO_CONVERT: "1" } };
    const some = await w.ok(["read", "B1", "--images", "1-4", "--whole", "--question", "Křty Lhotáků", "--agent", "script"], none);
    assert.deepEqual(seen().flatMap((s) => s.pictures.map((p) => p.of)), ["M0001", "M0004"]);
    assert.match(some.out, /^NOT read: image 2 — M0002 \(s02\.bmp\) is cut short: .*get the file again, whole/m);
    assert.match(some.out, /^NOT read: image 3 — M0003 \(s03\.webp\): a WebP picture cannot be converted on this computer/m);
    assert.match(some.out, /^M0004 is a document of 2 pages: only its first is read here — all of them: strom document read M0004$/m);
    // no search over what was not read
    assert.doesNotMatch(some.out, /--pages 1-4/);
    const asJson = await w.ok(["read", "B1", "--images", "1-3", "--whole", "--question", "Křty Lhotáků", "--agent", "script", "--json"], none);
    assert.deepEqual(asJson.json.unreadable.map((u: { media: string; image: number; code: string }) => [u.media, u.image, u.code]), [["M0002", 2, "read.convert"], ["M0003", 3, "read.type"]]);
    assert.equal(asJson.json.images, 1);
    seen();

    // none of them can be read: the reason, no reader, nothing in the journal of readings
    const journal = () => fs.readdirSync(path.join(w.cwd, "notes", "readings")).length;
    const had = journal();
    const one = await w.run(["read", "B1", "--images", "2", "--question", "Křty Lhotáků", "--agent", "script"], none);
    assert.notEqual(one.code, 0);
    assert.match(one.err, /M0002 \(s02\.bmp\)/);
    const both = await w.run(["read", "B1", "--images", "2-3", "--question", "Křty Lhotáků", "--agent", "script", "--json"], none);
    assert.notEqual(both.code, 0);
    assert.match(both.out + both.err, /none of these 2 images can be read here/);
    assert.deepEqual([seen().length, journal()], [0, had]);
    // in a session: how its task waits for the files
    const research = (await w.ok(["research", "new", "Předci Jana", "--new-person", "Jan /Lhoták/", "--sex", "M", "--json"])).json.research.id as string;
    await w.ok(["task", "add", "Křest Jana", "--research", research, "--level", "locate", "--where", "B1", "--why", "rodiče", "--done-when", "zápis nalezen"]);
    await w.ok(["session", "start", "T1"]);
    const held = await w.run(["read", "B1", "--images", "2-3", "--question", "Křty Lhotáků", "--agent", "script", "--json"], none);
    assert.match(held.out + held.err, /reading again ends the same until then: strom task wait T0001 --on /);
    assert.equal(seen().length, 0);
  } finally {
    w.cleanup();
  }
});

test("strom clips, strom transcripts: the entry found, checked and read on its place as the image is shown", opts, async () => {
  const { w, dir, seen } = await research();
  try {
    put(dir, EVERY.slice(1));
    fs.writeFileSync(path.join(dir, "s07.tif"), EVERY[1]![1]().slice(0, 5000));
    await w.ok(["media", "add", dir, "--recordset", "B1"]);
    for (let i = 2; i <= 7; i++) await w.ok(["source", "add", `Křest ${i}`, "--recordset", "B1", "--media", `B1:${i}`]);
    const clips = await w.run(["clips", "--agent", "script", "--json"]);
    assert.deepEqual(clips.json.clipped.sort(), ["S0001", "S0002", "S0003", "S0004", "S0005"], clips.out + clips.err);
    const looked = seen();
    const whole = looked.filter((s) => s.prompt.includes("find that entry on it")).flatMap((s) => s.pictures);
    assert.deepEqual(whole.map((p) => p.of).sort(), ["M0001", "M0002", "M0003", "M0004", "M0005"]);
    for (const p of whole) assert.deepEqual(corners(p.img), WHOLE, p.of);
    const cut = looked.filter((s) => s.prompt.includes("cut-out of a scan")).flatMap((s) => s.pictures);
    assert.ok(cut.length >= 5);
    for (const p of cut) assert.equal(colourAt(p.img, 0.47, 0.47), "green", p.of);
    const words = await w.run(["transcripts", "--agent", "script", "--json"]);
    assert.equal(words.code, 0, words.err);
    const read = seen().flatMap((s) => s.pictures);
    assert.ok(read.length >= 5, words.out);
    for (const p of read) assert.equal(colourAt(p.img, 0.47, 0.47), "green", p.of);
    for (let i = 1; i <= 5; i++) assert.match((await w.ok(["source", "show", `S000${i}`])).out, /Joannes Lhoták/);
  } finally {
    w.cleanup();
  }
});

test("strom document read: every page of a TIFF, a BMP, a WebP lying on its side; a damaged one has its reason and no reader", opts, async () => {
  const { w, dir, seen } = await research();
  try {
    const only = (c: Colour): RawImage => ({ width: W, height: H, channels: 3, data: quarters().data.map((_, i) => COLOURS[c][i % 3]!) });
    const file = (name: string, bytes: Uint8Array) => {
      const f = path.join(dir, name);
      fs.writeFileSync(f, bytes);
      return f;
    };
    const letter = file("Dopis ze Lhoty.tif", tiffOfPages([makeTiff(only("red"), { compression: 8 }), makeTiff(lying(quarters()), { compression: 8, orientation: 6 }), makeTiff(only("blue"), { compression: 8 })]));
    const d = (await w.ok(["document", "read", letter, "--agent", "script", "--json"])).json;
    assert.equal(d.state, "done", JSON.stringify(d));
    assert.deepEqual(d.pages.map((p: { page: number; w: number; h: number }) => [p.w, p.h]), [[W, H], [W, H], [W, H]]);
    const pages = seen().flatMap((s) => s.pictures);
    assert.equal(pages.length, 3);
    assert.deepEqual([colourAt(pages[0]!.img, 0.5, 0.5), ...corners(pages[1]!.img), colourAt(pages[2]!.img, 0.5, 0.5)], ["red", ...WHOLE, "blue"]);
    // again by a blind reader: the same pages
    await w.ok(["document", "again", d.id, "--readers", "2", "--agent", "script", "--json"]);
    assert.equal(seen().flatMap((s) => s.pictures).length, 3);

    for (const [name, bytes] of [["sken.bmp", EVERY[2]![1]()], ["fotka.webp", EVERY[3]![1]()], ["není to JPEG.jpg", EVERY[5]![1]()]] as const) {
      const r = (await w.ok(["document", "read", file(name, bytes), "--agent", "script", "--json"])).json;
      assert.deepEqual([r.state, r.pages.length, r.pages[0].w, r.pages[0].h], ["done", 1, W, H], name);
      for (const p of seen().flatMap((s) => s.pictures)) assert.deepEqual(corners(p.img), WHOLE, name);
    }

    const cut = file("uříznutý.bmp", EVERY[2]![1]().slice(0, 100_000));
    const bad = await w.run(["document", "read", cut, "--agent", "script"], { env: { STROM_LANG: "cs" } });
    assert.notEqual(bad.code, 0);
    assert.match(bad.err, /uříznutý\.bmp.* není celý: část obrázku chybí/);
    const none = await w.run(["document", "read", file("jiná.webp", webp), "--agent", "script"], { env: { STROM_NO_CONVERT: "1" } });
    assert.notEqual(none.code, 0);
    assert.equal(seen().length, 0);
  } finally {
    w.cleanup();
  }
});

test("strom document read --source, strom material sort: a source read again from its place, the files of the material sorted by what is on them", opts, async () => {
  const { w, dir, seen } = await research();
  try {
    // the first a JPEG lying on its side: its excerpt is kept as the file lies, its reader sees the place as it is shown
    put(dir, [["s01.jpg", () => jpegWithOrientation(lying(quarters()), 6)], ...EVERY.slice(1)]);
    await w.ok(["media", "add", dir, "--recordset", "B1"]);
    for (let i = 1; i <= 6; i++) {
      await w.ok(["source", "add", `Křest ${i}`, "--recordset", "B1", "--clip", `B1:${i}@0.6,0.1,0.3,0.3`, "--transcript", "Jan Lhoták"]);
      const r = (await w.ok(["document", "read", "--source", `S000${i}`, "--agent", "script", "--json"])).json;
      assert.equal(r.state, "done", JSON.stringify(r));
      const [p, ...more] = seen().flatMap((s) => s.pictures);
      assert.equal(more.length, 0);
      assert.deepEqual(corners(p!.img), ["green", "green", "green", "green"], `image ${i}`);
      assert.deepEqual(r.pages[0].region, [0.591, 0.091, 0.318, 0.318], `image ${i}`);
    }

    const box = path.join(w.dir, "krabice");
    fs.mkdirSync(box);
    // (other bytes than the book's: a file known already is not taken in again)
    put(box, [["pohled.tif", () => makeTiff(lying(quarters()), { compression: 32773, orientation: 6 })], ["parte.bmp", () => makeBmp(quarters(800, 600), { bpp: 24 })], ["svatba.webp", () => webpWithOrientation(webp, 68, 41, 6)], ["dvě strany.tif", () => tiffOfPages([makeTiff(quarters()), makeTiff(quarters())])], ["uříznutý.bmp", () => makeBmp(quarters(), { bpp: 32 }).slice(0, 90_000)]]);
    const files = (await w.ok(["intake", ...fs.readdirSync(box).map((f) => path.join(box, f)), "--json"])).json.inputs.map((i: { id: string }) => i.id) as string[];
    const sorted = await w.run(["material", "sort", ...files, "--json"], { dialog: true, env: { STROM_AGENT: "script" } });
    assert.deepEqual([sorted.code, sorted.json.state, sorted.json.agent], [0, "done", "script"], sorted.err);
    const [reader, ...more] = seen();
    assert.equal(more.length, 0);
    // every file opened, both pages of the TIFF of two; the one cut short judged by its name
    assert.equal(reader!.pictures.length, 5);
    for (const p of reader!.pictures) assert.deepEqual(corners(p.img), WHOLE);
    const lines = reader!.prompt.split("\n");
    const given = (name: string) => lines.slice(lines.findIndex((l) => l.includes(`"${name}"`)) + 1).filter((l) => /^ {2}(?:open|not opened)/u.test(l)).slice(0, 2).map((l) => l.replace(/: .*/u, "").trim());
    assert.deepEqual(given("dvě strany.tif"), ["open (page 1 of 2)", "open (page 2 of 2)"]);
    for (const name of ["pohled.tif", "parte.bmp", "svatba.webp"]) assert.equal(given(name)[0], "open", name);
    assert.equal(given("uříznutý.bmp")[0], "not opened (not converted here (read.convert))");
  } finally {
    w.cleanup();
  }
});

test("strom media view: an image of any kind and its place, a page of a TIFF; damaged or not converted here: its reason", opts, async () => {
  const { w, dir } = await research();
  try {
    put(dir, [...EVERY, ["s07.tif", () => tiffOfPages([makeTiff(quarters(), { compression: 8 }), makeTiff(lying(quarters()), { compression: 8, orientation: 6 })])], ["s08.gif", () => new Uint8Array(fs.readFileSync(path.join(fixtures, "pic.gif"))).slice(0, 500)]]);
    await w.ok(["media", "add", dir, "--recordset", "B1"]);
    const view = async (...args: string[]) => {
      const r = await w.ok(["media", "view", ...args]);
      return { out: r.out, img: decodeImage(new Uint8Array(fs.readFileSync(r.out.split("\n")[0]!.replace(/^~/, w.env.HOME ?? w.dir)))) };
    };
    for (let i = 1; i <= 7; i++) {
      assert.deepEqual(corners((await view(`B1:${i}`)).img), WHOLE, `${i}`);
      const place = await view(`B1:${i}`, "--crop", "0.55,0.05,0.4,0.4");
      assert.deepEqual(corners(place.img), ["green", "green", "green", "green"], `${i}: ${place.out}`);
    }
    assert.match((await view("M0007")).out, /page 1 of 2 of the document — the next: strom media view M0007:2/);
    const second = await view("M0007:2", "--crop", "0.05,0.55,0.4,0.4");
    assert.deepEqual(corners(second.img), ["blue", "blue", "blue", "blue"]);
    assert.match((await w.run(["media", "view", "M0007:3"])).err, /M0007 .*2/);
    assert.match((await w.run(["media", "view", "M0008"], { env: { STROM_LANG: "cs" } })).err, /M0008 \(s08\.gif\) není celý/);
    // (what was made of it before is a cache: gone, it is made again, where something makes it)
    for (const made of ["converted", "views"]) fs.rmSync(path.join(w.cwd, ".strom", made), { recursive: true });
    assert.match((await w.run(["media", "view", "M0004"], { env: { STROM_NO_CONVERT: "1", STROM_LANG: "cs" } })).err, /M0004 \(s04\.webp\)/);
  } finally {
    w.cleanup();
  }
});

test("a JPEG and a PNG go to the readers as before: nothing made of them, a photo on its side turned", opts, async () => {
  const { w, dir, seen } = await research();
  try {
    put(dir, [["s01.jpg", () => jpegWithOrientation(lying(quarters()), 6)], ["s02.png", () => encodeImage(quarters(), "png")]]);
    await w.ok(["media", "add", dir, "--recordset", "B1"]);
    await w.ok(["read", "B1", "--images", "1-2", "--whole", "--question", "Křty Lhotáků", "--agent", "script"], { env: { STROM_NO_CONVERT: "1" } });
    const pictures = seen().flatMap((s) => s.pictures);
    assert.equal(pictures.length, 2);
    for (const p of pictures) assert.deepEqual(corners(p.img), WHOLE, p.of);
    assert.equal(fs.existsSync(path.join(w.cwd, ".strom", "converted")), false);
  } finally {
    w.cleanup();
  }
});
