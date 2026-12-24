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
