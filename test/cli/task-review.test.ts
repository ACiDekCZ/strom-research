// Tasks to look at again after a change of the tree (spec 194 K1, K2): a hypothesis decided marks the open tasks of
// its people (an unrelated task stays as it was), a marked task leaves the queue of strom run (the person's own
// instruction stays in it, marked); the agent only proposes (strom task review --propose), the person keeps, drops or
// takes the proposals, each undone as a whole; a task added for the same work is marked a duplicate; the run of the
// agent is queued first and its brief has the tree alone.

import { test } from "node:test";
import assert from "node:assert/strict";
import { World, hasGit } from "../helpers.ts";
import { Tree } from "../../src/core/tree.ts";
import type { RecordSet, Task } from "../../src/core/model.ts";

const opts = { skip: !hasGit };
const AGENT = { env: { AI_AGENT: "1" } };

/**
 * Josef Lhoták (P1) whose parents are unknown; a couple Václav Lhoták + Marie Lhotová (P2, P3, F1); Anna Lhotová (P4)
 * Josef's daughter, nobody of H1. H1: whose son Josef is — A the couple's (linked), B another family's. T1 about P2, T2 about P1 and P3,
 * T3 about P4 (unrelated), T4 the person's instruction about P1.
 */
async function world(): Promise<World> {
  const w = new World();
  await w.ready("world", async () => {
    await w.withTree();
    await w.ok(["research", "new", "Předci Josefa", "--new-person", "Josef /Lhoták/", "--sex", "M"]); // P1
    await w.ok(["person", "add", "Václav /Lhoták/", "--sex", "M"]); // P2
    await w.ok(["person", "add", "Marie /Lhotová/", "--sex", "F"]); // P3
    await w.ok(["person", "add", "Anna /Lhotová/", "--sex", "F"]); // P4
    await w.ok(["family", "add", "--partner", "P2", "--partner", "P3"]); // F1
    await w.ok(["family", "add", "--partner", "P1", "--child", "P4"]); // F2: Anna is Josef's daughter
    await w.ok(["hypothesis", "add", "Čí syn je Josef?", "--about", "P1", "--variant", "A: syn Václava a Marie", "--variant", "B: z jiné rodiny"]); // H1
    await w.ok(["hypothesis", "link", "H1", "A", "--child", "P1", "--of", "F1"]);
    for (const t of await openTasks(w)) await w.ok(["task", "drop", t.id, "--reason", "test"]);
    await w.ok(["task", "add", "Sňatek Václava", "--level", "locate", "--where", "farnost Lhota", "--why", "rodiče Josefa", "--done-when", "zápis", "--about", "P2"]);
    await w.ok(["task", "add", "Křest Josefa u Marie", "--level", "locate", "--where", "farnost Lhota", "--why", "matka", "--done-when", "zápis", "--about", "P1", "--about", "P3"]);
    await w.ok(["task", "add", "Úmrtí Anny", "--level", "locate", "--where", "farnost Lhota", "--why", "jiná větev", "--done-when", "zápis", "--about", "P4"]);
  });
  return w;
}

const openTasks = async (w: World) => ((await w.ok(["task", "list", "--json"])).json.tasks as { id: string }[]) ?? [];
const task = (w: World, id: string) => Tree.open(w.cwd, w.env).get<Task>(id)!;
const ids = (w: World, prefix: string) => Tree.open(w.cwd, w.env).list<Task>("task").filter((t) => t.what.startsWith(prefix)).map((t) => t.id);

test("a hypothesis decided marks the open tasks of its people, not an unrelated one; a marked task leaves the queue, the person's instruction stays in it marked", opts, async () => {
  const w = await world();
  try {
    const [t1] = ids(w, "Sňatek Václava");
    const [t2] = ids(w, "Křest Josefa");
    const [t3] = ids(w, "Úmrtí Anny");
    await w.ok(["task", "add", "Projít matriku Lhoty kvůli Josefovi", "--instruction"]);
    const t4 = Tree.open(w.cwd, w.env).list<Task>("task").find((t) => t.origin === "instruction")!.id;
    await w.ok(["task", "edit", t4, "--about", "P1"]);
    assert.equal(task(w, t1!).review, undefined, "nothing marked before the decision");
    await w.ok(["hypothesis", "decide", "H1", "--variant", "B", "--decision", "zápis jmenuje jiné rodiče"]);
    for (const id of [t1!, t2!]) {
      const r = task(w, id).review;
      assert.ok(r, `${id} marked`);
      assert.deepEqual(r.changes.map((c) => [c.kind, c.ref, c.outcome]), [["hypothesis", "H0001", "B"]]);
    }
    assert.equal(task(w, t3!).review, undefined, "the task of nobody of H1 is not marked");
    const queue = (await openTasks(w)).map((t) => t.id);
    assert.ok(!queue.includes(t1!) && !queue.includes(t2!), `marked tasks leave the queue: ${queue.join(",")}`);
    assert.ok(queue.includes(t3!), "the unrelated one stays");
    assert.ok(task(w, t4).review, "the person's instruction marked");
    assert.ok(queue.includes(t4), "the person's instruction stays in the queue");
    // listed with their change, the same rev twice
    const list = (await w.ok(["task", "list", "--review", "--json"])).json;
    assert.deepEqual(list.items.map((i: { task: string }) => i.task).sort(), [t1, t2, t4].sort());
    assert.equal(list.rev, (await w.ok(["task", "list", "--review", "--json"])).json.rev);
    const text = (await w.ok(["task", "list", "--review"])).out;
    assert.match(text, /hypothesis H0001 decided: B/u);
    // the brief of a task of its people says what changed since it was made (P2)
    const brief = (await w.ok(["brief", t4])).out;
    assert.match(brief, /Changed since the task was made[^\n]*\n- H0001 decided: B/u);
  } finally {
    w.cleanup();
  }
});

