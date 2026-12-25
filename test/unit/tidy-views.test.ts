// Views of scans kept in order while agents are at work (2026-12-25: 17.4 GB of them in a research whose runs follow one
// another without a pause): only those unused for hours go, the longest unused first, down to a larger limit; a view used
// again renews its time; one gone is made again; a tidy by itself takes only so long and is never done by two at once.
import "../helpers.ts"; // run alone too: never the person's home and settings
import { test, type TestContext } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fixedClock } from "../fixed-clock.ts";
import { encodeJpeg } from "../../src/image/jpeg-encode.ts";
import { acquireLock } from "../../src/core/lock.ts";
import { readableFile, type Run } from "../../src/core/readable.ts";
import { autoTidy, LIMITS, tidy, tidyPlan } from "../../src/core/tidy.ts";
import { Tree } from "../../src/core/tree.ts";
import { freshViews, makeView } from "../../src/core/views.ts";
import { enterWorker } from "../../src/core/workers.ts";

const HOUR = 3600_000;
const MB = 1024 * 1024;

function research(t: TestContext): Tree {
  const clock = fixedClock();
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "strom-tidyviews-"));
  t.after(() => {
    clock.stop();
    fs.rmSync(dir, { recursive: true, force: true });
  });
  return Tree.create(path.join(dir, "Lhotákovi"), "Lhotákovi", "cs", { ...process.env, STROM_COMPACT: "off" });
}

const viewsOf = (tree: Tree) => path.join(tree.root, ".strom", "views");

/** A view of the given size (its bytes never written: a sparse file), last used so many hours ago. */
function view(tree: Tree, name: string, bytes: number, hoursAgo: number): string {
  const file = path.join(viewsOf(tree), name);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, "");
  fs.truncateSync(file, bytes);
  aged(file, hoursAgo);
  return file;
}

function aged(file: string, hoursAgo: number): void {
  const at = new Date(Date.now() - hoursAgo * HOUR);
  fs.utimesSync(file, at, at);
}

const here = (tree: Tree) => fs.readdirSync(viewsOf(tree)).filter((f) => f.endsWith(".jpg")).sort();

function scan(tree: Tree): string {
  const data = new Uint8Array(300 * 200).map((_, i) => (i % 7 === 0 ? 30 : 220));
  const file = path.join(tree.root, "scan.jpg");
  fs.writeFileSync(file, encodeJpeg({ width: 300, height: 200, channels: 1, data }));
  return file;
}

const records = (tree: Tree) => fs.readFileSync(path.join(viewsOf(tree), "views.jsonl"), "utf8").trim().split("\n").map((l) => JSON.parse(l) as { view: string; cached: boolean });

test("while an agent is at work: views unused for hours go, the longest unused first, down to 2 GB; one used lately never", (t) => {
  const tree = research(t);
  const leave = enterWorker(tree.root, "w-1", "run");
  t.after(leave);
  view(tree, "a-used.jpg", 900 * MB, 0.5);
  view(tree, "b-used.jpg", 900 * MB, 2.9);
  view(tree, "c-old.jpg", 200 * MB, 4);
  view(tree, "d-older.jpg", 200 * MB, 5);
  view(tree, "e-oldest.jpg", 200 * MB, 30 * 24);
  const go = tidyPlan(tree).items.filter((i) => i.kind === "views");
  assert.deepEqual(go.map((i) => path.basename(i.path)), ["e-oldest.jpg", "d-older.jpg"], "the longest unused first");
  autoTidy(tree);
  assert.deepEqual(here(tree), ["a-used.jpg", "b-used.jpg", "c-old.jpg"]);
  // used within hours: kept, however much they take
  view(tree, "f-used.jpg", 1500 * MB, 1);
  autoTidy(tree);
  assert.deepEqual(here(tree), ["a-used.jpg", "b-used.jpg", "f-used.jpg"]);
  // under the limit nothing goes, whatever its age
  fs.rmSync(path.join(viewsOf(tree), "f-used.jpg"));
  view(tree, "g-ancient.jpg", 1, 60 * 24);
  autoTidy(tree);
  assert.ok(here(tree).includes("g-ancient.jpg"));
  // nobody at work: the limits as ever (14 days, 500 MB)
  leave();
  autoTidy(tree);
  assert.deepEqual(here(tree), []);
});

test("a view used again renews its time and is recorded as before; one tidied away is made again", (t) => {
  const tree = research(t);
  const file = scan(tree);
  const v = makeView(tree, file, "M0001", { crop: "0,0,0.5,0.5" });
  const bytes = fs.readFileSync(v.file);
  aged(v.file, 10);
  const again = makeView(tree, file, "M0001", { crop: "0,0,0.5,0.5" });
  assert.equal(again.file, v.file);
  assert.equal(again.cached, true);
  assert.ok(Date.now() - fs.statSync(v.file).mtimeMs < HOUR, "its time is its last use");
  fs.rmSync(v.file);
  const third = makeView(tree, file, "M0001", { crop: "0,0,0.5,0.5" });
  assert.equal(third.cached, false);
  assert.deepEqual(fs.readFileSync(v.file), bytes);
  assert.deepEqual(records(tree).map((r) => r.cached), [false, true, false]);
});

