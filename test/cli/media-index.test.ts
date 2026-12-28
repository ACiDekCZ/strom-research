// The images of a research in short (core/mediaindex.ts): the queue, the brief
// and the overview read it instead of every image record — and it gives exactly
// what the records give, is made again whenever the images' folder changed, and
// is never kept for a folder that changed a moment ago.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { World, hasGit } from "../helpers.ts";
import { Tree, now } from "../../src/core/tree.ts";
import { rankTasks } from "../../src/core/queue.ts";
import { imagesIndex, indexFile, mediaRecords, recordsFile, sharperCopies } from "../../src/core/mediaindex.ts";
import { registeredImages } from "../../src/core/inboxwait.ts";
import { treeStats } from "../../src/core/overview.ts";
import type { Media, Task } from "../../src/core/model.ts";

const opts = { skip: !hasGit };

/** A research with ancestors, six books, tasks that read them and images in some of them (some taken back). */
async function world(): Promise<World> {
  const w = new World();
  await w.ready("world", async () => {
    await w.withTree();
    await w.ok(["research", "new", "Předci Jana", "--new-person", "Jan /Novák/", "--sex", "M"]);
    await w.ok(["person", "add", "Josef /Novák/", "--sex", "M"]);
    await w.ok(["person", "add", "Marie /Dvořáková/", "--sex", "F"]);
    await w.ok(["family", "add", "--partner", "P2", "--partner", "P3", "--child", "P1"]);
    for (let b = 1; b <= 6; b++) await w.ok(["recordset", "add", `Kniha ${b} Žďár`, "--kinds", "baptism", "--places", "Žďár", "--years", "1850-1870"]);
    let n = 0;
    for (const level of ["link", "verify", "locate"])
      for (let b = 1; b <= 6; b++)
        await w.ok(["task", "add", `Úkol ${++n} 東京`, "--level", level, "--where", `B${b}`, "--why", "a", "--done-when", "b", "--about", `P${1 + (n % 3)}`, "--priority", String(1 + (n % 5))]);
    // images: many in B1, B3 and B5, one in B6 taken back below; B2 and B4 none
    const tree = Tree.open(w.cwd, w.env);
    tree.withTreeLock(() => {
      const at = now();
      const add = (recordset: string, image: number) => {
        const id = tree.allocate("M");
        const m: Media = { id, type: "media", created: at, updated: at, sha: id.padEnd(64, "0"), file: `media/${id}.jpg`, mime: "image/jpeg", size: 1, recordset, image, notes: [] };
        tree.put(m, { op: "media.add", targets: [id], summary: `image ${id}` });
      };
      for (let i = 1; i <= 60; i++) add(["B0001", "B0003", "B0005"][i % 3]!, i);
      add("B0006", 1);
      add("B0005", 7); // the same image again: counted once among the numbers
    });
    tree.commit("images");
    await w.ok(["media", "retract", "M0061", "--reason", "obraz jiné knihy"]);
  });
  return w;
}

/** The order of the queue with the image records read whole (the way before the index). */
function plainOrder(dir: string, env: Record<string, string>): string[] {
  const tree = Tree.open(dir, env);
  tree.list<Media>("media");
  assert.equal(tree.loaded("media"), true);
  return rankTasks(tree, tree.list<Task>("task")).map((r) => `${r.task.id} ${r.why}`);
}

/** The order through the index, and whether the image records were read for it. */
function indexedOrder(dir: string, env: Record<string, string>): { order: string[]; read: boolean } {
  const tree = Tree.open(dir, env);
  const order = rankTasks(tree, tree.list<Task>("task")).map((r) => `${r.task.id} ${r.why}`);
  return { order, read: tree.loaded("media") };
}

/** The images' folder as if it changed a while ago (a folder changed a moment ago never gets an index). */
const PAST = new Date(Date.now() - 60_000);
let settled = 0;
function settle(dir: string): void {
  // (a time of its own each time: a folder changed since is never stamped as it was — as a real change, which is now)
  const at = new Date(PAST.getTime() + ++settled * 1000);
  fs.utimesSync(path.join(dir, "data", "images"), at, at);
}

