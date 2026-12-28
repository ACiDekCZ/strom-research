// What the sorting of one batch looks for (spec 199, feature batch.what) and the frames of people and houses proposed in
// the same intake task: intake.auto with regions.auto — one task for the files and their frames (at most 12 files, the
// method's part and whom each photo is of in its brief), a find afterwards only for the photos it did not get to; only
// intake.auto — the task as before; `what` of a batch wins over the setting, is kept with it and said by the bridge; a
// photo under way in one is left out of the other. Synthetic data only.

import { afterEach, test } from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { World, hasGit } from "../helpers.ts";
import { encodeImage } from "../../src/image/index.ts";
import { Tree } from "../../src/core/tree.ts";
import { queueSort, saveSort } from "../../src/core/sort.ts";
import { material } from "../../src/core/material.ts";
import { REGIONS_ORIGIN, type Task } from "../../src/core/model.ts";

const opts = { skip: !hasGit || process.platform === "win32", timeout: 240_000 };
const APP = "https://beta.stromapp.info";
const PART = /People and houses on the photos of this task/u;
const made: World[] = [];
afterEach(() => {
  for (const w of made.splice(0)) w.cleanup();
});

const photo = (grey: number) => Buffer.from(encodeImage({ width: 800, height: 600, channels: 3, data: new Uint8Array(800 * 600 * 3).fill(grey) }, "jpeg", 80));
const tasks = (w: World, origin?: string) => Tree.open(w.cwd, w.env).list<Task>("task").filter((t) => (origin === undefined ? t.level === "intake" : t.origin === origin));
const finds = (w: World) => tasks(w, REGIONS_ORIGIN);

async function world(...on: string[]): Promise<World> {
  const w = new World();
  made.push(w);
  await w.withTree("Lhotákovi");
  await w.ok(["person", "add", "Vojtěch /Lhoták/", "--sex", "M"]); // P0001
  for (const key of on) await w.ok(["config", "set", key, "on", "--for-tree"], { tty: true });
  return w;
}

/** Files of a batch sent as the bridge would take them (strom media original --batch). */
async function send(w: World, batch: string, files: Record<string, Buffer | string>): Promise<string[]> {
  const ids: string[] = [];
  for (const [name, data] of Object.entries(files)) {
    const f = path.join(w.dir, name);
    fs.writeFileSync(f, data);
    ids.push((await w.ok(["media", "original", f, "--batch", batch, "--path", `Krabice/${name}`, "--json"])).json.input as string);
  }
  return ids;
}
const photos = (n: number, from = 20) => Object.fromEntries(Array.from({ length: n }, (_, k) => [`foto-${"abcdefghijklmnopqrst"[k]}.jpg`, photo(from + k * 8)]));
const close = async (w: World, batch: string, ...args: string[]) => (await w.ok(["input", "batch", "done", batch, "--name", "Krabice", "--person", "P0001", ...args, "--json"])).json;

test("both settings on: the frames in the sorting tasks themselves, of at most 12 files; a find after only for the photo its task did not get to", opts, async () => {
  const w = await world("intake.auto", "regions.auto");
  const ids = await send(w, "a0b1c2d3-e4f5-4a6b", { ...photos(13), "dopis.txt": "Milá Evo, posíláme pozdrav z chalupy.\n".repeat(20) });
  const b = await close(w, "a0b1c2d3-e4f5-4a6b");
  assert.deepEqual([b.tasks.length, b.sort, b.what], [2, true, ["data", "regions"]]);
  const made1 = tasks(w);
  assert.deepEqual(made1.map((t) => [t.regions, t.where.length]), [[true, 7], [true, 7]]);
  assert.equal(finds(w).length, 0, "no task of their own");
  const brief = (await w.ok(["brief", b.tasks[0]])).out;
  assert.match(brief, PART);
  assert.doesNotMatch(brief, /whom it is of/u, "nobody said of any");

  const first = made1[0]!.where;
  // no find beside a task that frames them
  const plan = (await w.ok(["input", "regions", ...first, "--find", "--dry-run", "--json"])).json;
  assert.deepEqual([plan.photos, plan.skipped], [0, { queued: 7 }]);
  // one framed, one looked at with nobody on it, the others not got to
  await w.ok(["input", "regions", first[0]!, "--propose", '[{"x":0.3,"y":0.2,"w":0.1,"h":0.14}]']);
  await w.ok(["input", "regions", first[1]!, "--propose", "[]"]);
  // one in parts alone: looked at whole only once its task is done
  await w.ok(["input", "regions", first[2]!, "--within", "0.5,0,0.5,1", "--propose", '[{"x":0.3,"y":0.2,"w":0.1,"h":0.14}]']);
  const looked = () => material(Tree.open(w.cwd, w.env), w.env.STROM_SHARED, {}).files.filter((f) => f.regionsLooked).map((f) => f.id).sort();
  assert.deepEqual(looked(), first.slice(0, 2).sort());
  await w.ok(["input", "sort", ...first, "--as", "photo", "--person", "P0001"]);
  assert.equal(finds(w).length, 0, "sorted within the task: its frames are its own");
  const done = await w.ok(["task", "done", b.tasks[0], "--result", "vše roztříděno"]);
  assert.match(done.out + done.err, /not looked at for people and houses/u);
  assert.deepEqual(finds(w).map((t) => t.where), [first.slice(3)]);
  assert.deepEqual(looked(), first.slice(0, 3).sort());
  assert.ok(!ids.some((i) => finds(w).some((t) => t.where.includes(i)) && i === first[1]), "looked at once: never asked again");
  assert.equal((await w.ok(["check"])).code, 0);
});

