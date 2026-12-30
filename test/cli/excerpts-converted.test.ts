// An entry on an image that is no JPEG or PNG (K086: one WebP ended the whole file for the Strom app): cut out of the
// JPEG made of it, by its content, never its name; an image that cannot be read leaves out its own excerpt alone, and the
// export, strom app, the end of a run, the bridge and strom doctor say which. Made-up pictures and names only.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { Tree } from "../../src/core/tree.ts";
import { fullExcerpt, clipMark, INPUT_MARK, LEVELS, planExcerpts, sourceExcerpts, unreadableImages, type Excerpt } from "../../src/core/excerpt.ts";
import { waysHere } from "../../src/core/readable.ts";
import { decodeImage, encodeImage } from "../../src/image/index.ts";
import type { RawImage } from "../../src/image/image.ts";
import type { Media, Source } from "../../src/core/model.ts";
import { makeBmp, makeTiff } from "../image-samples.ts";
import { hasGit, readJsonFile, World } from "../helpers.ts";

const opts = { skip: !hasGit, timeout: 240_000 };
const fixtures = path.join(import.meta.dirname, "..", "fixtures", "images");
const AGENT = path.join(import.meta.dirname, "..", "fixtures", "agent.ts");
const APP = "https://beta.stromapp.info";

const W = 400;
const H = 200;
/** Four quarters, each of its own colour: where an excerpt was cut from is told by what is on it. */
const QUARTERS = { red: [200, 30, 30], green: [30, 160, 30], blue: [30, 30, 200], yellow: [220, 210, 40] } as const;
type Quarter = keyof typeof QUARTERS;
function quarters(): RawImage {
  const data = new Uint8Array(W * H * 3);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) data.set(QUARTERS[y < H / 2 ? (x < W / 2 ? "red" : "green") : x < W / 2 ? "blue" : "yellow"], (y * W + x) * 3);
  return { width: W, height: H, channels: 3, data } as RawImage;
}

/** The colour of the middle of an excerpt, by the nearest of the four. */
function colourOf(e: Excerpt | undefined): Quarter | undefined {
  if (!e) return undefined;
  const img = decodeImage(e.jpeg);
  const p = (Math.floor(img.height / 2) * img.width + Math.floor(img.width / 2)) * img.channels;
  const far = (q: Quarter) => QUARTERS[q].reduce((n, v, i) => n + Math.abs(v - img.data[p + i]!), 0);
  return (Object.keys(QUARTERS) as Quarter[]).sort((a, b) => far(a) - far(b))[0];
}

/** The top right quarter, well inside it. */
const GREEN = "0.6,0.1,0.3,0.3";

/** A research of Jan Lhoták and a book of these images; a source for each, its entry in the top right quarter, all cited. */
async function research(images: [name: string, bytes: Uint8Array][], env: Record<string, string> = {}, bin?: string): Promise<World> {
  const w = new World();
  await w.withTree("Lhotákovi");
  Object.assign(w.env, env);
  // before what the test has on its PATH (its stand-in agents), never instead of it
  if (bin) w.env.PATH = `${bin}${path.delimiter}${w.env.PATH ?? ""}`;
  await w.ok(["research", "new", "Předci Jana", "--new-person", "Jan /Lhoták/", "--sex", "M"]);
  await w.ok(["recordset", "add", "Kniha N 1850-1870", "--kinds", "baptism", "--places", "Lhota", "--years", "1850-1870"]);
  // registered as JPEGs, their files then as they were saved: what a browser or an older strom put there
  const dir = path.join(w.dir, "kniha");
  fs.mkdirSync(dir);
  images.forEach((_, i) => {
    const img = quarters();
    img.data[0] = i + 1; // each another file
    fs.writeFileSync(path.join(dir, `s000${i + 1}.png`), encodeImage(img, "png"));
  });
  await w.ok(["media", "add", dir, "--recordset", "B1"]);
  for (const [i, [name, bytes]] of images.entries()) {
    replaceImage(w, i + 1, name, bytes);
    await w.ok(["source", "add", `Zápis ${name}`, "--clip", `B1:${i + 1}@${GREEN}`]);
    await w.ok(["event", "add", "P0001", i ? "RESI" : "BIRT", "--cite", `S000${i + 1}`]);
  }
  return w;
}

/** The file of an image another one than strom saved there, its record's path the same. */
function replaceImage(w: World, n: number, _name: string, bytes: Uint8Array): void {
  const m = Tree.open(w.cwd, w.env).list<Media>("media").find((x) => x.image === n)!;
  const file = path.join(w.home, "shared", m.file);
  fs.chmodSync(file, 0o644);
  fs.writeFileSync(file, bytes);
}

const shared = (w: World) => path.join(w.home, "shared");
const plan = (w: World, more: object = {}) => planExcerpts(Tree.open(w.cwd, w.env), shared(w), { quality: "normal", for: "all", maxBytes: 50e6, ...more });
const src = (w: World, id: string) => Tree.open(w.cwd, w.env).get<Source>(id)!;
const block = (ged: string, id: string) => ged.split(`0 @${id}@ SOUR`)[1]!.split("\n0 ")[0]!;

