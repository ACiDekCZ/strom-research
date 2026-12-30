// What is taken out of many small files, kept with each file as it was (core/filekept.ts), and what the reports of the
// readers say in short (core/reportmarks.ts): the same as when each file is read again, whatever happened to them.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { filesKept, takenOf } from "../../src/core/filekept.ts";
import { parseReport } from "../../src/core/reader.ts";
import { imageKey, loadReadings, readingsByImage } from "../../src/core/readings.ts";
import { marksOf, reportMarks } from "../../src/core/reportmarks.ts";
import type { Media } from "../../src/core/model.ts";
import type { Tree } from "../../src/core/tree.ts";

function folder(): { root: string; dir: string; put: (name: string, text: string, agoMs?: number) => void; done: () => void } {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "strom-kept-"));
  const dir = path.join(root, "notes", "readings");
  fs.mkdirSync(dir, { recursive: true });
  return {
    root,
    dir,
    put: (name, text, agoMs = 60_000) => {
      fs.writeFileSync(path.join(dir, name), text);
      const at = new Date(Date.now() - agoMs);
      fs.utimesSync(path.join(dir, name), at, at);
    },
    done: () => fs.rmSync(root, { recursive: true, force: true }),
  };
}
const read = (f: () => unknown): number => {
  const before = filesKept.read;
  f();
  return filesKept.read - before;
};

test("a file is read once while it stays as it is: changed, new, gone or just written ones are told", () => {
  const w = folder();
  try {
    let write = true;
    const take = () => takenOf(w.root, "zkouška-1", w.dir, ".md", (text, file) => ({ file, n: text.length }), write);
    w.put("b.md", "Lhoták");
    w.put("a.md", "Lhota u Příkladu");
    w.put("c.txt", "not one of them");
    assert.equal(read(take), 2);
    assert.deepEqual([...take()], [["a.md", { file: "a.md", n: 16 }], ["b.md", { file: "b.md", n: 6 }]], "in the order of the names");
    assert.equal(read(take), 0);
    // the same size and the same time of writing, another content: its change is still another
    const at = fs.statSync(path.join(w.dir, "b.md")).mtime;
    fs.writeFileSync(path.join(w.dir, "b.md"), "Lhotak");
    fs.utimesSync(path.join(w.dir, "b.md"), at, at);
    assert.equal(read(take), 1);
    w.put("b.md", "Lhotáková");
    w.put("d.md", "new");
    fs.rmSync(path.join(w.dir, "a.md"));
    assert.equal(read(take), 2);
    assert.deepEqual([...take()].map(([f, v]) => [f, v.n]), [["b.md", 9], ["d.md", 3]]);
    // written a moment ago: it may be written again within the same tick, so it is read each time
    w.put("e.md", "now", 0);
    assert.equal(read(take), 1);
    assert.equal(read(take), 1);
    // what only reads writes nothing
    write = false;
    const file = path.join(w.root, ".strom", "cache", "zkouška-1.json");
    fs.rmSync(file);
    w.put("f.md", "dry");
    take();
    assert.equal(fs.existsSync(file), false);
  } finally {
    w.done();
  }
});

test("another process finds what was kept; a file of it cut short, or of something else, is a help lost, never an answer", async () => {
  const w = folder();
  try {
    w.put("a.md", "Příkladov");
    const go = (n: string) => takenOf(w.root, "zkouška-1", w.dir, ".md", (text) => text.length + n.length * 0);
    go("");
    const file = path.join(w.root, ".strom", "cache", "zkouška-1.json");
    const script = `
      import { filesKept, takenOf } from ${JSON.stringify(new URL("../../src/core/filekept.ts", import.meta.url).href)};
      const got = [...takenOf(process.argv[1], "zkouška-1", process.argv[2], ".md", (t) => t.length)];
      console.log(JSON.stringify([got, filesKept.read]));`;
    const { spawnSync } = await import("node:child_process");
    const other = () => JSON.parse(spawnSync(process.execPath, ["--input-type=module", "-e", script, w.root, w.dir], { encoding: "utf8" }).stdout) as unknown;
    assert.deepEqual(other(), [[["a.md", 9]], 0]);
    for (const bad of ['{"v":1,"files":{"a.md":["', "[]", '{"v":2,"files":{}}', '{"v":1,"files":{"a.md":7}}']) {
      fs.writeFileSync(file, bad);
      assert.deepEqual(other(), [[["a.md", 9]], 1], bad);
    }
  } finally {
    w.done();
  }
});

const REPORTS: Record<string, string> = {
  "2026-10-01-křty-1.md": "# Reading B0001-0005\nQuestion: křty\n\n## Image 5 · M0005\nresult: nothing\n\n## Image 6 · M0006\nresult: found\n- **Text**: Lhoták\n",
  "2026-10-01-křty-2.md": "# Reading B0001-0007\nQuestion: křty\nBlind: yes\n\n## Image 7 · M0007\n**Result:** unclear\nillegible: the third line\n",
  "2026-10-02-bez-knihy-1.md": "# Čtení\n\n## Image 5 · M0005\nresult: found\n",
  "2026-10-03-bez-obrazu-1.md": "# Reading B0002-0001\n\n## Image 9\nresult: unclear\n",
  "2026-10-04-clips-1.md": "# Clips\n\n## Image 5 · M0005\nresult: found\n",
  "2026-10-05-bez-výsledku-1.md": "# Reading B0001-0006\n\n## Image 6 · M0006\nthe page is empty\n",
  "2026-10-06-kniha-níž-1.md": "# Zápis\n\n## Image 9\nresult: found\n# Reading B0002-0009\n",
  "prázdná.md": "",
};
const MEDIA = [5, 6, 7].map((n) => ({ id: `M000${n}`, type: "media", recordset: "B0001", image: n }) as unknown as Media);

test("the marks of a report say what its blocks say; the readings of a few images are those of all of them", () => {
  const w = folder();
  try {
    for (const [f, text] of Object.entries(REPORTS)) w.put(f, text);
    const tree = { root: w.root, dryRun: false, list: (t: string) => (t === "media" ? MEDIA : []) } as unknown as Tree;
    const marks = reportMarks(w.root);
    for (const [f, text] of Object.entries(REPORTS)) {
      assert.deepEqual(marks.get(f), marksOf(text), f);
      assert.deepEqual(marksOf(text).marks.map((x) => [x.media, x.number]), parseReport(text).map((x) => [x.media, x.number]), f);
    }
    assert.equal(marks.get("2026-10-05-bez-výsledku-1.md")!.marks[0]!.result, undefined, "a block without a result is no reading");
    const all = loadReadings(tree);
    const byImage = readingsByImage(tree, all);
    assert.ok(byImage.size >= 4, String(byImage.size));
    for (const key of [...byImage.keys(), "B0009:1"]) {
      const some = loadReadings(tree, new Set([key]));
      assert.deepEqual(readingsByImage(tree, some).get(key), byImage.get(key), key);
      assert.deepEqual(some, all.filter((r) => some.some((s) => s.stem === r.stem)), `${key}: each whole, in the same order`);
    }
    assert.equal(loadReadings(tree, new Set([imageKey(MEDIA[2]!)])).find((r) => r.stem.endsWith("křty"))!.reports.length, 2, "the whole reading, its other reports too");
    assert.deepEqual(loadReadings(tree, new Set()), []);
  } finally {
    w.done();
  }
});
