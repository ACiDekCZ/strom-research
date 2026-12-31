// The small previews of the photos of the tree for the Strom app (spec 160, feature ged.imageThumbs): GET
// /image/<sha>?thumb=256 and POST /images {"thumb": 256} give a JPEG of that longer side, made on the bridge's threads
// (core/livethumbs.ts) and kept in .strom/thumbs; a photo no larger than the preview, or one none can be made of here,
// comes whole, never as an error; an app that does not ask gets the photos as before; a device of the home network asks
// the same through the gateway. And an image a kept version of the tree's file names stays as long as that version.

import { test } from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { World, bridgeLogSince, hasGit, notBusy, until } from "../helpers.ts";
import { devicesOn, pairDevice } from "../paired-device.ts";
import { world as excerptsWorld } from "./excerpts.helpers.ts";
import { encodeImage, imageSize } from "../../src/image/index.ts";
import { BRIDGE_FEATURES } from "../../src/core/live.ts";
import { imageFile } from "../../src/core/liveimages.ts";
import { gedStoreDir } from "../../src/core/liveged.ts";
import { LiveThumbs } from "../../src/core/livethumbs.ts";
import { thumbPath } from "../../src/core/thumbs.ts";

const opts = { skip: !hasGit || process.platform === "win32", timeout: 240_000 };
const APP = "https://beta.stromapp.info";
const sha = (b: Uint8Array) => crypto.createHash("sha256").update(b).digest("hex");

/** A photo of that size, no two the same (`n`). */
function photo(width: number, height: number, n: number, format: "jpeg" | "png" = "jpeg"): Buffer {
  const data = new Uint8Array(width * height * 3);
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) data.set([(x * 200) / width, (y * 200) / height, (n * 37 + (x >> 4) * 9) & 255], (y * width + x) * 3);
  return Buffer.from(encodeImage({ width, height, channels: 3, data }, format));
}
const LARGE = [photo(900, 600, 1), photo(400, 1200, 2), photo(640, 480, 3, "png")];
const SMALL = photo(200, 150, 4);
const WEBP = fs.readFileSync(path.join(import.meta.dirname, "..", "fixtures", "images", "pic.webp"));
/** A photo whose size says 900 × 600, its picture gone. */
const BROKEN = Buffer.concat([LARGE[0]!.subarray(0, LARGE[0]!.indexOf(Buffer.from([0xff, 0xda]))), Buffer.from([0xff, 0xd9])]);

type Got = { status: number; headers: http.IncomingHttpHeaders; body: Buffer; json: any };
function ask(url: string, o: { method?: string; headers?: Record<string, string>; body?: unknown } = {}): Promise<Got> {
  return new Promise((resolve, reject) => {
    const req = http.request(url, { agent: false, method: o.method ?? "GET", headers: { Origin: APP, ...(o.body === undefined ? {} : { "Content-Type": "application/json" }), ...o.headers } }, (res) => {
      const chunks: Buffer[] = [];
      res.on("data", (d: Buffer) => chunks.push(d));
      res.on("end", () => {
        const body = Buffer.concat(chunks);
        resolve({ status: res.statusCode ?? 0, headers: res.headers, body, json: String(res.headers["content-type"]).startsWith("application/json") ? JSON.parse(body.toString("utf8")) : undefined });
      });
    });
    req.on("error", reject);
    req.end(o.body === undefined ? undefined : JSON.stringify(o.body));
  });
}
const batchOf = (url: string, images: string[], thumb?: unknown) => notBusy(() => ask(`${url}/images`, { method: "POST", body: { images, ...(thumb === undefined ? {} : { thumb }) } }));

function obje(data: Buffer, mime: string, titl: string): string[] {
  const parts = `data:${mime};base64,${data.toString("base64")}`.match(/.{1,180}/gs)!;
  return ["1 OBJE", `2 FILE ${parts[0]}`, ...parts.slice(1).map((p) => `3 CONC ${p}`), `2 FORM ${mime.slice(6)}`, `2 TITL ${titl}`];
}