test("views of a reader that waited for its turn: renewed, made again when gone, nothing recorded twice; the image gone too: no failure", (t) => {
  const tree = research(t);
  const file = scan(tree);
  const a = makeView(tree, file, "M0001", { half: "left" });
  const b = makeView(tree, file, "M0001", { half: "right" });
  aged(a.file, 10);
  fs.rmSync(b.file);
  freshViews([a.file, b.file, path.join(viewsOf(tree), "unknown.jpg")]);
  assert.ok(Date.now() - fs.statSync(a.file).mtimeMs < HOUR);
  assert.ok(fs.existsSync(b.file));
  assert.equal(records(tree).length, 2);
  fs.rmSync(b.file);
  fs.rmSync(file);
  freshViews([b.file]);
  assert.ok(!fs.existsSync(b.file));
});

test("a view used between the look at what goes and its removal stays", (t) => {
  const tree = research(t);
  const used = view(tree, "a.jpg", 10, 20 * 24);
  view(tree, "b.jpg", 10, 20 * 24);
  const plan = tidyPlan(tree);
  assert.equal(plan.items.length, 2);
  aged(used, 0);
  assert.equal(tidy(tree, plan, "auto").removed, 1);
  assert.deepEqual(here(tree), ["a.jpg"]);
});

test("a tidy by itself removes for so long only, the rest the next time; one beside another does nothing; the person's all at once", (t) => {
  const tree = research(t);
  for (let i = 1; i <= 6; i++) view(tree, `v${i}.jpg`, 10, (20 + i) * 24);
  const none = { ...LIMITS.shrink, removeMs: 0 };
  autoTidy(tree, none);
  assert.equal(here(tree).length, 6);
  // over its time after the first one: the longest unused
  autoTidy(tree, { ...LIMITS.shrink, removeMs: 0.000001 });
  assert.deepEqual(here(tree), ["v1.jpg", "v2.jpg", "v3.jpg", "v4.jpg", "v5.jpg"]);
  assert.match(fs.readFileSync(path.join(tree.root, ".strom", "tidy.log"), "utf8"), /kept in order: 1 removed, 0 shrunk, .* 5 left for next time\n$/);
  // another session's end, or the bridge, at it now
  const release = acquireLock(path.join(tree.root, ".strom", "tidy.lock"), { owner: "keeping order", waitMs: 0 });
  autoTidy(tree);
  assert.equal(here(tree).length, 5);
  release();
  assert.equal(tidy(tree, tidyPlan(tree), "person", none).removed, 5);
  view(tree, "v7.jpg", 10, 20 * 24);
  autoTidy(tree);
  assert.deepEqual(here(tree), []);
  assert.ok(!fs.existsSync(path.join(tree.root, ".strom", "tidy.lock")));
});

test("pictures converted for reading while an agent is at work: one used within hours stays, one long unused goes whole and is made again", (t) => {
  const tree = research(t);
  t.after(enterWorker(tree.root, "w-1", "run"));
  const heic = (name: string) => {
    const f = path.join(tree.root, name);
    fs.writeFileSync(f, Buffer.concat([Buffer.from([0, 0, 0, 24]), Buffer.from("ftypheic"), Buffer.alloc(20), Buffer.from(name)]));
    return f;
  };
  let runs = 0;
  const run: Run = (_cmd, args) => {
    runs++;
    fs.writeFileSync(args.at(-1)!, encodeJpeg({ width: 8, height: 8, channels: 1, data: new Uint8Array(64) }));
    return { status: 0, stdout: "", stderr: "" };
  };
  const bin = path.join(tree.root, "bin");
  fs.mkdirSync(bin);
  fs.writeFileSync(path.join(bin, "heif-convert"), "#!/bin/sh\n", { mode: 0o755 });
  const read = (f: string) => readableFile(tree.root, f, { env: { PATH: bin }, platform: "linux", run }).file;
  const old = read(heic("a.heic"));
  const lately = read(heic("b.heic"));
  assert.equal(runs, 2);
  aged(path.dirname(old), 40 * 24);
  aged(path.dirname(lately), 2);
  autoTidy(tree);
  assert.deepEqual(fs.readdirSync(path.join(tree.root, ".strom", "converted")), [path.basename(path.dirname(lately))]);
  assert.equal(read(path.join(tree.root, "a.heic")), old);
  assert.ok(fs.existsSync(old));
  assert.equal(runs, 3);
});
