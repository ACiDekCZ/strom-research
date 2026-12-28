// The whole way of a task between two researches of two computers, each through its own bridge, as the Strom app asks
// (spec 201 V3): the task is handed over, opened at the other end, worked on there, returned unfinished and then done;
// at home a result is taken in — nothing of what is decided, a part of it, all of it — and undone, the last first, until
// the research is as it was before. Made-up names only (Lhoták, Lhota).

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { hasGit } from "../helpers.ts";
import type { Person, Task } from "../../src/core/model.ts";
import { Tree } from "../../src/core/tree.ts";
import { app, done, newAsk, openedFrom, putAside, recipient, type App, type Said } from "./handover-app.helpers.ts";
import { found, get, put, type SmallTree } from "./task-small.helpers.ts";
import type { Raw } from "./task-cut.helpers.ts";

const opts = { skip: !hasGit, timeout: 240_000 };
const treeOf = (a: App): Tree => Tree.open(a.root, a.w.env);
const work = (b: App): SmallTree => ({ shared: path.join(b.w.home, "shared"), tree: () => treeOf(b) });
const born = (a: App, id: string): string => treeOf(a).get<Person>(id)!.events.find((e) => e.kind === "BIRT")!.date!;
/** The people, families and sources as they are, without what undoing leaves on them (when they were last written). */
const facts = (a: App) => (["person", "family", "source", "media", "search"] as const).map((k) => treeOf(a).list(k).filter((r) => !("retracted" in r && r.retracted)).map(({ updated: _u, rev: _r, ...r }: Said) => r));

/** The result of `b` returned and put aside at `a`: what it brings. */
async function sent(a: App, b: App, said: Said): Promise<{ file: string; result: string; plan: () => Promise<Said> }> {
  const job = await b.job((await b.sealed("return", { ask: newAsk(), tasks: [{ id: "T0001", ...said }] })).json.job);
  assert.equal(job.state, "done", JSON.stringify(job));
  const file = await putAside(a, fs.readFileSync(path.join(b.desk, job.file.name)));
  return {
    file,
    result: job.result,
    plan: async () => {
      const r = await a.get(`handover/files/${file}/plan`);
      assert.equal(r.status, 200, JSON.stringify(r.json));
      return r.json;
    },
  };
}
const accept = async (a: App, file: string, base: string, take: string[]): Promise<Said> => {
  const r = await a.sealed("accept", { ask: newAsk(), file, base, take });
  assert.equal(r.status, 200, JSON.stringify(r.json));
  return r.json;
};
const undo = (a: App, result: string) => a.sealed("undo", { ask: newAsk(), result });
const state = (a: App) => treeOf(a).get<Task>("T0001")!.state;

test("handed over, opened, returned twice; nothing, a part and all of it taken in, each undone: the research as before", opts, async () => {
  // a slow machine takes over two seconds: a job then (handover-accept), here the answer itself is waited for
  const [a, there] = await Promise.all([app({ env: { STROM_TEST_HANDOVER_QUICK: "60000" } }), recipient()]);
  try {
    assert.ok((await a.get("status")).json.features.includes("task.handover"));
    const handed = await a.job((await a.sealed("hand", await a.hand({ fromName: "Kateřina Lhotáková" }))).json.job);
    assert.equal(handed.state, "done", JSON.stringify(handed));
    const before = facts(a);
    const was = [born(a, "P0002"), born(a, "P0003")];
    const waits = async () => (await a.get("status")).json.waiting.filter((x: Said) => x.kind === "handed").map((x: Said) => [x.id, x.handed.results]);
    assert.deepEqual(await waits(), [["T0001", 0]]);

    // at the other end: a source, a fact and a search; two dates read otherwise
    const b = await openedFrom(there, fs.readFileSync(path.join(a.desk, a.files()[0]!)));
    found(work(b));
    const dated = (id: string, date: string) => {
      const p = get<Person>(work(b), id);
      put(work(b), { [id]: { ...p, events: p.events.map((e) => (e.kind === "BIRT" ? { ...e, date } : e)) } as unknown as Raw });
    };
    dated("P0002", "12 MAR 1821");
    dated("P0003", "3 APR 1825");
    const one = await sent(a, b, { done: false, left: "Chybí matrika oddaných." });

    // nothing of what differs: only what is new
    const plan = await one.plan();
    assert.deepEqual([plan.blocked ?? [], plan.changes.length], [[], 2], JSON.stringify(plan));
    const none = await accept(a, one.file, plan.base, []);
    assert.deepEqual([none.written.changes, none.written.new], [0, plan.counts.new], JSON.stringify(none));
    assert.deepEqual([born(a, "P0002"), born(a, "P0003")], was);
    assert.equal(treeOf(a).get<Person>("P0002")!.events.filter((e) => e.kind === "BAPM").length, 1);
    assert.equal((await undo(a, one.result)).status, 200);
    assert.deepEqual(facts(a), before, "undone: as before");

    // a part of it: one of the two dates; not finished, the task is back in the queue here and says what is left of it
    const again = await one.plan();
    assert.deepEqual(again.changes.map((x: Said) => x.key), plan.changes.map((x: Said) => x.key));
    const first = again.changes.find((x: Said) => x.person.id === "P0002");
    const part = await accept(a, one.file, again.base, [first.key]);
    assert.equal(part.written.changes, 1);
    assert.deepEqual([born(a, "P0002"), born(a, "P0003")], ["12 MAR 1821", was[1]]);
    assert.deepEqual([state(a), await waits()], ["open", []]);
    const queued = (await a.get("status")).json.queue.find((x: Said) => x.id === "T0001");
    assert.deepEqual([queued.result.n, queued.result.left], [1, "Chybí matrika oddaných."], JSON.stringify(queued));
    const half = facts(a);

    // the second result, done: what was not taken is said again, all of it taken in
    dated("P0003", "4 APR 1825");
    const two = await sent(a, b, { done: true });
    const rest = await two.plan();
    assert.deepEqual(rest.changes.map((x: Said) => x.person.id), ["P0003"], JSON.stringify(rest.changes));
    const all = await accept(a, two.file, rest.base, rest.changes.map((x: Said) => x.key));
    assert.deepEqual([all.written.changes, all.left, all.tasks], [1, 0, [{ id: "T0001", state: "done" }]], JSON.stringify(all));
    assert.deepEqual([born(a, "P0002"), born(a, "P0003")], ["12 MAR 1821", "4 APR 1825"]);
    assert.deepEqual([state(a), await waits()], ["done", []]);
    // the history says both, from whom, the last with its undo
    const log = (await a.get("log")).json;
    const said = JSON.stringify(log);
    for (const r of [one, two]) assert.ok(said.includes(r.result), "the history names the result");

    // the last first: the one before cannot be undone under it
    assert.deepEqual([(await undo(a, one.result)).status, born(a, "P0003")], [409, "4 APR 1825"]);
    assert.equal((await undo(a, two.result)).status, 200);
    assert.deepEqual([facts(a), state(a)], [half, "open"]);
    assert.equal((await undo(a, one.result)).status, 200);
    assert.deepEqual([facts(a), await waits()], [before, [["T0001", 0]]]);
    for (const r of [one, two]) assert.equal((await a.get(`handover/results/${r.result}`)).json.state, "undone");
    assert.match((await a.w.ok(["check"], { cwd: a.root })).out, /0 errors|no errors|OK/i);
    assert.deepEqual(treeOf(a).uncommitted(), []);
  } finally {
    await Promise.all([done(a), done(there)]);
  }
});