test("images index: the queue keeps exactly its order with and without the index, and the index is used", opts, async () => {
  const w = await world();
  const file = indexFile(Tree.open(w.cwd, w.env));
  const plain = plainOrder(w.cwd, w.env);
  assert.ok(plain.some((x) => /needs images/.test(x)), "some tasks wait for images");

  // a folder changed a moment ago: the records are read and no index is kept
  fs.rmSync(file, { force: true });
  const fresh = indexedOrder(w.cwd, w.env);
  assert.deepEqual(fresh.order, plain);
  assert.equal(fs.existsSync(file), false, "no index for a folder that just changed");

  settle(w.cwd);
  const first = indexedOrder(w.cwd, w.env);
  assert.deepEqual(first.order, plain);
  assert.equal(fs.existsSync(file), true, "kept once the folder is settled");
  const second = indexedOrder(w.cwd, w.env);
  assert.deepEqual(second.order, plain);
  assert.equal(second.read, false, "the image records are not read again");

  // what the index says equals the records, number by number
  const tree = Tree.open(w.cwd, w.env);
  const viaIndex = imagesIndex(tree);
  assert.equal(tree.loaded("media"), false);
  assert.equal(viaIndex.alive, 61);
  assert.deepEqual(viaIndex.sets.get("B0005")?.images.slice(0, 3), [2, 5, 7]);
  assert.equal(viaIndex.sets.get("B0006"), undefined, "the one image of B6 was taken back");
  assert.equal(treeStats(Tree.open(w.cwd, w.env)).images, 61);
  w.cleanup();
});

test("images index: a change of the images makes it again — an image taken back, one added, an index of another stamp", opts, async () => {
  const w = await world();
  settle(w.cwd);
  indexedOrder(w.cwd, w.env); // the index kept
  const file = indexFile(Tree.open(w.cwd, w.env));
  assert.equal(fs.existsSync(file), true);

  // every image of B3 taken back: its tasks now wait for images
  for (let i = 3; i <= 60; i += 3) await w.ok(["media", "retract", `M${String(i).padStart(4, "0")}`, "--reason", "jiná kniha"]);
  const after = indexedOrder(w.cwd, w.env);
  // the folder changed: the index made again from the records (those changed read again, the others from their kept copy)
  assert.deepEqual(after.order, plainOrder(w.cwd, w.env));
  assert.ok(after.order.some((x) => /needs images/.test(x)));

  // an index that names another stamp is not believed, whatever it says
  settle(w.cwd);
  indexedOrder(w.cwd, w.env);
  const stored = JSON.parse(fs.readFileSync(file, "utf8"));
  fs.writeFileSync(file, JSON.stringify({ ...stored, stamp: { ...stored.stamp, count: stored.stamp.count + 1 }, sets: {}, alive: 0 }));
  const lied = Tree.open(w.cwd, w.env);
  assert.equal(imagesIndex(lied).alive, 41);
  assert.deepEqual(rankTasks(lied, lied.list<Task>("task")).map((r) => `${r.task.id} ${r.why}`), plainOrder(w.cwd, w.env));
  // nor a damaged one
  fs.writeFileSync(file, "{");
  assert.equal(imagesIndex(Tree.open(w.cwd, w.env)).alive, 41);
  w.cleanup();
});

test("images index: a command that fails puts the images back so the folder's stamp changes too", opts, async () => {
  const w = await world();
  const tree = Tree.open(w.cwd, w.env);
  const dir = path.join(w.cwd, "data", "images");
  settle(w.cwd);
  const before = fs.statSync(dir, { bigint: true }).mtimeNs;
  tree.withTreeLock(() => {
    const m = tree.get<Media>("M0001")!;
    tree.put({ ...m, retracted: { at: now(), reason: "x" } }, { op: "media.retract", targets: [m.id], summary: "x" });
  });
  settle(w.cwd);
  tree.rollback();
  assert.notEqual(fs.statSync(dir, { bigint: true }).mtimeNs, before, "the image put back by renaming");
  assert.equal(imagesIndex(Tree.open(w.cwd, w.env)).alive, 61);
  w.cleanup();
});

