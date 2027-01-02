// The images of the tree's file for the Strom app after an update, and when they are gone (spec 160): an app that has
// the file of before loads its images by their hashes still. A new strom keeps the last file of the one before with
// its images until it has one of its own; images gone all the same (.strom/cache removed, a file of long ago) come
// back as the bridge makes the file again — once for all who ask —, and only what no file has is missing.

import { test } from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { bridgeLogSince, hasGit, until, type World } from "../helpers.ts";
import { world } from "./excerpts.helpers.ts";
import { imageFile, imageStoreDir, putImage } from "../../src/core/liveimages.ts";
import { gedStoreDir, tidyStoredGeds } from "../../src/core/liveged.ts";

const opts = { skip: !hasGit || process.platform === "win32", timeout: 240_000 };
const APP = "https://beta.stromapp.info";
const sha = (b: Uint8Array) => crypto.createHash("sha256").update(b).digest("hex");
const UNKNOWN = "0".repeat(64);

function ask(url: string, body?: unknown): Promise<{ status: number; headers: http.IncomingHttpHeaders; body: Buffer; text: string }> {
  return new Promise((resolve, reject) => {
    const req = http.request(url, { agent: false, method: body === undefined ? "GET" : "POST", headers: { Origin: APP, "X-Strom-App-Version": "3.44.0" } }, (res) => {
      const parts: Buffer[] = [];
      res.on("data", (d: Buffer) => parts.push(d));
      res.on("end", () => resolve({ status: res.statusCode ?? 0, headers: res.headers, body: Buffer.concat(parts), text: Buffer.concat(parts).toString("utf8") }));
    });
    req.on("error", reject);
    req.end(body === undefined ? undefined : JSON.stringify(body));
  });
}
type Batch = { images: { sha: string; data: string }[]; missing: string[]; more: string[] };
/** The images as the app loads them: asked again while the answer says `more`; what came, and what is missing. */
async function load(url: string, shas: string[]): Promise<{ came: string[]; missing: string[]; asks: number }> {
  const came: string[] = [];
  const missing: string[] = [];
  let asks = 0;
  for (let left = shas; left.length; ) {
    assert.ok(++asks < 50, "asked for ever");
    const got = await ask(`${url}/images`, { images: left });
    assert.equal(got.status, 200, got.text);
    const b = JSON.parse(got.text) as Batch;
    for (const x of b.images) {
      assert.equal(sha(Buffer.from(x.data, "base64")), x.sha);
      came.push(x.sha);
    }
    missing.push(...b.missing);
    left = b.more;
  }
  return { came: came.sort(), missing, asks };
}
const refsIn = (ged: string): string[] => [...new Set([...ged.matchAll(/^2 FILE strom-image:([0-9a-f]{64})$/gmu)].map((m) => m[1]!))].sort();
const TREE = "tree.ged?images=ref&media=app";
const madeTimes = (w: World) => bridgeLogSince(w.cwd, 0).filter((l) => /the tree's file for app .* made in/u.test(l)).length;
const stampsOf = (w: World) => (fs.existsSync(gedStoreDir(w.cwd)) ? fs.readdirSync(gedStoreDir(w.cwd)).filter((f) => f.endsWith(".json")) : []);
const gone = (w: World, ...dirs: string[]) => dirs.forEach((d) => fs.rmSync(d, { recursive: true, force: true }));

async function research(): Promise<World> {
  const w = await world();
  Object.assign(w.env, { STROM_LIVE_POLL_MS: "200", STROM_LIVE_QUIET_MS: "300", STROM_APP_URL: `${APP}/run/` });
  await w.ok(["person", "add", "Jan /Lhoták/", "--sex", "M"]);
  await w.ok(["source", "add", "Křest Jana", "--clip", "B1:1@0.1,0.1,0.5,0.1"]);
  await w.ok(["event", "add", "P0001", "CHR", "--cite", "S0001"]);
  await w.ok(["source", "add", "Sňatek Jana", "--clip", "B1:2@0.1,0.1,0.8,0.3", "--clip", "B1:3@0.2,0.2,0.4,0.2"]);
  await w.ok(["event", "add", "P0001", "OCCU", "--value", "Rolník", "--cite", "S0002"]);
  return w;
}
const start = async (w: World, env: Record<string, string> = {}) => ((await w.ok(["live", "start", "--json"], { env })).json as { url: string }).url;

/** The one file kept on disk as another strom kept it: its stamp under that strom's variant, made `hoursAgo`; its name. */
function asOlder(w: World, from: string, strom: string, hoursAgo: number, change: (stamp: Record<string, unknown>) => void = () => undefined): string {
  const dir = gedStoreDir(w.cwd);
  const stamp = JSON.parse(fs.readFileSync(path.join(dir, from), "utf8")) as Record<string, unknown>;
  stamp.variant = JSON.stringify({ ...(JSON.parse(String(stamp.variant)) as object), strom });
  change(stamp);
  const name = sha(Buffer.from(String(stamp.variant))).slice(0, 16);
  fs.copyFileSync(path.join(dir, from.replace(".json", ".ged")), path.join(dir, `${name}.ged`));
  fs.writeFileSync(path.join(dir, `${name}.json`), JSON.stringify(stamp));
  const at = new Date(fs.statSync(path.join(dir, from)).mtimeMs - hoursAgo * 3600_000);
  fs.utimesSync(path.join(dir, `${name}.json`), at, at);
  return `${name}.json`;
}
const hoursOld = (w: World, shas: string[], hours: number) => {
  const at = new Date(fs.statSync(gedStoreDir(w.cwd)).mtimeMs - hours * 3600_000);
  for (const s of shas) fs.utimesSync(imageFile(w.cwd, s), at, at);
};

test("after an update the last file of the strom before stays with its images until the new one has a file of its own: an app loading them gets them all, nothing made; then they are tidied", opts, async () => {
  const w = await research();
  try {
    let url = await start(w);
    const refs = refsIn((await ask(`${url}/${TREE}`)).text);
    assert.equal(refs.length, 3);
    await until("kept on disk", () => stampsOf(w).length === 1);
    await w.ok(["live", "stop"]);
    const made = madeTimes(w);
    // what the strom before left: its last file, an older one, one with its images in it; an image only its last names
    const own = stampsOf(w)[0]!;
    const only = putImage(w.cwd, Buffer.from("obrázek jen staršího souboru"));
    const last = asOlder(w, own, "1.48.0", 3, (s) => (s.images as string[]).push(only));
    asOlder(w, own, "1.47.0", 9);
    asOlder(w, own, "1.48.1", 2, (s) => delete s.images);
    gone(w, path.join(gedStoreDir(w.cwd), own), path.join(gedStoreDir(w.cwd), own.replace(".json", ".ged")));
    hoursOld(w, [...refs, only], 3);

    // the new one tidies: the last file with its images stays, the others go
    await tidyStoredGeds(w.cwd);
    assert.deepEqual(stampsOf(w), [last]);
    url = await start(w);
    assert.deepEqual(await load(url, [...refs, only]).then((x) => [x.missing, x.came.length]), [[], 4]);
    assert.equal(madeTimes(w), made, "given as they are, nothing made");
    // a file with its images in it is no reason to tidy them either
    assert.equal((await ask(`${url}/tree.ged`)).status, 200);
    await until("the whole file kept", () => stampsOf(w).length === 2);
    await tidyStoredGeds(w.cwd);
    assert.ok(stampsOf(w).includes(last));
    assert.ok(fs.existsSync(imageFile(w.cwd, only)));

    // its own file by reference: the other strom's goes, and the images none names any more
    assert.deepEqual(refsIn((await ask(`${url}/${TREE}`)).text), refs);
    await until("the older file gone", () => !stampsOf(w).includes(last) && !fs.existsSync(imageFile(w.cwd, only)));
    assert.equal(stampsOf(w).length, 2);
    assert.ok(refs.every((s) => fs.existsSync(imageFile(w.cwd, s))));
  } finally {
    await w.run(["live", "stop"]);
    w.cleanup();
  }
});

test("images gone, the research the same: the app that asks by their hashes gets them, the file made once for twenty asks at a time; one no file has is missing, at once the next time", opts, async () => {
  const w = await research();
  try {
    let url = await start(w);
    const refs = refsIn((await ask(`${url}/${TREE}`)).text);
    await until("kept on disk", () => stampsOf(w).length === 1);
    await w.ok(["live", "stop"]);
    // the whole cache of the bridge removed
    gone(w, imageStoreDir(w.cwd), gedStoreDir(w.cwd));
    url = await start(w);
    let made = madeTimes(w);
    const all = await Promise.all(Array.from({ length: 20 }, () => load(url, [...refs, UNKNOWN])));
    for (const x of all) assert.deepEqual([x.came, x.missing], [refs, [UNKNOWN]]);
    assert.equal(madeTimes(w), made + 1, "made once");
    // what no file has: said at once, nothing made for it
    assert.deepEqual(await load(url, [UNKNOWN]), { came: [], missing: [UNKNOWN], asks: 1 });
    assert.equal((await ask(`${url}/image/${UNKNOWN}`)).status, 404);
    assert.equal(madeTimes(w), made + 1);
    // the file the app follows is that one: not made again when it asks for it
    assert.equal((await ask(`${url}/${TREE}`)).status, 200);
    assert.equal(madeTimes(w), made + 1);

    // the images alone removed, the file still held by the bridge: made again for them, one by one too
    made = madeTimes(w);
    gone(w, imageStoreDir(w.cwd));
    const ones = await Promise.all(refs.map((s) => ask(`${url}/image/${s}`)));
    assert.deepEqual(ones.map((x) => [x.status, sha(x.body)]), refs.map((s) => [200, s]));
    assert.equal(madeTimes(w), made + 1);
  } finally {
    await w.run(["live", "stop"]);
    w.cleanup();
  }
});

test("images that take longer than an ask waits: more, one alone 503 image.making; a file kept with its images left for later is made with them for the app that asks", opts, async () => {
  const w = await research();
  try {
    let url = await start(w);
    const refs = refsIn((await ask(`${url}/${TREE}`)).text);
    await until("kept on disk", () => stampsOf(w).length === 1);
    await w.ok(["live", "stop"]);
    // the excerpts strom made gone too, and no time to make one: the file is made without them, once
    gone(w, imageStoreDir(w.cwd), gedStoreDir(w.cwd), path.join(w.cwd, ".strom", "excerpts"));
    url = await start(w, { STROM_LIVE_IMAGES_MS: "0", STROM_LIVE_IMAGES_WAIT_MS: "1" });
    const one = await ask(`${url}/image/${refs[0]!}`);
    assert.deepEqual([one.status, (JSON.parse(one.text) as { code: string }).code, one.headers["retry-after"]], [503, "image.making", "2"]);
    const first = JSON.parse((await ask(`${url}/images`, { images: refs })).text) as Batch;
    assert.deepEqual([first.images, first.missing, first.more], [[], [], refs], "nothing missing while it is made");
    await until("kept without its images", () => stampsOf(w).length === 1);
    await w.ok(["live", "stop"]);

    // time for them again, the research the same: the file kept is made with them
    url = await start(w);
    const made = madeTimes(w);
    const got = await load(url, [...refs, UNKNOWN]);
    assert.deepEqual([got.came, got.missing], [refs, [UNKNOWN]]);
    assert.equal(madeTimes(w), made + 1);
    assert.deepEqual((await load(url, [UNKNOWN])).missing, [UNKNOWN]);
    assert.equal(madeTimes(w), made + 1, "nothing more to bring: not made again");
  } finally {
    await w.run(["live", "stop"]);
    w.cleanup();
  }
});
