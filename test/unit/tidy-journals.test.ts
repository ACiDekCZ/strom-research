// The journals agents append to (measurements, views looked at, answers of the gates) made shorter while somebody is at
// work too, no line lost; what a process ended in the middle left aside goes after a day; a lock of the tidy whose
// process ended long ago, its number another process's now, never stops the order for good.
import "../helpers.ts"; // run alone too: never the person's home and settings
import { test, type TestContext } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fixedClock } from "../fixed-clock.ts";
import { autoTidy, LIMITS, setTidyOn, shortenJournal, tidyPlan, trimJournal } from "../../src/core/tidy.ts";
import { Tree } from "../../src/core/tree.ts";
import { enterWorker } from "../../src/core/workers.ts";

const HOUR = 3600_000;
const DAY = 24 * HOUR;

function research(t: TestContext): Tree {
  const clock = fixedClock();
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "strom-tidyjournals-"));
  t.after(() => {
    clock.stop();
    fs.rmSync(dir, { recursive: true, force: true });
  });
  return Tree.create(path.join(dir, "Lhotákovi"), "Lhotákovi", "cs", { ...process.env, STROM_COMPACT: "off" });
}

/** A journal of at least so many bytes, its lines written `daysAgo`, each with its number. */
function journal(file: string, bytes: number, daysAgo = 1): number {
  const at = new Date(Date.now() - daysAgo * DAY).toISOString();
  const lines: string[] = [];
  let size = 0;
  for (let n = 0; size < bytes; n++) {
    const line = `{"at":"${at}","n":${n},"text":"${"čtení 読む ".repeat(200)}"}\n`;
    lines.push(line);
    size += Buffer.byteLength(line);
  }
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, lines.join(""));
  return lines.length;
}

const numbers = (file: string) => fs.readFileSync(file, "utf8").trim().split("\n").map((l) => (JSON.parse(l) as { n: number }).n);

test("while an agent is at work: a journal beyond its size keeps its newest part, one only old and the use of sessions wait for a quiet moment", (t) => {
  const tree = research(t);
  setTidyOn(tree.root);
  t.after(enterWorker(tree.root, "w-1", "run"));
  const s = (...p: string[]) => path.join(tree.root, ".strom", ...p);
  const views = journal(s("views", "views.jsonl"), LIMITS.views.journal + 1000);
  const fetches = journal(s("metrics", "fetch.jsonl"), LIMITS.metrics.bytes + 1000);
  const gate = journal(s("gate.log"), LIMITS.gate.bytes + 1000);
  const old = journal(s("metrics", "readers.jsonl"), 10_000, LIMITS.metrics.days + 10);
  journal(s("metrics", "usage", "N0001.jsonl"), 1000, LIMITS.metrics.days + 10);
  const past = new Date(Date.now() - (LIMITS.metrics.days + 10) * DAY);
  fs.utimesSync(s("metrics", "usage", "N0001.jsonl"), past, past);
  autoTidy(tree);
  for (const [file, count, limit] of [[s("views", "views.jsonl"), views, LIMITS.views.journal], [s("metrics", "fetch.jsonl"), fetches, LIMITS.metrics.bytes], [s("gate.log"), gate, LIMITS.gate.bytes]] as const) {
    const kept = numbers(file);
    assert.ok(kept.length < count && fs.statSync(file).size < limit, file);
    assert.deepEqual([kept.at(-1), kept[0]], [count - 1, count - kept.length], `its newest lines, whole: ${file}`);
  }
  assert.equal(numbers(s("metrics", "readers.jsonl")).length, old);
  assert.ok(fs.existsSync(s("metrics", "usage", "N0001.jsonl")));
  assert.deepEqual(tidyPlan(tree).items, []);
});

test("a journal made shorter while others append to it: every line written meanwhile is there once, one cut short at the end too", (t) => {
  const tree = research(t);
  const file = path.join(tree.root, ".strom", "metrics", "fetch.jsonl");
  const count = journal(file, 50_000);
  const line = (n: number) => `{"n":${n},"text":"připsáno"}\n`;
  // a line half written as the journal is read, ended before it is put in its place
  fs.appendFileSync(file, line(count).slice(0, 12));
  let late: number | undefined;
  const cut = shortenJournal(file, (text) => trimJournal(text, 0, 20_000), {
    beforeRename: () => {
      fs.appendFileSync(file, line(count).slice(12) + line(count + 1));
      // a writer that opened the journal before it was replaced and writes after it (Windows: closed, tried again)
      if (process.platform !== "win32") late = fs.openSync(file, "a");
    },
    afterRename: () => {
      if (late === undefined) return;
      fs.writeSync(late, line(count + 2));
      fs.closeSync(late);
    },
  });
  assert.ok(cut > 0);
  const kept = numbers(file);
  const last = late === undefined ? count + 1 : count + 2;
  assert.deepEqual(kept, Array.from({ length: last - kept[0]! + 1 }, (_, i) => kept[0]! + i));
  assert.ok(kept[0]! > 0);
  assert.deepEqual(fs.readdirSync(path.dirname(file)), ["fetch.jsonl"], "nothing left beside it");
  // nothing to cut: untouched
  const before = fs.statSync(file).ino;
  assert.equal(shortenJournal(file, (text) => text), 0);
  assert.equal(fs.statSync(file).ino, before);
});

test("the files a lock or a journal left aside when their process ended go after a day; the lock itself, one written now and anything else stay", (t) => {
  const tree = research(t);
  const dir = path.join(tree.root, ".strom");
  const put = (name: string, hoursAgo: number) => {
    fs.mkdirSync(path.dirname(path.join(dir, name)), { recursive: true });
    fs.writeFileSync(path.join(dir, name), "{}");
    const at = new Date(Date.now() - hoursAgo * HOUR);
    fs.utimesSync(path.join(dir, name), at, at);
  };
  const gone = ["tree.lock.11452.yirlj41f4e.tmp", "tree.lock.dead.77.ab12cd", "live-owner.lock.5.x1.tmp", "gate.log.42.tmp", "metrics/fetch.jsonl.42.tmp", "views/views.jsonl.42.tmp"];
  const stay = ["tree.lock.wanted", "tree.lock.tmp", "moje.lock.txt", "metrics/fetch.jsonl.old"];
  for (const f of [...gone, ...stay]) put(f, 30);
  put("tree.lock.78755.incxtm99lna.tmp", 2);
  autoTidy(tree);
  assert.deepEqual(gone.filter((f) => fs.existsSync(path.join(dir, f))), []);
  assert.deepEqual([...stay, "tree.lock.78755.incxtm99lna.tmp"].filter((f) => !fs.existsSync(path.join(dir, f))), []);
});

test("the tidy's lock of a process that ended days ago, its number another living process's now: taken over; one held lately is respected", (t) => {
  const tree = research(t);
  setTidyOn(tree.root);
  const lock = path.join(tree.root, ".strom", "tidy.lock");
  const file = path.join(tree.root, ".strom", "gate.log");
  // (the parent: alive, never a tidy)
  const held = (hoursAgo: number) => fs.writeFileSync(lock, JSON.stringify({ pid: process.ppid, host: os.hostname(), at: new Date(Date.now() - hoursAgo * HOUR).toISOString(), owner: "keeping order" }));
  const count = journal(file, LIMITS.gate.bytes + 1000);
  held(1);
  autoTidy(tree);
  assert.equal(numbers(file).length, count);
  held(5 * 24);
  autoTidy(tree);
  assert.ok(numbers(file).length < count);
  assert.ok(!fs.existsSync(lock));
});