test("the agent proposes, the person decides: keep, drop, apply and undo; an agent refused the decision, a bad proposal refused", opts, async () => {
  const w = await world();
  try {
    const [t1] = ids(w, "Sňatek Václava");
    const [t2] = ids(w, "Křest Josefa");
    await w.ok(["hypothesis", "decide", "H1", "--variant", "B", "--decision", "zápis jmenuje jiné rodiče"]);
    // the proposal checked
    assert.equal((await w.run(["task", "review", t1!, "--propose", "reword", "--why", "jinak"], AGENT)).code, 2, "reword needs --text");
    assert.equal((await w.run(["task", "review", t1!, "--propose", "merge", "--why", "totéž", "--into", t1!], AGENT)).code, 2, "merge into itself refused");
    assert.equal((await w.run(["task", "review", t1!, "--propose", "drop", "--why", "x".repeat(301)], AGENT)).code, 2, "why too long");
    await w.ok(["task", "review", t1!, "--propose", "drop", "--why", "Václav už není otcem Josefa"], AGENT);
    await w.ok(["task", "review", t2!, "--propose", "keep", "--why", "Marie zůstává zajímavá"], AGENT);
    assert.equal(task(w, t1!).review?.proposal?.do, "drop");
    // the decision is the person's
    const refused = await w.run(["task", "review", "--apply"], AGENT);
    assert.notEqual(refused.code, 0);
    assert.match(refused.err, /review\.session|never an agent's/u);
    assert.equal(task(w, t1!).state, "open", "nothing written by the refused agent");
    // a rev that changed: refused, nothing written
    const stale = await w.run(["task", "review", "--apply", "--expect", "0000000000000000", "--json"]);
    assert.notEqual(stale.code, 0);
    assert.equal(task(w, t1!).state, "open");
    const rev = (await w.ok(["task", "list", "--review", "--json"])).json.rev as string;
    const applied = (await w.ok(["task", "review", "--apply", "--expect", rev, "--json"])).json;
    assert.deepEqual(applied.done.map((d: { task: string; did: string }) => [d.task, d.did]).sort(), [[t1, "dropped"], [t2, "kept"]].sort());
    assert.equal(task(w, t1!).state, "dropped");
    assert.equal(task(w, t2!).review, undefined, "kept: the mark gone");
    assert.ok((await openTasks(w)).some((t) => t.id === t2), "kept: back in the queue");
    // undone as a whole
    await w.ok(["task", "review", "--undo", applied.undo]);
    assert.equal(task(w, t1!).state, "open");
    assert.equal(task(w, t1!).review?.proposal?.do, "drop", "the proposal back too");
    assert.ok(task(w, t2!).review, "the mark back");
    // keep one by name: the same change never marks it again
    await w.ok(["task", "review", "--keep", t2!]);
    assert.equal(task(w, t2!).review, undefined);
    assert.ok(task(w, t2!).reviewKept?.includes("hypothesis:H0001:B"));
  } finally {
    w.cleanup();
  }
});

test("a new wording over the limit of one note is taken whole, at once with the others, its brief gives it whole, the undo as before", opts, async () => {
  // no space to cut at, a character of two halves just where a part ends; sentences; one over the limit
  const emoji = `x${"🌳".repeat(1999)}`;
  const long = "Projít matriku farnosti Lhota a hledat Václava. ".repeat(42).trim().slice(0, 1990) + " konec 🌳";
  for (const text of [`${"a".repeat(500)}b`, long, emoji]) {
    const w = await world();
    try {
      const [t1] = ids(w, "Sňatek Václava");
      const [t2] = ids(w, "Křest Josefa");
      await w.ok(["hypothesis", "decide", "H1", "--variant", "B", "--decision", "zápis jmenuje jiné rodiče"]);
      await w.ok(["task", "review", t1!, "--propose", "reword", "--why", "jinak", "--text", text], AGENT);
      await w.ok(["task", "review", t2!, "--propose", "keep", "--why", "zůstává"], AGENT);
      const { updated: _u, ...before } = task(w, t1!);
      const applied = (await w.ok(["task", "review", "--apply", "--json"])).json;
      assert.deepEqual(applied.done.map((d: { task: string; did: string }) => [d.task, d.did]).sort(), [[t1, "reworded"], [t2, "kept"]].sort());
      const notes = task(w, t1!).notes.slice(before.notes.length).map((n) => n.text);
      assert.ok(notes.length > 1 && notes.every((n) => n.length <= 500 && !/\p{Surrogate}/u.test(n)));
      const flat = (x: string) => x.replace(/\s+/gu, "");
      assert.equal(flat(notes.map((n) => n.replace(/^\(\d+\/\d+\) /u, "")).join("")), flat(text));
      const show = (await w.ok(["task", "show", t1!])).out;
      const brief = (await w.ok(["brief", t1!])).out;
      for (const n of notes) assert.ok(show.includes(n) && brief.includes(n), n.slice(0, 20));
      await w.ok(["task", "review", "--undo", applied.undo]);
      const { updated: _v, ...after } = task(w, t1!);
      assert.deepEqual(after, before);
    } finally {
      w.cleanup();
    }
  }
});

test("a task done marks the open ones of the same work, not another question in the same book; one added for the same work is refused (its --anyway: other work)", opts, async () => {
  const w = await world();
  try {
    await w.ok(["recordset", "add", "Lhota N 1850–1870", "--kinds", "baptism", "--places", "Lhota", "--years", "1850-1870"]);
    const book = Tree.open(w.cwd, w.env).list<RecordSet>("recordset")[0]!.id;
    await w.ok(["task", "add", "Křest Anny", "--level", "locate", "--where", book, "--why", "narození", "--done-when", "zápis", "--about", "P4"]);
    assert.notEqual((await w.run(["task", "add", "Najít křest Anny", "--level", "locate", "--where", book, "--why", "narození", "--done-when", "zápis", "--about", "P4"])).code, 0, "the same work refused at task add");
    await w.ok(["task", "add", "Najít křest Anny", "--level", "locate", "--where", book, "--why", "narození", "--done-when", "zápis", "--about", "P4", "--anyway"]);
    // another question of her in the same book: no duplicate (spec 194 P2 as strom task add judges the same work)
    await w.ok(["task", "add", "Sňatek Anny", "--level", "locate", "--where", book, "--why", "sňatek", "--done-when", "zápis", "--about", "P4"]);
    const [first, second] = ids(w, "Křest Anny").concat(ids(w, "Najít křest Anny"));
    assert.deepEqual([task(w, first!).review, task(w, second!).review], [undefined, undefined], "added with --anyway: no mark");
    // the first done: the second (still open) said and marked; another question in the same book not
    const done = await w.ok(["task", "done", first!, "--result", "zápis nalezen"]);
    assert.match(done.out, new RegExp(`open tasks of the same work: ${second}`, "u"));
    assert.deepEqual(task(w, second!).review?.changes.map((c) => [c.kind, c.ref, c.outcome]), [["duplicate", first, "done"]]);
    assert.equal(task(w, ids(w, "Sňatek Anny")[0]!).review, undefined, "another question in the same book is no duplicate");
  } finally {
    w.cleanup();
  }
});

test("the run of the agent: queued first with the marked tasks, its brief the tree alone; refused to an agent, a second one refused", opts, async () => {
  const w = await world();
  try {
    await w.ok(["hypothesis", "decide", "H1", "--variant", "B", "--decision", "zápis jmenuje jiné rodiče"]);
    assert.notEqual((await w.run(["task", "review"], AGENT)).code, 0, "an agent starts no run");
    const dry = (await w.ok(["task", "review", "--dry", "--json"])).json;
    assert.equal(dry.estimate.tasks, 2);
    const run = (await w.ok(["task", "review", "--json"])).json;
    assert.equal(run.tasks.length, 2);
    assert.equal((await openTasks(w))[0]?.id, run.task, "first in the queue");
    const again = await w.run(["task", "review", "--json"]);
    assert.notEqual(again.code, 0);
    assert.match(again.out + again.err, /review\.running/u);
    const brief = (await w.ok(["brief", run.task])).out;
    assert.match(brief, /strom task review T… --propose/u);
    assert.match(brief, /hypothesis H0001 decided: B/u);
    assert.match(brief, /No web, no archive and no images/u);
    // stopped while queued: put aside
    await w.ok(["task", "review", "--stop"]);
    assert.equal(task(w, run.task).state, "parked");
  } finally {
    w.cleanup();
  }
});
