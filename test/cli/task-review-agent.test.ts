// The agent decides the tasks to look at again itself where the person lets it (spec 194 story 6, hypotheses.decide agent
// — the default): in the session of its run each word is done at once, marked as the agent's, with its reason and its
// undo; the person's own tasks, what it is not sure of, what the person undid and what waited before stay the person's;
// outside the run it decides nothing; strom run takes one or two marked tasks once the queue has nothing else, each once.

import { test } from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { World, hasGit } from "../helpers.ts";
import { Tree } from "../../src/core/tree.ts";
import type { Task } from "../../src/core/model.ts";
import { waitingFor } from "../../src/core/waiting.ts";
import { autoReviewRun, forPerson, reviewStatus } from "../../src/core/taskreview.ts";

const opts = { skip: !hasGit };
const runOpts = { skip: !hasGit, timeout: 240_000 };
const PEOPLE = ["Sňatek Václava", "Křest Josefa", "Úmrtí Marie", "Vojna Václava", "Pozemky Václava"];

/** H1 asks whose son Josef Lhoták (P1) is: of Václav and Marie (P2, P3, F1) or another's; `n` tasks about Josef and Václav, H1 decided. */
async function world(n: number, o: { instruction?: boolean; decide?: "person" } = {}): Promise<{ w: World; ids: string[]; own: string }> {
  const w = new World();
  const { own } = await w.ready(`world ${JSON.stringify([n, o])}`, async () => {
    await w.withTree();
    await w.ok(["research", "new", "Předci Josefa", "--new-person", "Josef /Lhoták/", "--sex", "M"]);
    await w.ok(["person", "add", "Václav /Lhoták/", "--sex", "M"]);
    await w.ok(["person", "add", "Marie /Lhotová/", "--sex", "F"]);
    await w.ok(["family", "add", "--partner", "P2", "--partner", "P3"]);
    await w.ok(["hypothesis", "add", "Čí syn je Josef?", "--about", "P1", "--variant", "A: syn Václava a Marie", "--variant", "B: z jiné rodiny"]);
    await w.ok(["hypothesis", "link", "H1", "A", "--child", "P1", "--of", "F1"]);
    for (const t of ((await w.ok(["task", "list", "--json"])).json.tasks as { id: string }[]) ?? []) await w.ok(["task", "drop", t.id, "--reason", "test"]);
    for (const what of PEOPLE.slice(0, n)) await w.ok(["task", "add", what, "--level", "locate", "--where", `farnost ${what}`, "--why", "rodiče Josefa", "--done-when", "zápis", "--about", "P1", "--about", "P2"]);
    let own = "";
    if (o.instruction) {
      await w.ok(["task", "add", "Projít matriku Lhoty kvůli Josefovi", "--instruction"]);
      own = all(w).find((t) => t.origin === "instruction")!.id;
      await w.ok(["task", "edit", own, "--about", "P1"]);
    }
    if (o.decide) await w.ok(["config", "set", "hypotheses.decide", o.decide, "--for-tree"]);
    await w.ok(["hypothesis", "decide", "H1", "--variant", "B", "--decision", "zápis jmenuje jiné rodiče"]);
    return { own };
  });
  return { w, ids: PEOPLE.slice(0, n).map((p) => all(w).find((t) => t.what === p)!.id), own };
}

const tree = (w: World) => Tree.open(w.cwd, w.env);
const all = (w: World) => tree(w).list<Task>("task");
const task = (w: World, id: string) => tree(w).get<Task>(id)!;
const queue = async (w: World) => ((await w.ok(["task", "list", "--json"])).json.tasks as { id: string }[]).map((t) => t.id);
const review = async (w: World) => (await w.ok(["task", "list", "--review", "--json"])).json;

/** The run queued by the person and the agent's own session on it: the agent's environment. */
async function session(w: World): Promise<{ env: Record<string, string> }> {
  const run = (await w.ok(["task", "review", "--json"])).json;
  const s = (await w.ok(["session", "start", run.task, "--json"], { env: { AI_AGENT: "1" } })).json;
  return { env: { AI_AGENT: "1", STROM_SESSION: s.session.id ?? s.session } };
}