test("images index: the sharper copies of a book — a part by the whole scan of most pixels, a new scan by the widest scan before it; one taken back counts for nothing", opts, async () => {
  const w = new World();
  try {
    await w.withTree("Lhotákovi");
    await w.ok(["recordset", "add", "Lhota N 1850–1870", "--kinds", "baptism", "--places", "Lhota", "--years", "1850-1870"]);
    const tree = Tree.open(w.cwd, w.env);
    const day = (d: number) => new Date(Date.UTC(2026, 9, d)).toISOString();
    const add = (image: number, created: string, width: number, extra: Partial<Media> = {}): string => {
      let id = "";
      tree.withTreeLock(() => {
        id = tree.allocate("M");
        const m: Media = { id, type: "media", created, updated: created, sha: id.padEnd(64, "0"), file: `media/${id}.jpg`, mime: "image/jpeg", size: 1, recordset: "B0001", image, width, height: width, notes: [], ...extra };
        tree.put(m, { op: "media.add", targets: [id], summary: `image ${id}` });
      });
      return id;
    };
    // image 1: a scan, a wider one later (2.5×), one wider still taken back, a part of half its width at 1200 px
    // (measured against the widest standing scan: 0.96×, no sharper)
    add(1, day(1), 1000);
    const rescan = add(1, day(2), 2500);
    add(1, day(3), 5000, { retracted: { at: day(4), reason: "obraz jiné knihy" } });
    add(1, day(5), 1200, { part: { x: 0, y: 0, w: 0.5, h: 0.5 } });
    // image 2: a scan and a quarter of it at the same width (4×); an earlier narrower scan of image 3 after a wider one
    add(2, day(1), 1000);
    const part = add(2, day(2), 1000, { part: { x: 0.5, y: 0.5, w: 0.25, h: 0.25 } });
    add(3, day(1), 2000);
    add(3, day(2), 1500);
    tree.commit("images");
    settle(w.cwd);
    const copies = sharperCopies(Tree.open(w.cwd, w.env), "B0001", 1.5).map((c) => [c.id, c.image, Number(c.gain.toFixed(2)), !!c.part]);
    assert.deepEqual(copies, [
      [rescan, 1, 2.5, false],
      [part, 2, 4, true],
    ]);
    assert.deepEqual(sharperCopies(Tree.open(w.cwd, w.env), "B0001", 3).map((c) => c.id), [part]);
  } finally {
    w.cleanup();
  }
});

test("image records from one file (the tree for the app): exactly the records, kept only for a settled folder, read again after a change", opts, async () => {
  const w = await world();
  const byId = (all: Media[]) => [...all].sort((a, b) => a.id.localeCompare(b.id));
  const records = () => byId(Tree.open(w.cwd, w.env).list<Media>("media"));
  const file = recordsFile(Tree.open(w.cwd, w.env));
  fs.rmSync(file, { force: true });
  // a folder changed a moment ago: read, nothing kept
  assert.deepEqual(byId(mediaRecords(Tree.open(w.cwd, w.env))), records());
  assert.equal(fs.existsSync(file), false);
  settle(w.cwd);
  assert.deepEqual(byId(mediaRecords(Tree.open(w.cwd, w.env))), records());
  assert.equal(fs.existsSync(file), true, "kept once the folder is settled");
  // read from the file: the records not read (a mark only the kept copy has is what comes back)
  const imagesDir = path.join(w.cwd, "data", "images");
  for (const f of fs.readdirSync(imagesDir)) fs.utimesSync(path.join(imagesDir, f), PAST, PAST);
  fs.rmSync(file);
  mediaRecords(Tree.open(w.cwd, w.env));
  settle(w.cwd);
  mediaRecords(Tree.open(w.cwd, w.env));
  const marked = JSON.parse(fs.readFileSync(file, "utf8"));
  assert.ok(Object.keys(marked.files).length > 3, "each settled file kept with its key");
  for (const m of marked.records) if (m.id === "M0001" || m.id === "M0003") m.marked = true;
  fs.writeFileSync(file, JSON.stringify(marked));
  assert.equal((mediaRecords(Tree.open(w.cwd, w.env)).find((m) => m.id === "M0001") as Media & { marked?: boolean } | undefined)?.marked, true);
  // an image taken back: the folder changed, only the file changed read again (the one taken back as it is now, the
  // others as they were kept — K071: not every record of the folder again)
  await w.ok(["media", "retract", "M0003", "--reason", "jiná kniha"]);
  const after = mediaRecords(Tree.open(w.cwd, w.env)) as (Media & { marked?: boolean })[];
  assert.ok(after.find((m) => m.id === "M0003")?.retracted);
  assert.equal(after.find((m) => m.id === "M0003")?.marked, undefined, "the changed file read again");
  assert.equal(after.find((m) => m.id === "M0001")?.marked, true, "an unchanged file not read again");
  const unmarked = (all: Media[]) => byId(all).map((m) => { const { marked: _, ...rest } = m as Media & { marked?: boolean }; return rest; });
  assert.deepEqual(unmarked(after), unmarked(records()));
  fs.rmSync(file);
  // a file of another stamp, or damaged: never believed
  settle(w.cwd);
  mediaRecords(Tree.open(w.cwd, w.env));
  const stored = JSON.parse(fs.readFileSync(file, "utf8"));
  fs.writeFileSync(file, JSON.stringify({ ...stored, stamp: { ...stored.stamp, count: stored.stamp.count + 1 }, records: [] }));
  assert.deepEqual(byId(mediaRecords(Tree.open(w.cwd, w.env))), records());
  fs.writeFileSync(file, "{");
  assert.deepEqual(byId(mediaRecords(Tree.open(w.cwd, w.env))), records());
  w.cleanup();
});

