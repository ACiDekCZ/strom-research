// The image records an older strom kept (.strom/cache/media.json format 1, without each file's key) taken over without
// reading the records again while the images' folder is exactly as it was then (K071): the first tree for the app after
// an update read tens of thousands of image records for it on a large research (6 s of its build). A folder changed
// since, or a copy that does not tell it whole: the records read again as before.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { World, hasGit } from "../helpers.ts";
import { Tree, now } from "../../src/core/tree.ts";
import { imageRecordsOf } from "../../src/core/mediaindex.ts";
import { keepReads, readsCount } from "../../src/core/json.ts";
import type { Media } from "../../src/core/model.ts";
import { fixedClock } from "../fixed-clock.ts";

const opts = { skip: !hasGit };

/** How many files readJson read while `f` ran (media.json among them). */
function readsIn<T>(f: () => T): { value: T; reads: number } {
  const before = readsCount.read + readsCount.kept;
  const value = f();
  return { value, reads: readsCount.read + readsCount.kept - before };
}

test("media.json of format 1: its records taken over by their files' stat alone, then kept as format 2", opts, async () => {
  keepReads(); // (counted only while kept: the bridge's threads keep them)
  // the folder's age is told by the clock: a fixed one (ZAKLAD §10)
  const clock = fixedClock();
  const w = new World();
  Object.assign(w.env, clock.env);
  try {
    await w.withTree("Lhotákovi");
    await w.ok(["recordset", "add", "Kniha Lhota 東京", "--kinds", "baptism", "--places", "Lhota", "--years", "1850-1870"]);
    const tree = Tree.open(w.cwd, w.env);
    tree.withTreeLock(() => {
      const at = now();
      for (let i = 1; i <= 12; i++) {
        const id = tree.allocate("M");
        const m: Media = { id, type: "media", created: at, updated: at, sha: id.padEnd(64, "0"), file: `media/${id}.jpg`, mime: "image/jpeg", size: 1, recordset: "B0001", image: i, notes: [] };
        tree.put(m, { op: "media.add", targets: [id], summary: `image ${id}` });
      }
    });
    tree.commit("images");
    const dir = path.join(w.cwd, "data", "images");
    const file = path.join(w.cwd, ".strom", "cache", "media.json");
    // the folder as it was a minute ago (a folder changed a moment ago is never taken as settled)
    const past = new Date(Date.now() - 60_000);
    fs.utimesSync(dir, past, past);
    const records = imageRecordsOf(w.cwd, dir, true);
    assert.equal(records.length, 12);
    const v2 = JSON.parse(fs.readFileSync(file, "utf8")) as { v: number; stamp: unknown; records: Media[]; files: Record<string, string> };
    assert.equal(v2.v, 2);

    // what an older strom kept: format 1, the same folder
    fs.writeFileSync(file, JSON.stringify({ v: 1, stamp: v2.stamp, records: v2.records }));
    const taken = readsIn(() => imageRecordsOf(w.cwd, dir, true));
    assert.deepEqual(taken.value, records);
    assert.equal(taken.reads, 1, "only media.json read, none of the records");
    const after = JSON.parse(fs.readFileSync(file, "utf8")) as typeof v2;
    assert.equal(after.v, 2, "kept as format 2");
    assert.deepEqual(after.files, v2.files, "each file's key as reading them gives it");
    assert.equal(readsIn(() => imageRecordsOf(w.cwd, dir, true)).reads, 1);

    // format 1 of a folder changed since: every record read again
    fs.writeFileSync(file, JSON.stringify({ v: 1, stamp: v2.stamp, records: v2.records }));
    const later = new Date(Date.now() - 30_000);
    fs.utimesSync(dir, later, later);
    const again = readsIn(() => imageRecordsOf(w.cwd, dir, true));
    assert.deepEqual(again.value, records);
    assert.ok(again.reads >= 12, `${again.reads} read`);
    // nor one that does not tell all of them
    fs.writeFileSync(file, JSON.stringify({ v: 1, stamp: JSON.parse(fs.readFileSync(file, "utf8")).stamp, records: v2.records.slice(1) }));
    const short = readsIn(() => imageRecordsOf(w.cwd, dir, true));
    assert.deepEqual(short.value, records);
    assert.ok(short.reads >= 12);
  } finally {
    w.cleanup();
    clock.stop();
  }
});
