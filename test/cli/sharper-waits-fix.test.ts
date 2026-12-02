// The fix sharper-waits (1202, core/sharperwaitfix.ts): the waits for images registered already that a strom before
// 1.40.0 wrote as for images missing (no awaits.again: "2 of 2 saved", the task hung) are set right once by themselves —
// a task whose images were all there before it began to wait waits for a sharper copy of them; one whose images came
// after it began to wait without waking it is back in the queue; the person's own wait, and a wait for an image not
// registered, stay as they are. The research is backed up first; one commit, the marker in strom.json; never again.
// Made-up research (Lhoták, Lhota), synthetic scans; no request leaves this computer.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { World, hasGit } from "../helpers.ts";
import { fixedClock } from "../fixed-clock.ts";
import { Tree } from "../../src/core/tree.ts";
import { update } from "../../src/core/records.ts";
import { awaitedMissing } from "../../src/core/inboxwait.ts";
import { backupsMade } from "../../src/core/backup.ts";
import { SHARPER_WAITS_SETTLED, settleSharperWaits, sharperWaitFixes } from "../../src/core/sharperwaitfix.ts";
import { encodeJpeg } from "../../src/image/jpeg-encode.ts";
import { resize } from "../../src/image/image.ts";
import { page } from "../scanpages.ts";
import type { Task } from "../../src/core/model.ts";

const opts = { skip: !hasGit };
const small = (seed: number) => encodeJpeg(resize(page(seed, 1200, 1600), 600, 800), 80);
const open = (w: World) => Tree.open(w.cwd, w.env);
const task = (w: World, id: string) => open(w).get<Task>(id)!;
const commits = (w: World) => Number(execFileSync("git", ["rev-list", "--count", "HEAD"], { cwd: w.cwd, encoding: "utf8" }).trim());

/** A wait as a strom before 1.40.0 wrote it: its images, no again — by an agent's session or by the person. */
function oldWait(w: World, id: string, images: string, since: string, by: string): void {
  const tree = open(w);
  tree.actor = by;
  tree.withTreeLock(() => {
    update<Task>(tree, id, "task", (x) => ({ ...x, state: "waiting", waitingOn: `snímky ${images} ostřeji`, awaits: { recordset: "B0001", images, folder: "lhota-n", since } }), {
      op: "task.wait",
      targets: [id],
      summary: `${id} wait`,
    });
    tree.commit(`${id} wait`);
  });
}