const webp = new Uint8Array(fs.readFileSync(path.join(fixtures, "pic.webp")));
const jpeg = () => encodeImage(quarters(), "jpeg", 92);
const damaged = () => jpeg().slice(0, 300);

/** A WebP converted here: by what the system has, else by a stand-in dwebp giving the quarters as a PNG (undefined: neither). */
function convertsWebp(w: string): { bin?: string } | undefined {
  const env = process.env as Record<string, string>;
  const ways = waysHere(env);
  if (ways.picture ?? ways.webp) return {};
  if (process.platform === "win32") return undefined;
  const bin = fs.mkdtempSync(path.join(w, "strom-dwebp-"));
  fs.writeFileSync(path.join(bin, "q.png"), encodeImage(quarters(), "png"));
  fs.writeFileSync(path.join(bin, "dwebp"), `#!/bin/sh\ncp '${path.join(bin, "q.png")}' "$3"\n`, { mode: 0o755 });
  return { bin };
}

function ask(url: string): Promise<{ status: number; body: string }> {
  return new Promise((resolve, reject) => {
    http
      .get(url, { agent: false, headers: { Origin: APP } }, (res) => {
        let body = "";
        res.setEncoding("utf8");
        res.on("data", (d) => (body += d));
        res.on("end", () => resolve({ status: res.statusCode ?? 0, body }));
      })
      .on("error", reject);
  });
}

test("a TIFF, a GIF and a BMP kept as .png: cut out of the JPEG made of them, at the place marked and turned as they are shown", opts, async () => {
  // a TIFF lying on its side (Orientation 6): shown, it is the quarters upright
  const side: RawImage = { width: H, height: W, channels: 3, data: new Uint8Array(W * H * 3) } as RawImage;
  const up = quarters();
  // shown (x, y) lies in the file at (y, W - 1 - x)
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) for (let k = 0; k < 3; k++) side.data[((W - 1 - x) * H + y) * 3 + k] = up.data[(y * W + x) * 3 + k]!;
  const w = await research([
    ["tiff", makeTiff(up, { compression: 8 })],
    ["tiff na boku", makeTiff(side, { compression: 8, orientation: 6 })],
    ["bmp", makeBmp(up, { bpp: 24 })],
    ["gif", new Uint8Array(fs.readFileSync(path.join(fixtures, "pic.gif")))],
  ], { STROM_NO_CONVERT: "1" });
  try {
    const p = plan(w);
    assert.deepEqual(p.report.unreadable, []);
    for (const id of ["S0001", "S0002", "S0003"]) {
      const [e] = p.of(src(w, id));
      assert.equal(colourOf(e), "green", id);
      assert.equal(e!.orient, undefined, `${id}: nothing left to turn`);
      assert.ok(Math.abs(e!.width / e!.height - 2) < 0.1, `${id}: ${e!.width}×${e!.height}`);
    }
    assert.equal(p.of(src(w, "S0004")).length, 1);
    // in full, for the person's viewer: the same place
    const s = src(w, "S0002");
    const full = fullExcerpt(Tree.open(w.cwd, w.env), shared(w), s, clipMark(s.clips![0]!));
    assert.ok("file" in full);
    // the second time from the cache, the originals as they were
    assert.deepEqual(plan(w, { budgetMs: -1 }).report.later, []);
  } finally {
    w.cleanup();
  }
});

test("a JPEG and a WebP, one of them named .jpg: both in the file for the app; the research's data unchanged", opts, async (t) => {
  const w0 = new World();
  const way = convertsWebp(w0.dir);
  if (!way) {
    w0.cleanup();
    return t.skip("nothing here converts a WebP");
  }
  const w = await research([["jpeg", jpeg()], ["webp", webp]], {}, way.bin);
  try {
    const s = src(w, "S0002");
    const before = JSON.stringify(readJsonFile(path.join(w.cwd, "data", "sources", "S0002.json")));
    const r = await w.ok(["export", "gedcom"]);
    const ged = fs.readFileSync(path.join(w.cwd, "output", "tree-strom.ged"), "utf8");
    for (const id of ["S0001", "S0002"]) assert.match(block(ged, id), /1 OBJE/, `${id}: ${r.out}`);
    assert.equal(JSON.stringify(readJsonFile(path.join(w.cwd, "data", "sources", "S0002.json"))), before);
    assert.deepEqual(unreadableImages(Tree.open(w.cwd, w.env), shared(w)), []);
    const got = sourceExcerpts(Tree.open(w.cwd, w.env), shared(w), s, { level: LEVELS[1]!, budgetMs: 20_000 });
    assert.deepEqual([got.excerpts.length, got.missing, got.unreadable, got.later], [1, [], [], []]);
    // a WebP the user gave as a document (an input): the whole of it, whatever its name says
    const scan = path.join(w.dir, "Křestní list.jpg");
    fs.writeFileSync(scan, webp);
    await w.ok(["intake", scan]);
    await w.ok(["source", "add", "Křestní list", "--kind", "certificate", "--input", "I0001"]);
    const given = plan(w).of(src(w, "S0003"));
    assert.deepEqual(given.map((e) => e.clip), [INPUT_MARK]);
  } finally {
    w.cleanup();
    w0.cleanup();
  }
});