/** Žofie Lhotáková with her photos, as the app sent them. */
async function research(): Promise<World> {
  const w = new World();
  await w.ready("photos", async () => {
    await w.withTree("Lhotákovi");
    await w.ok(["person", "add", "Žofie /Lhotáková/", "--sex", "F"]);
    const file = path.join(w.dir, "given.ged");
    await w.ok(["export", "gedcom", "--living", "full", "--for", "strom", "--images-for", "none", "--out", file]);
    const photos = [...LARGE.slice(0, 2).map((b, i) => obje(b, "image/jpeg", `Lhota ${i}.jpg`)), obje(LARGE[2]!, "image/png", "Lhota.png"), obje(SMALL, "image/jpeg", "malá.jpg"), obje(WEBP, "image/webp", "Lhota.webp"), obje(BROKEN, "image/jpeg", "poškozená.jpg")].flat();
    const ged = fs.readFileSync(file, "utf8").replace(/^1 SOUR STROM_RESEARCH$/m, "1 SOUR STROM\n2 VERS 3.31.0").replace(/\n1 REFN P0001\n/, (m) => `${m}${photos.join("\n")}\n`);
    fs.writeFileSync(file, ged);
    await w.ok(["sync", file, "--apply", "--force"], { tty: true });
  });
  // no converter of the system here: a WebP has no preview
  Object.assign(w.env, { STROM_NO_CONVERT: "1", STROM_APP_URL: `${APP}/run/` });
  return w;
}

test("a small preview of a photo of the tree by its hash, one or several, kept once made; a photo as small already, one that cannot be converted and a damaged one come whole; without ?thumb= as before", opts, async () => {
  const w = await research();
  const info = (await w.ok(["live", "start", "--json"])).json as { url: string };
  const image = (b: Buffer, q = "", headers: Record<string, string> = {}) => ask(`${info.url}/image/${sha(b)}${q}`, { headers });
  try {
    const { features } = (await notBusy(() => ask(`${info.url}/status`))).json as { features: string[] };
    assert.ok(features.includes("ged.imageThumbs"));
    assert.ok(BRIDGE_FEATURES.indexOf("ged.imageThumbs") > BRIDGE_FEATURES.indexOf("ged.imagesByHash"), "appended");

    for (const [px, b, size] of [[256, LARGE[0]!, [256, 171]], [128, LARGE[1]!, [43, 128]], [256, LARGE[2]!, [256, 192]]] as const) {
      const r = await image(b, `?thumb=${px}`);
      assert.equal(r.status, 200);
      assert.deepEqual([r.headers["content-type"], r.headers["x-strom-thumb"], r.headers.etag, r.headers["cache-control"]], ["image/jpeg", String(px), `"${sha(b)}-${px}"`, "private, max-age=31536000, immutable"]);
      assert.match(String(r.headers["access-control-expose-headers"]), /X-Strom-Thumb/u);
      const got = imageSize(r.body)!;
      assert.deepEqual([got.width, got.height], size);
      assert.deepEqual(fs.readFileSync(thumbPath(w.cwd, sha(b), px)), r.body, "kept");
      const again = await image(b, `?thumb=${px}`, { "If-None-Match": String(r.headers.etag) });
      assert.deepEqual([again.status, again.body.length], [304, 0]);
    }
    // whole, as it is: no larger than the preview; no converter here; damaged
    for (const [b, mime] of [[SMALL, "image/jpeg"], [WEBP, "image/webp"], [BROKEN, "image/jpeg"]] as const) {
      const r = await image(b, "?thumb=256");
      assert.deepEqual([r.status, r.headers["content-type"], r.headers["x-strom-thumb"], r.headers.etag, r.headers["cache-control"]], [200, mime, undefined, `"${sha(b)}"`, "private, max-age=86400"]);
      assert.deepEqual(r.body, b);
      assert.equal(fs.existsSync(thumbPath(w.cwd, sha(b), 256)), false);
    }
    // …also when the list of the material had a preview of it made before
    assert.equal((await ask(`${info.url}/media/${sha(SMALL)}?thumb=256`)).status, 200);
    assert.ok(fs.existsSync(thumbPath(w.cwd, sha(SMALL), 256)));
    assert.deepEqual((await image(SMALL, "?thumb=256")).body, SMALL);

    // an app that does not ask: the photo itself
    const plain = await image(LARGE[0]!);
    assert.deepEqual([plain.body, plain.headers.etag, plain.headers["x-strom-thumb"], plain.headers["cache-control"]], [LARGE[0], `"${sha(LARGE[0]!)}"`, undefined, "private, max-age=31536000, immutable"]);
    // refused: another size; not here
    for (const q of ["?thumb=300", "?thumb=", "?thumb=abc"]) {
      const r = await image(LARGE[0]!, q);
      assert.deepEqual([r.status, r.json.code], [400, "thumb.size"], q);
    }
    const none = await ask(`${info.url}/image/${"0".repeat(64)}?thumb=256`);
    assert.deepEqual([none.status, none.json.code], [404, "image.unknown"]);

    // several at once: each as its preview, the others whole, in the order asked
    const all = [LARGE[1]!, SMALL, LARGE[0]!, WEBP, LARGE[2]!, BROKEN];
    const r = await batchOf(info.url, [...all.map(sha), "0".repeat(64)], 256);
    assert.equal(r.status, 200);
    assert.deepEqual([r.json.missing, r.json.more], [["0".repeat(64)], []]);
    assert.deepEqual(r.json.images.map((x: any) => [x.sha, x.thumb, x.mime]), [[sha(LARGE[1]!), 256, "image/jpeg"], [sha(SMALL), undefined, "image/jpeg"], [sha(LARGE[0]!), 256, "image/jpeg"], [sha(WEBP), undefined, "image/webp"], [sha(LARGE[2]!), 256, "image/jpeg"], [sha(BROKEN), undefined, "image/jpeg"]]);
    for (const x of r.json.images as { sha: string; thumb?: number; bytes: number; data: string }[]) {
      const bytes = Buffer.from(x.data, "base64");
      assert.equal(bytes.length, x.bytes);
      if (x.thumb) assert.equal(Math.max(...Object.values(imageSize(bytes)!)), 256);
      else assert.equal(sha(bytes), x.sha);
    }
    const whole = await batchOf(info.url, [sha(LARGE[0]!)]);
    assert.deepEqual([whole.json.images[0].thumb, sha(Buffer.from(whole.json.images[0].data, "base64"))], [undefined, sha(LARGE[0]!)]);
    for (const thumb of [300, "256", null]) {
      const bad = await batchOf(info.url, [sha(LARGE[0]!)], thumb);
      assert.deepEqual([bad.status, bad.json.code], [400, "thumb.size"], String(thumb));
    }
  } finally {
    await w.run(["live", "stop"]);
    w.cleanup();
  }
});

