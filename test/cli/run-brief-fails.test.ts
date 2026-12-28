// K080: the brief of one task cannot be made — strom run closes that session as interrupted, parks the task with the
// reason and takes the next one; three in a row have a cause in common: the run ends with an error, those tasks back in
// the queue. A brief fails here for real: its file cannot be written (a folder stands in its place).
// A scripted agent only. Made-up names only (Lhoták, Lhota).

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { World, hasGit } from "../helpers.ts";

const opts = { skip: !hasGit, timeout: 240_000 };

const AGENT = `
import { spawnSync } from "node:child_process";
const strom = (...a) => spawnSync("strom", a, { encoding: "utf8", env: process.env, shell: process.platform === "win32" });
const task = /## Task (T\\d{4})/.exec(process.env.STROM_PROMPT ?? "")?.[1];
strom("note", "add", "P1", "Lhoták z Lhoty " + task);
strom("task", "done", task, "--result", "nalezeno");
strom("session", "close", "--summary", "hotovo", "--next", "další");
`;

/** Jan Lhoták (P1) and `tasks` tasks of his line, T1 first; the briefs of the sessions `fails` cannot be written. */
async function world(tasks: number, fails: string[]): Promise<World> {
  const w = new World();
  await w.ready(`world ${JSON.stringify([tasks, fails])}`, async () => {
    await w.withTree("Lhotákovi");
    await w.ok(["lang", "cs"]);
    await w.ok(["research", "new", "Předci Jana", "--new-person", "Jan /Lhoták/", "--sex", "M"]);
    for (let i = 0; i < tasks; i++)
      await w.ok(["task", "add", `Zápis ${i + 1} v Lhotě`, "--level", "locate", "--where", "katalog archivu Lhota", "--why", "rodiče", "--done-when", "zápis", "--about", "P1", "--priority", String(5 - i)]);
    const agent = path.join(w.home, "agent.mjs");
    fs.writeFileSync(agent, AGENT);
    Object.assign(w.env, { STROM_RUNNER_SCRIPT: agent });
    for (const n of fails) fs.mkdirSync(path.join(w.cwd, ".strom", "briefs", `${n}.md`), { recursive: true });
  });
  return w;
}

const run = (w: World, ...args: string[]) => w.run(["run", "--agent", "script", ...args, "--json"]);
const tasksOf = (r: any) => r.json.sessions.map((s: { task: string }) => s.task);
const task = async (w: World, id: string) => (await w.ok(["task", "show", id, "--json"])).json.task;
const sessions = (w: World) =>
  fs.readdirSync(path.join(w.cwd, "data", "sessions"), { recursive: true, encoding: "utf8" })
    .filter((f) => /N\d+\.json$/u.test(f)).sort()
    .map((f) => JSON.parse(fs.readFileSync(path.join(w.cwd, "data", "sessions", f), "utf8")).state);

for (const how of [["--max", "2"], ["--loop"], ["--tasks", "2"]])
  test(`run ${how.join(" ")}: a task whose brief fails is parked with the reason, its session closed, the next tasks worked on; never tried again (K080)`, opts, async () => {
    const w = await world(3, ["N0001"]);
    try {
      const r = await run(w, ...how);
      assert.equal(r.code, 0, r.err);
      assert.deepEqual(tasksOf(r), ["T0002", "T0003"]);
      assert.deepEqual(r.json.unprepared, ["T0001"]);
      assert.deepEqual(sessions(w), ["interrupted", "closed", "closed"]);
      const t = await task(w, "T0001");
      assert.equal(t.state, "parked");
      assert.match(t.parkedReason, /^zadání úkolu se nepodařilo připravit: EISDIR/u);
      assert.match(r.out + r.err, /T0001 odložen: jeho zadání se nepodařilo připravit – EISDIR.*strom task wake T0001.*strom error/u);
      assert.match(fs.readFileSync(path.join(w.cwd, ".strom", "runs", "N0001.log"), "utf8"), /the brief of T0001 could not be made: Error: EISDIR/);
      // back the usual way, and worked on
      await w.ok(["task", "wake", "T0001"]);
      assert.deepEqual(tasksOf(await run(w)), ["T0001"]);
    } finally {
      w.cleanup();
    }
  });

test("run --loop: the briefs of three tasks in a row fail — the run ends with an error, all three back in the queue (K080)", opts, async () => {
  const w = await world(4, ["N0001", "N0002", "N0003"]);
  try {
    const r = await run(w, "--loop");
    assert.equal(r.code, 1);
    assert.equal(r.json.stop, "brief");
    assert.deepEqual(tasksOf(r), []);
    assert.deepEqual(sessions(w), ["interrupted", "interrupted", "interrupted"]);
    for (const id of ["T0001", "T0002", "T0003", "T0004"]) {
      const t = await task(w, id);
      assert.deepEqual([t.state, t.parkedReason], ["open", undefined], id);
    }
    assert.match(r.out + r.err, /T0001, T0002, T0003 zpět ve frontě/u);
    // the cause gone: all worked on, none counted as a task that comes back with nothing
    // (after them the queue may ask for more of its own)
    const again = await run(w, "--loop");
    assert.deepEqual(tasksOf(again).slice(0, 4), ["T0001", "T0002", "T0003", "T0004"]);
  } finally {
    w.cleanup();
  }
});

test("run --loop: failures not in a row never end the run (K080)", opts, async () => {
  const w = await world(5, ["N0001", "N0002", "N0004"]);
  try {
    const r = await run(w, "--loop");
    assert.equal(r.code, 0, r.err);
    assert.deepEqual(tasksOf(r), ["T0003", "T0005"]);
    assert.deepEqual(r.json.unprepared, ["T0001", "T0002", "T0004"]);
    for (const id of r.json.unprepared) assert.equal((await task(w, id)).state, "parked", id);
  } finally {
    w.cleanup();
  }
});

test("run --task: the one task whose brief fails — an error said, its session closed; of two named the other is worked on (K080)", opts, async () => {
  const w = await world(3, ["N0001", "N0002"]);
  try {
    const one = await run(w, "--task", "T0002");
    assert.equal(one.code, 1);
    assert.equal(one.json.stop, "brief");
    assert.match(one.json.stopped, /^zadání se nepodařilo připravit: EISDIR.*strom error/u);
    assert.equal((await task(w, "T0002")).state, "parked");
    assert.deepEqual(sessions(w), ["interrupted"]);
    const two = await run(w, "--task", "T0001", "--task", "T0003");
    assert.equal(two.code, 0, two.err);
    assert.deepEqual(tasksOf(two), ["T0003"]);
    assert.deepEqual(two.json.unprepared, ["T0001"]);
    assert.deepEqual(sessions(w), ["interrupted", "interrupted", "closed"]);
  } finally {
    w.cleanup();
  }
});