test("only intake.auto: the task as before, 25 files and no word of frames; the frames asked for this batch alone", opts, async () => {
  const w = await world("intake.auto");
  await send(w, "b0b1c2d3-e4f5-4a6b", photos(13));
  const b = await close(w, "b0b1c2d3-e4f5-4a6b");
  assert.deepEqual([b.tasks.length, b.what], [1, ["data"]]);
  assert.equal(tasks(w)[0]!.regions, undefined);
  assert.doesNotMatch(tasks(w)[0]!.doneWhen, /propos/u);
  assert.doesNotMatch((await w.ok(["brief", b.tasks[0]])).out, PART);
  await send(w, "c0b1c2d3-e4f5-4a6b", photos(2, 201));
  const own = await close(w, "c0b1c2d3-e4f5-4a6b", "--what", "regions,data");
  assert.deepEqual([own.tasks.length, own.what, Tree.open(w.cwd, w.env).get<Task>(own.tasks[0])!.regions], [1, ["data", "regions"], true]);
  const bad = await w.run(["input", "batch", "done", "c0b1c2d3-e4f5-4a6b", "--what", "faces", "--json"]);
  assert.notEqual(bad.code, 0);
});

test("data alone said of a batch wins over regions.auto; regions alone are finds only, and kept with the batch for its later sorting", opts, async () => {
  const w = await world("regions.auto");
  const ids = await send(w, "d0b1c2d3-e4f5-4a6b", photos(2));
  const data = await close(w, "d0b1c2d3-e4f5-4a6b", "--sort", "--what", "data");
  assert.deepEqual([data.tasks.length, data.what, tasks(w)[0]!.regions], [1, ["data"], undefined]);
  await w.ok(["input", "sort", ...ids, "--as", "photo"]);
  assert.equal(finds(w).length, 0, "the frames were not asked for");

  const more = await send(w, "e0b1c2d3-e4f5-4a6b", { ...photos(2, 101), "dopis.txt": "Milá Evo, posíláme pozdrav z chalupy.\n".repeat(20) });
  const kept = await close(w, "e0b1c2d3-e4f5-4a6b", "--no-sort", "--what", "regions");
  assert.deepEqual([kept.tasks, kept.sort, kept.what], [[], false, ["regions"]]);
  const later = await close(w, "e0b1c2d3-e4f5-4a6b", "--sort");
  assert.deepEqual([later.sort, later.what, later.tasks], [false, ["regions"], finds(w).map((t) => t.id)]);
  assert.deepEqual(finds(w).map((t) => t.where), [more.slice(0, 2)]);
  assert.deepEqual((await close(w, "e0b1c2d3-e4f5-4a6b", "--sort")).tasks, later.tasks, "asked again: none more");
  // its files sorted after all
  const sorted = await close(w, "e0b1c2d3-e4f5-4a6b", "--sort", "--what", "data");
  assert.deepEqual([sorted.sort, sorted.tasks.length], [true, 2]);
});