test("1202: waits an older strom wrote for images registered — waiting for a sharper copy, or back in the queue where a copy came; the person's wait and a missing image left; backed up, once", opts, async () => {
  const c = fixedClock();
  const w = new World();
  try {
    await w.withTree("Lhotákovi");
    await w.ok(["research", "new", "X", "--new-person", "Jan /Lhoták/"]);
    await w.ok(["recordset", "add", "Lhota N 1850–1870", "--url", "https://genbaza.pl/skan/4711?n=1"]); // B1
    for (const n of [1, 2, 3, 4]) await w.ok(["task", "add", `Křest ${n}`, "--level", "link", "--where", "B1", "--why", "a", "--done-when", "b"]); // T1–T4
    const before = new Date(Date.now() - 24 * 3600_000).toISOString();
    const inbox = path.join(w.home, "shared", "inbox", "lhota-n");
    fs.mkdirSync(inbox, { recursive: true });
    for (const n of [23, 24, 25]) fs.writeFileSync(path.join(inbox, `${n}.jpg`), small(n));
    await w.ok(["media", "add", "--inbox", "lhota-n", "--recordset", "B1"]);
    const after = new Date(Date.now() + 60_000).toISOString();
    oldWait(w, "T0001", "23–24", after, "N0007"); // registered before it waited: hangs
    oldWait(w, "T0002", "25", before, "N0007"); // came after it began to wait, never woke it
    oldWait(w, "T0003", "23", after, "user"); // the person's own wait
    oldWait(w, "T0004", "23, 30", after, "agent"); // 30 is missing indeed
    const t3 = structuredClone(task(w, "T0003"));
    const t4 = structuredClone(task(w, "T0004"));
    assert.deepEqual(awaitedMissing(open(w), task(w, "T0001"), [23, 24]), [], "as an older strom left it: counted saved");

    const found = sharperWaitFixes(open(w));
    assert.deepEqual(found.fixes.map((f) => [f.task, f.to, f.came]), [["T0001", "again", undefined], ["T0002", "wake", "25"]]);
    assert.deepEqual(found.left, ["T0003"]);
    const n = commits(w);
    const done = settleSharperWaits(open(w), { from: "1.40.0-beta.4" });
    assert.ok(done, "set right");
    assert.deepEqual([done.again, done.woken, done.left], [["T0001"], ["T0002"], ["T0003"]]);
    assert.ok(done.backup, "backed up first");
    assert.equal(done.backup.from, "1.40.0-beta.4");
    assert.ok(fs.existsSync(path.join(done.backup.path, "trees", path.basename(w.cwd), "strom.json")));
    assert.match(fs.readFileSync(path.join(done.backup.path, "README.txt"), "utf8"), /ostřejší kopii|sharper copy/u);
    assert.equal(commits(w), n + 1, "one commit");

    const t1 = task(w, "T0001");
    assert.deepEqual([t1.state, t1.awaits?.images, t1.awaits?.again], ["waiting", "23–24", "23–24"]);
    assert.deepEqual(awaitedMissing(open(w), t1, [23, 24]), [23, 24], "counted missing until a sharper copy comes");
    const t2 = task(w, "T0002");
    assert.equal(t2.state, "open");
    assert.equal(t2.awaits, undefined);
    assert.match(t2.notes.at(-1)!.text, /image 25 of B0001 registered after it began to wait .* back to the agent/u);
    assert.deepEqual(task(w, "T0003"), t3, "the person's wait as it was");
    assert.deepEqual(task(w, "T0004"), t4, "a wait for an image missing as it was");

    const ops = open(w).readOps().filter((o) => o.reason?.includes("hung"));
    assert.deepEqual(ops.map((o) => [o.op, o.targets[0]]), [["task.wait", "T0001"], ["task.wake", "T0002"]]);
    assert.ok(open(w).config.settled?.includes(SHARPER_WAITS_SETTLED));

    // once: never again, nothing more backed up
    oldWait(w, "T0001", "24", after, "N0008");
    assert.equal(settleSharperWaits(open(w)), undefined);
    assert.equal(task(w, "T0001").awaits?.again, undefined);
    assert.equal(backupsMade(w.env).length, 1);
  } finally {
    c.stop();
    w.cleanup();
  }
});

test("1202: a research with no such wait — nothing written; the person's own wait alone — the marker, no backup; a dry run writes nothing", opts, async () => {
  const c = fixedClock();
  const w = new World();
  try {
    await w.withTree("Lhotákovi");
    await w.ok(["recordset", "add", "Lhota N 1850–1870", "--url", "https://genbaza.pl/skan/4711?n=1"]); // B1
    await w.ok(["task", "add", "Křest", "--level", "link", "--where", "B1", "--why", "a", "--done-when", "b"]); // T1
    const n = commits(w);
    assert.equal(settleSharperWaits(open(w)), undefined, "nothing to look at");
    assert.equal(commits(w), n, "nothing written");
    const inbox = path.join(w.home, "shared", "inbox", "lhota-n");
    fs.mkdirSync(inbox, { recursive: true });
    fs.writeFileSync(path.join(inbox, "23.jpg"), small(23));
    await w.ok(["media", "add", "--inbox", "lhota-n", "--recordset", "B1"]);
    oldWait(w, "T0001", "23", new Date(Date.now() + 60_000).toISOString(), "user");
    const dry = open(w);
    dry.dryRun = true;
    assert.equal(settleSharperWaits(dry), undefined);
    assert.ok(!open(w).config.settled?.includes(SHARPER_WAITS_SETTLED));
    const was = structuredClone(task(w, "T0001"));
    const done = settleSharperWaits(open(w));
    assert.deepEqual(done, { again: [], woken: [], left: ["T0001"] });
    assert.deepEqual(task(w, "T0001"), was);
    assert.ok(open(w).config.settled?.includes(SHARPER_WAITS_SETTLED));
    assert.deepEqual(backupsMade(w.env), []);
  } finally {
    c.stop();
    w.cleanup();
  }
});