test("registered images of a book (what a task waiting for images has): exactly what the image records say — a part counts, one taken back not, the same image twice once — and never every image record read (the budget: none, once the index is kept)", opts, async () => {
  const w = await world();
  // a part of an image of B2 (a book without whole images): asked for too, so registered
  const tree0 = Tree.open(w.cwd, w.env);
  tree0.withTreeLock(() => {
    const at = now();
    const id = tree0.allocate("M");
    const m: Media = { id, type: "media", created: at, updated: at, sha: id.padEnd(64, "0"), file: `media/${id}.jpg`, mime: "image/jpeg", size: 1, recordset: "B0002", image: 12, part: { x: 0.1, y: 0.2, w: 0.5, h: 0.4 }, notes: [] };
    tree0.put(m, { op: "media.add", targets: [id], summary: `image ${id}` });
  });
  tree0.commit("a part");
  // as the records say it (the way before: every image record read for each book)
  const plain = (rs: string) => {
    const tree = Tree.open(w.cwd, w.env);
    return [...new Set(tree.list<Media>("media").filter((m) => !m.retracted && m.recordset === rs && m.image !== undefined).map((m) => m.image!))].sort((a, b) => a - b);
  };
  const books = ["B0001", "B0002", "B0003", "B0004", "B0005", "B0006", "B0099"];
  settle(w.cwd);
  imagesIndex(Tree.open(w.cwd, w.env));
  assert.ok(fs.existsSync(indexFile(Tree.open(w.cwd, w.env))), "the index kept");
  const tree = Tree.open(w.cwd, w.env);
  for (const rs of books) assert.deepEqual([...registeredImages(tree, rs)].sort((a, b) => a - b), plain(rs), rs);
  assert.deepEqual([...registeredImages(tree, "B0002")], [12], "a part counts");
  assert.deepEqual([...registeredImages(tree, "B0006")], [], "an image taken back does not");
  // every book asked, many times over (a bridge's look at each task waiting for images): no image record read at all
  for (let i = 0; i < 50; i++) for (const rs of books) registeredImages(tree, rs);
  assert.equal(tree.loaded("media"), false, "the image records never read whole");
  // an image registered in this process: what it holds counts at once
  tree.withTreeLock(() => {
    const at = now();
    const id = tree.allocate("M");
    tree.put({ id, type: "media", created: at, updated: at, sha: id.padEnd(64, "0"), file: `media/${id}.jpg`, mime: "image/jpeg", size: 1, recordset: "B0004", image: 3, notes: [] } as Media, { op: "media.add", targets: [id], summary: `image ${id}` });
  });
  assert.deepEqual([...registeredImages(tree, "B0004")], [3]);
  tree.commit("one more");
  w.cleanup();
});