test("an image that cannot be read leaves out its excerpt alone: the export, strom app, doctor and the bridge say which and why", opts, async () => {
  const w = await research([["celý", jpeg()], ["poškozený", damaged()], ["webp", webp], ["nic", new TextEncoder().encode("<html>403</html>")]], { STROM_NO_CONVERT: "1", STROM_APP_URL: `${APP}/run/` });
  try {
    const tree = Tree.open(w.cwd, w.env);
    const media = (id: string) => tree.get<Source>(id)!.clips![0]!.media;
    const p = plan(w, { steady: true });
    assert.deepEqual(p.report.unreadable, [
      { source: "S0002", title: "Zápis poškozený", media: media("S0002"), why: "damaged" },
      { source: "S0003", title: "Zápis webp", media: media("S0003"), why: "kind" },
      { source: "S0004", title: "Zápis nic", media: media("S0004"), why: "damaged" },
    ]);
    assert.deepEqual([p.report.sources, p.report.missing, p.report.later], [1, [], []]);
    assert.equal(p.omitted(src(w, "S0003"))?.why, "missing");
    const out = await w.ok(["export", "gedcom"], { env: { STROM_LANG: "cs" } });
    const ged = fs.readFileSync(path.join(w.cwd, "output", "tree-strom.ged"), "utf8");
    assert.match(block(ged, "S0001"), /1 OBJE/);
    for (const id of ["S0002", "S0003", "S0004"]) {
      assert.match(block(ged, id), /1 _STROM_IMG_OMITTED missing/, id);
      assert.ok(out.out.includes(`${id} Zápis`) && out.out.includes(media(id)), out.out);
    }
    const app = await w.ok(["app"]);
    for (const id of ["S0002", "S0003", "S0004"]) assert.ok(app.out.includes(id) && app.out.includes(media(id)), app.out);
    const doctor = await w.run(["doctor", "--json"]);
    const said = (doctor.json.checks as { name: string; status: string; detail: string }[]).find((c) => c.name === "images")!;
    assert.equal(said.status, "warn");
    for (const id of ["S0002", "S0003", "S0004"]) assert.ok(said.detail.includes(`${id} ${media(id)}`), said.detail);
    // the bridge: an answer, never an error — and no "later" the app would ask over and over
    const info = (await w.ok(["live", "start", "--json"])).json as { url: string };
    const mark = clipMark(src(w, "S0002").clips![0]!);
    const r = await ask(`${info.url}/excerpt/S0002?app=99.0.0`);
    assert.equal(r.status, 200, r.body);
    const body = JSON.parse(r.body);
    assert.deepEqual([body.excerpts, body.missing, body.unreadable], [[], [mark], [{ clip: mark, media: media("S0002"), why: "damaged" }]]);
    assert.equal(JSON.parse((await ask(`${info.url}/excerpt/S0001?app=99.0.0`)).body).excerpts.length, 1);
    // the images saved again: in the file, nothing said any more
    for (const n of [2, 3, 4]) replaceImage(w, n, "", jpeg());
    assert.deepEqual(unreadableImages(Tree.open(w.cwd, w.env), shared(w)), []);
    assert.deepEqual(plan(w, { steady: true }).report.unreadable, []);
  } finally {
    await w.run(["live", "stop"]);
    w.cleanup();
  }
});

test("strom run ends well with an image that cannot be read, and says it at its end and in the session's log", opts, async () => {
  const w = await research([["celý", jpeg()], ["poškozený", damaged()]], { STROM_NO_CONVERT: "1" });
  try {
    await w.ok(["task", "add", "Křest Jana", "--level", "locate", "--where", "katalog archivu Lhota", "--why", "rodiče", "--done-when", "zápis", "--about", "P1"]);
    const run = await w.ok(["run", "--agent", "script", "--max", "1", "--json"], { env: { STROM_RUNNER_SCRIPT: AGENT, AGENT_MODE: "done" } });
    assert.deepEqual((run.json.unreadable as { source: string }[]).map((x) => x.source), ["S0002"], run.out);
    const id = run.json.sessions[0].session as string;
    assert.match(fs.readFileSync(path.join(w.cwd, ".strom", "runs", `${id}.log`), "utf8"), /S0002 Zápis poškozený · M\d+: the file is damaged/u);
    const ged = fs.readFileSync(path.join(w.cwd, "output", "tree-strom.ged"), "utf8");
    assert.match(block(ged, "S0001"), /1 OBJE/);
    assert.equal(spawnSync("git", ["status", "--porcelain"], { cwd: w.cwd, encoding: "utf8" }).stdout.trim(), "");
  } finally {
    w.cleanup();
  }
});