test("several previews asked at once: those not made in time come as `more`, one at least each time; where no thread starts every photo comes whole, said once", opts, async () => {
  const w = await research();
  const all = LARGE.map(sha);
  w.env.STROM_LIVE_IMAGE_THUMBS_MS = "0";
  let info = (await w.ok(["live", "start", "--json"])).json as { url: string };
  try {
    const got: string[] = [];
    for (let left = all, n = 0; left.length; n++) {
      assert.ok(n < all.length, "each answer brings one at least");
      const r = await batchOf(info.url, left, 512);
      assert.ok(r.json.images.length >= 1);
      for (const x of r.json.images) got.push(`${x.sha} ${x.thumb}`);
      left = r.json.more;
    }
    assert.deepEqual(got.sort(), all.map((s) => `${s} 512`).sort());
    await w.ok(["live", "stop"]);

    const since = Date.now();
    info = (await w.ok(["live", "start", "--json"], { env: { STROM_TEST_NO_THUMB_THREAD: "1" } })).json as { url: string };
    const one = await ask(`${info.url}/image/${all[0]}?thumb=256`);
    assert.deepEqual([one.status, one.headers["x-strom-thumb"], sha(one.body)], [200, undefined, all[0]]);
    const r = await batchOf(info.url, all, 256);
    assert.deepEqual(r.json.images.map((x: any) => [x.sha, x.thumb, sha(Buffer.from(x.data, "base64"))]), all.map((s) => [s, undefined, s]));
    assert.equal(bridgeLogSince(w.cwd, since).filter((l) => /the threads of the previews do not start/u.test(l)).length, 1);
  } finally {
    await w.run(["live", "stop"]);
    w.cleanup();
  }
});

test("a device of the home network asks for the previews through the gateway as the computer does", opts, async (t) => {
  const w = await research();
  const site = await devicesOn(w);
  t.after(() => site.close());
  const info = (await w.ok(["live", "start", "--json"])).json as { url: string };
  try {
    const dev = await pairDevice(info.url, site.origin, JSON.parse(fs.readFileSync(path.join(w.cwd, "strom.json"), "utf8")).id);
    const one = await notBusy(() => dev.x("GET", `image/${sha(LARGE[0]!)}`, undefined, { thumb: "256" }));
    assert.deepEqual([one.status, one.headers["Content-Type"], one.headers["X-Strom-Thumb"], one.headers.ETag], [200, "image/jpeg", "256", `"${sha(LARGE[0]!)}-256"`]);
    const several = await notBusy(() => dev.x("POST", "images", { images: [sha(LARGE[1]!), sha(SMALL)], thumb: 128 }));
    assert.equal(several.status, 200, several.text);
    assert.deepEqual(several.body.images.map((x: any) => [x.sha, x.thumb]), [[sha(LARGE[1]!), 128], [sha(SMALL), 128]]);
  } finally {
    await w.run(["live", "stop"]);
    w.cleanup();
  }
});