test("the agent decides in its run: kept, reworded, dropped, merged at once, each its own with reason, time and undo; none of it waits", opts, async () => {
  const { w, ids } = await world(5);
  try {
    const [keep, reword, drop, merge, into] = ids as [string, string, string, string, string];
    const agent = await session(w);
    const said = (await w.ok(["task", "review", keep, "--propose", "keep", "--why", "Václav zůstává v rodině", "--json"], agent)).json;
    assert.equal(said.decided.did, "kept", JSON.stringify(said));
    await w.ok(["task", "review", reword, "--propose", "reword", "--why", "jde o jinou rodinu", "--text", "Křest Josefa v jiné rodině"], agent);
    const out = await w.ok(["task", "review", drop, "--propose", "drop", "--why", "Marie není matka Josefa"], agent);
    assert.match(out.out, /dropped — decided by you/u);
    await w.ok(["task", "review", merge, "--propose", "merge", "--into", into, "--why", "táž kniha"], agent);
    for (const id of [keep, reword, drop, merge]) {
      const t = task(w, id);
      assert.equal(t.review, undefined, `${id}: no proposal waits`);
      assert.deepEqual([t.reviewDone?.by, t.droppedBy], ["agent", undefined], `${id}: the agent's, never the person's`);
      assert.ok(t.reviewDone?.why && t.reviewDone.at && t.reviewDone.run);
    }
    assert.equal(task(w, reword).what, "Křest Josefa v jiné rodině");
    assert.deepEqual([task(w, drop).state, task(w, merge).state], ["dropped", "dropped"]);
    assert.match(task(w, drop).result ?? "", /Marie není matka Josefa/u);
    const q = await queue(w);
    assert.ok(q.includes(keep) && q.includes(reword), q.join(","));
    // listed as decided, not as waiting
    const r = await review(w);
    assert.deepEqual(r.items.map((i: { task: string }) => i.task), [into]);
    assert.deepEqual(Object.fromEntries(r.decided.items.map((i: { task: string; did: string }) => [i.task, i.did])), { [keep]: "kept", [reword]: "reworded", [drop]: "dropped", [merge]: "merged" });
    const by = (id: string) => r.decided.items.find((i: { task: string }) => i.task === id);
    assert.equal(by(reword).was, "Křest Josefa");
    assert.equal(by(merge).into, into);
    assert.ok(r.decided.items.every((i: { undo?: string; why: string }) => i.undo && i.why));
    assert.match((await w.ok(["task", "list", "--review"])).out, /decided by the agent \(4\)|Rozhodl agent \(4\)/u);
    // the merge is no longer offered back once the task it went into changed
    await w.ok(["task", "edit", into, "--where", "farnost Lhota, svazek 2"]);
    const after = (await review(w)).decided;
    assert.deepEqual([after.undoable, after.items.find((i: { task: string }) => i.task === merge).undo], [3, undefined]);
    assert.notEqual(after.rev, r.decided.rev);
    // the history of the research says whose it was
    assert.equal(tree(w).readOps().filter((x) => x.op === "task.review" && /the agent's \(undo/u.test(x.summary ?? "")).length, 4);
  } finally {
    w.cleanup();
  }
});

test("the person undoes a decision of the agent's: the task waits with its proposal, the agent never decides it again; an undo after a change refused", opts, async () => {
  const { w, ids } = await world(3);
  try {
    const [a, b] = ids as [string, string];
    const agent = await session(w);
    await w.ok(["task", "review", a, "--propose", "drop", "--why", "beze smyslu"], agent);
    await w.ok(["task", "review", b, "--propose", "keep", "--why", "má smysl"], agent);
    const undo = task(w, a).reviewDone!.undo;
    // the agent undoes nothing
    assert.notEqual((await w.run(["task", "review", "--undo", undo], agent)).code, 0);
    assert.equal(task(w, a).state, "dropped");
    await w.ok(["task", "review", "--undo", undo]);
    const back = task(w, a);
    assert.deepEqual([back.state, back.review?.proposal?.do, back.review?.person, back.reviewDone], ["open", "drop", true, undefined]);
    // the agent again: the proposal waits for the person
    const again = await w.run(["task", "review", a, "--propose", "keep", "--why", "jinak"], agent);
    assert.notEqual(again.code, 0);
    assert.match(again.out + again.err, /review\.waits|waits for the person/u);
    assert.equal(task(w, a).review?.proposal?.do, "drop");
    assert.ok(forPerson(tree(w)).some((t) => t.id === a), "it waits for the person");
    // changed since: refused, and no longer offered
    const late = task(w, b).reviewDone!.undo;
    await w.ok(["task", "edit", b, "--where", "farnost Lhota, svazek 2"]);
    assert.match((await w.run(["task", "review", "--undo", late, "--json"])).out, /review\.undo-late/u);
    assert.equal((await review(w)).decided.items.find((i: { task: string }) => i.task === b).undo, undefined);
  } finally {
    w.cleanup();
  }
});

test("still the person's: their own task, one the agent is not sure of, one merged into their own; the agent neither takes nor drops a proposal", opts, async () => {
  const { w, ids, own } = await world(3, { instruction: true });
  try {
    const [a, b, c] = ids as [string, string, string];
    const agent = await session(w);
    const mine = (await w.ok(["task", "review", own, "--propose", "drop", "--why", "beze smyslu", "--json"], agent)).json;
    assert.deepEqual([mine.left, mine.decided], ["own", undefined]);
    await w.ok(["task", "review", a, "--propose", "drop", "--unsure", "--why", "nejisté: Václav může být strýc"], agent);
    await w.ok(["task", "review", b, "--propose", "merge", "--into", own, "--why", "táž kniha"], agent);
    for (const id of [own, a, b]) {
      assert.notEqual(task(w, id).state, "dropped", id);
      assert.ok(task(w, id).review?.proposal, `${id}: a proposal`);
    }
    assert.equal(task(w, a).review?.proposal?.unsure, true);
    assert.match((await w.ok(["task", "list", "--review"])).out, /agent si není jistý|agent is not sure/u);
    for (const args of [["--apply"], ["--keep", c], ["--drop", c]]) assert.notEqual((await w.run(["task", "review", ...args], agent)).code, 0, args.join(" "));
    assert.ok(task(w, c).review);
    // no run begins again for what is left to the person
    await w.ok(["task", "review", c, "--propose", "keep", "--why", "má smysl"], agent);
    await w.ok(["session", "close", "--done", "přehodnoceno", "--next", "nic"], agent);
    assert.equal(autoReviewRun(tree(w), { idle: true }), undefined);
    const s = reviewStatus(tree(w));
    assert.deepEqual([s.decides, s.count, s.person, s.decided.count], ["agent", 3, 3, 1]);
    // the person takes the uncertain one: theirs
    await w.ok(["task", "review", "--apply", a]);
    assert.deepEqual([task(w, a).droppedBy, task(w, a).reviewDone?.by], ["person", undefined]);
  } finally {
    w.cleanup();
  }
});

test("outside its run the agent only proposes; a task of no run of its is refused; proposals waiting at the switch stay the person's; the person decides: proposals", opts, async () => {
  const { w, ids } = await world(3, { decide: "person" });
  try {
    const [a, b, c] = ids as [string, string, string];
    const one = await session(w);
    await w.ok(["task", "review", a, "--propose", "drop", "--why", "beze smyslu"], one);
    assert.ok(task(w, a).review?.proposal, "the person decides: a proposal");
    assert.equal(task(w, a).state, "open");
    assert.equal(reviewStatus(tree(w)).person, 3);
    // their manual tasks have them (K6.2)
    const waits = JSON.stringify(waitingFor(tree(w)).map((x) => x.item));
    assert.match(waits, /W-review/u);
    // the switch, by the person: what waits stays theirs
    await w.ok(["config", "set", "hypotheses.decide", "agent", "--for-tree"], { tty: true, answers: ["a"] });
    assert.notEqual((await w.run(["task", "review", a, "--propose", "drop", "--why", "beze smyslu"], one)).code, 0);
    assert.equal(task(w, a).state, "open");
    await w.ok(["task", "review", b, "--propose", "keep", "--why", "má smysl"], one);
    assert.equal(task(w, b).reviewDone?.by, "agent");
    // no session: only a proposal
    await w.ok(["task", "review", c, "--propose", "drop", "--why", "beze smyslu"], { env: { AI_AGENT: "1" , STROM_SESSION: "" , STROM_WORKER: "jiny" } });
    assert.deepEqual([task(w, c).state, task(w, c).review?.proposal?.do], ["open", "drop"]);
  } finally {
    w.cleanup();
  }
});

test("a decision overturned puts back what the agent dropped, but only proposes what the person dropped", opts, async () => {
  const { w, ids } = await world(3);
  try {
    const [a, b, c] = ids as [string, string, string];
    const agent = await session(w);
    await w.ok(["task", "review", a, "--propose", "drop", "--why", "beze smyslu"], agent);
    await w.ok(["task", "review", "--drop", b]);
    await w.ok(["task", "review", c, "--propose", "keep", "--why", "má smysl"], agent);
    await w.ok(["session", "close", "--done", "přehodnoceno", "--next", "nic"], agent);
    await w.ok(["hypothesis", "decide", "H1", "--variant", "A", "--decision", "nový zápis", "--reason", "nový zápis"]);
    const back = task(w, a);
    assert.deepEqual([back.state, back.reviewDone?.did, back.reviewDone?.by, back.result], ["open", "restored", "agent", undefined]);
    assert.deepEqual([task(w, b).state, task(w, b).droppedBy, task(w, b).review?.proposal?.do], ["dropped", "person", "restore"]);
    // that undone too
    await w.ok(["task", "review", "--undo", back.reviewDone!.undo]);
    assert.equal(task(w, a).state, "dropped");
  } finally {
    w.cleanup();
  }
});

const script = (w: World, mode: string) => Object.assign(w.env, { STROM_RUNNER_SCRIPT: path.join(import.meta.dirname, "..", "fixtures", "agent.ts"), AGENT_MODE: mode });
const runs = (w: World) => all(w).filter((t) => t.origin.startsWith("reconsider:"));

test("strom run with nothing else in the queue: two marked tasks decided by a run of their own; nothing begun again after", runOpts, async () => {
  const { w, ids } = await world(2);
  try {
    script(w, "review");
    const r = await w.ok(["run", "--agent", "script", "--max", "1", "--json"]);
    assert.equal(r.json.sessions.length, 1, r.out + r.err);
    for (const id of ids) assert.deepEqual([task(w, id).state, task(w, id).reviewDone?.by], ["dropped", "agent"], r.out + r.err);
    assert.equal(runs(w).length, 1);
    assert.equal(autoReviewRun(tree(w), { idle: true }), undefined);
  } finally {
    w.cleanup();
  }
});

test("strom run never loops: what the agent was not sure of waits for the person, what it said nothing of is tried twice at most", runOpts, async () => {
  for (const [mode, times] of [["review-unsure", 1], ["review-silent", 2]] as const) {
    const { w, ids } = await world(1);
    try {
      script(w, mode);
      const r = await w.run(["run", "--agent", "script", "--max", "6", "--json"]);
      assert.equal(runs(w).length, times, `${mode}: ${r.out}${r.err}`);
      const t = task(w, ids[0]!);
      assert.deepEqual([t.state, t.reviewDone], ["open", undefined], mode);
      assert.deepEqual(forPerson(tree(w)).map((x) => x.id), ids, `${mode}: it waits for the person`);
    } finally {
      w.cleanup();
    }
  }
});

test("the person decides: one or two marked tasks begin no run by themselves, as before", opts, async () => {
  const { w } = await world(2, { decide: "person" });
  try {
    assert.equal(autoReviewRun(tree(w), { idle: true }), undefined);
    assert.equal(forPerson(tree(w)).length, 2);
  } finally {
    w.cleanup();
  }
});

/** What a task says to a person: its state, wording, notes and mark (its times and undos aside). */
const seen = (t: Task) => ({ state: t.state, what: t.what, notes: t.notes.map((n) => n.text), marked: !!t.review, result: t.result });
const decided = async (w: World) => (await review(w)).decided as { undoable: number; items: { task: string; did: string; why: string; undo?: string; was?: string; into?: string }[] };
const listed = async (w: World) => Object.fromEntries((await decided(w)).items.map((i) => [i.task, [i.did, !!i.undo, i.why]]));

for (const first of ["reword", "keep"] as const)
  for (const order of ["the merge undone first", "the merge undone last"] as const)
    test(`a task ${first === "keep" ? "kept" : "reworded"} by the agent, another merged into it: both listed with their reasons, each undone on its own — ${order}`, opts, async () => {
      const { w, ids } = await world(3);
      try {
        const [a, b] = ids as [string, string];
        const was = { a: seen(task(w, a)), b: seen(task(w, b)) };
        const agent = await session(w);
        // a wording of more lines: its rest is a note, the merge's another — neither undo takes the other's
        const say = first === "keep" ? ["keep"] : ["reword", "--text", "Křest Josefa v jiné rodině\nKniha svazek 2, od roku 1801"];
        await w.ok(["task", "review", a, "--propose", say[0]!, "--why", "jiná rodina", ...say.slice(1)], agent);
        const alone = seen(task(w, a));
        await w.ok(["task", "review", b, "--propose", "merge", "--into", a, "--why", "táž kniha"], agent);
        const did = first === "keep" ? "kept" : "reworded";
        assert.deepEqual(await listed(w), { [a]: [did, true, "jiná rodina"], [b]: ["merged", true, "táž kniha"] });
        const items = (await decided(w)).items;
        assert.equal(items.find((i) => i.task === a)!.was, first === "reword" ? was.a.what : undefined);
        const undo = (id: string) => w.ok(["task", "review", "--undo", items.find((i) => i.task === id)!.undo!]);
        if (order === "the merge undone first") {
          await undo(b);
          assert.deepEqual([seen(task(w, a)), seen(task(w, b))], [alone, was.b], "only the merge is back");
          assert.deepEqual(await listed(w), { [a]: [did, true, "jiná rodina"] });
          await undo(a);
        } else {
          await undo(a);
          const back = seen(task(w, a));
          assert.deepEqual([back.what, back.marked, back.notes.length], [was.a.what, true, was.a.notes.length + 1], "the wording is back, the merge's note stays");
          assert.equal(task(w, b).state, "dropped");
          assert.deepEqual(await listed(w), { [b]: ["merged", true, "táž kniha"] });
          await undo(b);
        }
        assert.deepEqual([seen(task(w, a)), seen(task(w, b))], [was.a, was.b]);
        assert.deepEqual([task(w, a).review?.person, task(w, b).review?.person], [true, true], "both wait for the person");
        assert.deepEqual([task(w, a).reviewDone, task(w, a).reviewNoted], [undefined, undefined]);
        assert.deepEqual(await listed(w), {});
      } finally {
        w.cleanup();
      }
    });

test("two tasks merged into one, then that one reworded: three decisions, undone in any order; the task changed since — none is offered", opts, async () => {
  const { w, ids } = await world(4);
  try {
    const [a, b, c] = ids as [string, string, string];
    const was = Object.fromEntries([a, b, c].map((id) => [id, seen(task(w, id))]));
    const agent = await session(w);
    await w.ok(["task", "review", b, "--propose", "merge", "--into", a, "--why", "táž kniha"], agent);
    await w.ok(["task", "review", c, "--propose", "merge", "--into", a, "--why", "táž osoba"], agent);
    await w.ok(["task", "review", a, "--propose", "reword", "--text", "Sňatek a křest", "--why", "obojí"], agent);
    assert.deepEqual(await listed(w), { [a]: ["reworded", true, "obojí"], [b]: ["merged", true, "táž kniha"], [c]: ["merged", true, "táž osoba"] });
    const undo = Object.fromEntries((await decided(w)).items.map((i) => [i.task, i.undo!]));
    await w.ok(["task", "review", "--undo", undo[b]!]);
    assert.equal(task(w, a).notes.length, was[a]!.notes.length + 1, "the other merge's note stays");
    assert.equal(task(w, a).what, "Sňatek a křest");
    await w.ok(["task", "review", "--undo", undo[a]!]);
    assert.equal(task(w, a).notes.length, was[a]!.notes.length + 1, "the undone merge's note does not come back");
    // the task changed by the person: the last merge can no longer be undone, and says so
    const kept = task(w, a);
    await w.ok(["task", "edit", a, "--where", "farnost Lhota, svazek 2"]);
    assert.deepEqual(await listed(w), { [c]: ["merged", false, "táž osoba"] });
    assert.match((await w.run(["task", "review", "--undo", undo[c]!, "--json"])).out, /review\.undo-late/u);
    assert.deepEqual([task(w, c).state, task(w, a).notes.length], ["dropped", kept.notes.length]);
    assert.deepEqual(seen(task(w, b)), was[b]);
  } finally {
    w.cleanup();
  }
});

test("merged by the agent into a task the person decided on: the person's undo stays theirs, and the other way round", opts, async () => {
  const { w, ids } = await world(4);
  try {
    const [a, b, c] = ids as [string, string, string];
    const was = Object.fromEntries([a, b, c].map((id) => [id, seen(task(w, id))]));
    const agent = await session(w);
    const mine = (await w.ok(["task", "review", "--keep", a, "--json"])).json.undo as string;
    await w.ok(["task", "review", b, "--propose", "merge", "--into", a, "--why", "táž kniha"], agent);
    assert.deepEqual(await listed(w), { [b]: ["merged", true, "táž kniha"] });
    await w.ok(["task", "review", "--undo", mine]);
    assert.ok(task(w, a).review, "marked again, as before the person's word");
    // the person decides on it again, after the merge
    const drop = (await w.ok(["task", "review", "--drop", a, "--json"])).json.undo as string;
    const undo = (await decided(w)).items.find((i) => i.task === b)!.undo!;
    await w.ok(["task", "review", "--undo", undo]);
    assert.deepEqual([task(w, a).state, task(w, a).droppedBy, task(w, b).state], ["dropped", "person", "open"]);
    await w.ok(["task", "review", "--undo", drop]);
    for (const id of [a, b, c]) assert.deepEqual(seen(task(w, id)), was[id], id);
  } finally {
    w.cleanup();
  }
});

test("the person takes a merge and a rewording of its target at once: one undo takes both back, whatever their order", opts, async () => {
  for (const flip of [false, true]) {
    const { w, ids } = await world(3, { decide: "person" });
    try {
      const [a, b] = ids as [string, string];
      const was = [seen(task(w, a)), seen(task(w, b))];
      const agent = await session(w);
      await w.ok(["task", "review", a, "--propose", "reword", "--text", "Sňatek a křest\nsvazek 2", "--why", "obojí"], agent);
      await w.ok(["task", "review", b, "--propose", "merge", "--into", a, "--why", "táž kniha"], agent);
      const undo = (await w.ok(["task", "review", "--apply", ...(flip ? [b, a] : [a, b]), "--json"])).json.undo as string;
      assert.deepEqual([task(w, a).what, task(w, b).state], ["Sňatek a křest", "dropped"]);
      await w.ok(["task", "review", "--undo", undo]);
      assert.deepEqual([seen(task(w, a)), seen(task(w, b))], was, `flip ${flip}`);
    } finally {
      w.cleanup();
    }
  }
});

test("a merge written by strom 1.46 (the note as the target's own decision) stays undone on its own after a later decision", opts, async () => {
  const { w, ids } = await world(3);
  try {
    const [a, b] = ids as [string, string];
    const was = [seen(task(w, a)), seen(task(w, b))];
    const agent = await session(w);
    await w.ok(["task", "review", b, "--propose", "merge", "--into", a, "--why", "táž kniha"], agent);
    // as 1.46 wrote it: the whole task before, in place of a decision of its own
    const now = tree(w);
    const { reviewNoted, ...rest } = now.get<Task>(a)!;
    const [x] = reviewNoted!;
    const before = structuredClone({ ...rest, notes: rest.notes.filter((n) => n.at !== x!.at) }) as unknown as Record<string, unknown>;
    now.withTreeLock(() => now.putMany([{ ...rest, reviewDone: { undo: x!.undo, at: x!.at, did: "noted", before, by: "agent", why: "táž kniha" } }], [], { op: "task.review", targets: [a], summary: "as strom 1.46" }));
    assert.deepEqual(await listed(w), { [b]: ["merged", true, "táž kniha"] });
    await w.ok(["task", "review", a, "--propose", "keep", "--why", "má smysl"], agent);
    assert.deepEqual(await listed(w), { [a]: ["kept", true, "má smysl"], [b]: ["merged", true, "táž kniha"] });
    for (const i of (await decided(w)).items) await w.ok(["task", "review", "--undo", i.undo!]);
    assert.deepEqual([seen(task(w, a)), seen(task(w, b))], was);
  } finally {
    w.cleanup();
  }
});

test("a marked task is given up in the review's session only through strom task review; the person and an ordinary session as before", opts, async () => {
  const { w, ids } = await world(4);
  try {
    const [a, b, c] = ids as [string, string, string];
    const drop = (id: string) => ["task", "drop", id, "--reason", "beze smyslu"];
    const agent = await session(w);
    const r = await w.run([...drop(a), "--json"], agent);
    assert.notEqual(r.code, 0);
    assert.match(r.out + r.err, /review\.drop/u);
    assert.match(r.out + r.err, new RegExp(`strom task review ${a} --propose drop`, "u"));
    assert.deepEqual([task(w, a).state, !!task(w, a).review], ["open", true]);
    // nor many at once
    for (const args of [["drop", a, "--reason", "beze smyslu"], ["restore", "--tasks-from", "-"]]) {
      const many = await w.run(["task", "bulk", ...args, "--json"], { ...agent, stdin: `{"task": "${a}", "state": "dropped"}\n` });
      assert.match(many.out + many.err, /review\.drop/u, args[0]);
    }
    assert.equal(task(w, a).state, "open");
    // one that only waits for the person neither
    await w.ok(["task", "review", b, "--propose", "drop", "--unsure", "--why", "nejisté"], agent);
    assert.notEqual((await w.run(drop(b), agent)).code, 0);
    // the person, while that session is open
    await w.ok(drop(c));
    assert.deepEqual([task(w, c).state, task(w, c).droppedBy], ["dropped", "person"]);
    await w.ok(["session", "close", "--done", "přehodnoceno", "--next", "nic"], agent);
    // an agent in a session of another task
    const other = (await w.ok(["task", "add", "Projít matriku", "--level", "locate", "--where", "farnost Jinde", "--why", "jiná věc", "--done-when", "zápis", "--about", "P1"])).json;
    const t = other?.task?.id ?? all(w).find((x) => x.what === "Projít matriku")!.id;
    const s = (await w.ok(["session", "start", t, "--json"], { env: { AI_AGENT: "1" } })).json;
    await w.ok(drop(a), { env: { AI_AGENT: "1", STROM_SESSION: s.session.id ?? s.session } });
    assert.equal(task(w, a).state, "dropped");
  } finally {
    w.cleanup();
  }
});