test("a single photo from the app with both settings on: one task with its frames, sorted without another", opts, async () => {
  const w = await world("intake.auto", "regions.auto");
  const f = path.join(w.dir, "foto.jpg");
  fs.writeFileSync(f, photo(90));
  const id = (await w.ok(["media", "original", f, "--person", "P0001", "--json"])).json.input as string;
  assert.deepEqual(tasks(w).map((t) => [t.where, t.regions]), [[[id], true]]);
  assert.match((await w.ok(["brief", tasks(w)[0]!.id])).out, /whom it is of \(suggestPersonId only from these.*P0001/u);
  await w.ok(["input", "regions", id, "--propose", '[{"x":0.3,"y":0.2,"w":0.1,"h":0.14}]']);
  await w.ok(["input", "sort", id, "--as", "photo", "--person", "P0001"]);
  await w.ok(["task", "done", tasks(w)[0]!.id, "--result", "hotovo"]);
  assert.equal(finds(w).length, 0);
});

type Answer = { status: number; body: any };
function request(url: string, method = "GET", body?: unknown, headers: Record<string, string> = {}): Promise<Answer> {
  return new Promise((resolve, reject) => {
    const data = body === undefined ? undefined : Buffer.isBuffer(body) ? body : Buffer.from(JSON.stringify(body), "utf8");
    const req = http.request(url, { agent: false, method, headers: { Origin: APP, ...(data ? { "Content-Type": "text/plain;charset=UTF-8", "Content-Length": String(data.length) } : {}), ...headers } }, (res) => {
      let text = "";
      res.setEncoding("utf8");
      res.on("data", (d) => (text += d));
      res.on("end", () => resolve({ status: res.statusCode ?? 0, body: JSON.parse(text) }));
    });
    req.on("error", reject);
    req.end(data);
  });
}

test("the bridge: what of a batch checked before it is closed, kept and said; an older app without it as before", opts, async () => {
  const w = await world();
  w.env.STROM_LIVE_POLL_MS = "100";
  const info = (await w.ok(["live", "start", "--json"])).json;
  const put = async (batch: string, b: Buffer, where: string) => {
    const sha = crypto.createHash("sha256").update(b).digest("hex");
    const r = await request(`${info.url}/media/${sha}`, "PUT", b, { "X-Strom-Batch": batch, "X-Strom-Path": encodeURIComponent(where), "Content-Type": "application/octet-stream" });
    assert.equal(r.status, 200, JSON.stringify(r.body));
  };
  try {
    const A = "1a2b3c4d-5e6f-4a7b";
    await put(A, photo(60), "Krabice/foto.jpg");
    for (const what of ["regions", [], ["faces"], ["data", "faces"], 1, null]) {
      const bad = await request(`${info.url}/batch/${A}/done`, "POST", { sort: true, what });
      assert.deepEqual([bad.status, bad.body.code, bad.body.params?.field, bad.body.batch], [400, "material.body", "what", A], JSON.stringify(what));
    }
    const done = await request(`${info.url}/batch/${A}/done`, "POST", { name: "Krabice", sort: false, what: ["regions", "data"] });
    assert.deepEqual([done.status, done.body.sort, done.body.what, done.body.tasks], [200, false, ["data", "regions"], []], JSON.stringify(done.body));
    const row = async () => (await request(`${info.url}/status`)).body.batches.find((b: any) => b.id === A);
    assert.deepEqual((await row()).what, ["data", "regions"]);
    const sorted = await request(`${info.url}/batch/${A}/done`, "POST", { sort: true });
    assert.deepEqual([sorted.body.sort, sorted.body.what, sorted.body.tasks.length], [true, ["data", "regions"], 1], JSON.stringify(sorted.body));
    assert.equal(tasks(w)[0]!.regions, true);

    const B = "2b3c4d5e-6f7a-4b8c";
    await put(B, photo(200), "Krabice/druhá.jpg");
    const old = await request(`${info.url}/batch/${B}/done`, "POST", { sort: true });
    assert.deepEqual([old.body.what, old.body.tasks.length], [["data"], 1]);
    assert.equal(Tree.open(w.cwd, w.env).get<Task>(old.body.tasks[0])!.regions, undefined);
    assert.equal((await request(`${info.url}/status`)).body.batches.find((b: any) => b.id === B).what, undefined, "nobody said");
  } finally {
    await w.ok(["live", "stop"]);
  }
});

test("a photo a sort looks at for frames is left out of a find, and its batch is not sorted by a sort of frames alone", opts, async () => {
  const w = await world();
  const ids = await send(w, "f0b1c2d3-e4f5-4a6b", photos(2));
  await close(w, "f0b1c2d3-e4f5-4a6b");
  const tree = Tree.open(w.cwd, w.env);
  const s = queueSort(tree, { files: [ids[0]!], text: "", what: ["regions"] }, { lang: "cs" });
  const plan = (await w.ok(["input", "regions", ...ids, "--find", "--dry-run", "--json"])).json;
  assert.deepEqual([plan.photos, plan.skipped], [1, { queued: 1 }]);
  saveSort(tree.root, { ...s, state: "done", proposals: [] });
  assert.equal((await w.ok(["input", "batch", "--json"])).json.batches[0].sorted, 0);
  saveSort(tree.root, { ...s, state: "done", what: ["data", "regions"], proposals: [] });
  assert.equal((await w.ok(["input", "batch", "--json"])).json.batches[0].sorted, 1);
});