test("a file that is not what its hash says has no preview; one nobody waits for any more is not made; what is shown now goes first", async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "strom-thumbs-"));
  const notes: string[] = [];
  const maker = new LiveThumbs({ root, env: { ...process.env, STROM_NO_CONVERT: "1" }, note: (l) => notes.push(l) });
  try {
    const jobs = Array.from({ length: 8 }, (_, i) => photo(700, 500, 10 + i)).map((b, i) => {
      const file = path.join(root, `Žofie ${i}.jpg`.normalize("NFD"));
      fs.writeFileSync(file, b);
      return { file, sha: sha(b), px: 256 };
    });
    const order: number[] = [];
    const asked = jobs.slice(0, 7).map((j, i) => maker.ask(j, i === 5 ? { gone: () => true } : {}).then((made) => (order.push(i), made)));
    const now = maker.ask(jobs[6]!, { now: true });
    assert.deepEqual(await Promise.all(asked), [true, true, true, true, true, false, true]);
    assert.equal(await now, true);
    assert.ok(order.indexOf(6) < order.indexOf(4), `the one shown now before those asked before it: ${order.join(", ")}`);
    assert.equal(fs.existsSync(thumbPath(root, jobs[5]!.sha, 256)), false);
    // a file that is not what its hash says: no preview of it kept under that hash, said once, not tried again
    fs.writeFileSync(jobs[7]!.file, photo(700, 500, 99));
    assert.deepEqual([await maker.ask(jobs[7]!), await maker.ask(jobs[7]!)], [false, false]);
    assert.equal(fs.existsSync(thumbPath(root, jobs[7]!.sha, 256)), false);
    assert.equal(notes.length, 1, notes.join("\n"));
    assert.equal(maker.waiting, 0);
  } finally {
    maker.end();
    fs.rmSync(root, { recursive: true, force: true });
  }
  assert.equal(await maker.ask({ file: "x", sha: "0".repeat(64), px: 256 }), false, "ended: nothing waits");
});

test("an image a kept version of the tree's file names stays though the tree has it no more and its hour is over, and is given with its preview; it goes with that version", opts, async () => {
  const w = await excerptsWorld();
  Object.assign(w.env, { STROM_LIVE_POLL_MS: "200", STROM_LIVE_QUIET_MS: "300", STROM_APP_URL: `${APP}/run/` });
  await w.ok(["person", "add", "Jan /Lhoták/", "--sex", "M"]);
  await w.ok(["source", "add", "Křest Jana", "--clip", "B1:1@0,0,0.9,0.9"]);
  await w.ok(["event", "add", "P0001", "CHR", "--cite", "S0001"]);
  const info = (await w.ok(["live", "start", "--json"])).json as { url: string };
  const versions = () => fs.readdirSync(gedStoreDir(w.cwd)).filter((f) => f.endsWith(".json")).map((f) => JSON.parse(fs.readFileSync(path.join(gedStoreDir(w.cwd), f), "utf8")) as { head: string; images?: string[] });
  const headOf = (r: Got) => String(r.headers["x-strom-head"]);
  try {
    const older = await ask(`${info.url}/tree.ged?images=ref`);
    const was = /strom-image:([0-9a-f]{64})/u.exec(older.body.toString("utf8"))![1]!;
    await until("the version kept", () => fs.existsSync(gedStoreDir(w.cwd)) && versions().some((v) => v.head === headOf(older)));
    // the excerpt taken back, its hour over; another variant of the file kept — the older version still is
    await w.ok(["source", "retract", "S0001", "--reason", "omyl"], { tty: true, answers: ["a"] });
    const old = new Date(Date.now() - 3 * 3600_000);
    fs.utimesSync(imageFile(w.cwd, was), old, old);
    const other = await ask(`${info.url}/tree.ged?images=ref&media=app`);
    assert.doesNotMatch(other.body.toString("utf8"), new RegExp(was, "u"));
    await until("the other variant kept", () => versions().some((v) => v.head === headOf(other)));
    await w.run(["tidy"], { tty: true, answers: ["a"] });
    assert.ok(versions().some((v) => v.head === headOf(older) && v.images?.includes(was)));
    const still = await ask(`${info.url}/image/${was}`);
    assert.deepEqual([still.status, sha(still.body)], [200, was]);
    const size = imageSize(still.body)!;
    const small = await ask(`${info.url}/image/${was}?thumb=128`);
    assert.equal(small.status, 200);
    assert.equal(small.headers["x-strom-thumb"], Math.max(size.width, size.height) > 128 ? "128" : undefined);
    // that version replaced by the one of the head now: its image goes with it
    fs.utimesSync(imageFile(w.cwd, was), old, old);
    await ask(`${info.url}/tree.ged?images=ref`);
    await until("gone with its version", () => !fs.existsSync(imageFile(w.cwd, was)));
    assert.ok(versions().every((v) => v.head !== headOf(older)));
    assert.equal((await ask(`${info.url}/image/${was}?thumb=128`)).status, 404, "its preview is no way to it either");
  } finally {
    await w.run(["live", "stop"]);
    w.cleanup();
  }
});
