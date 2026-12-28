// The agent decides the result of a task handed over, where the person chose so (spec 201 U19), at the terminal: what of
// one's own computer and of somebody else it takes in, what waits for the person and why, that it is undone as any other,
// and when nothing is written. The agent is a stand-in (result-review.helpers.ts). Made-up names only (Lhoták, Lhota).

import { test } from "node:test";
import assert from "node:assert/strict";
import type { Conflict } from "../../src/core/model.ts";
import { accept, choose, head, katky, kinds, made, opts, person, results, SURE, tty, whys } from "./result-auto.helpers.ts";

test("nobody chose it: nothing is looked at and nothing written; chosen for the other kind of sender neither", opts, async (t) => {
  const x = await made(t, false, SURE, false);
  const before = await head(x);
  const plain = await accept(x);
  assert.equal(plain.json.review, undefined);
  await choose(x.w, "own");
  const other = await accept(x);
  assert.equal(other.json.review, undefined);
  assert.equal(other.json.hash, plain.json.hash);
  assert.deepEqual([x.started().length, await head(x), results(x).length], [0, before, 0]);
});

test("somebody else's: the change and the fact its scan holds are taken in; a person, and all nobody looked at, wait", opts, async (t) => {
  const x = await made(t, false);
  const r = await accept(x);
  assert.equal(r.code, 0, r.err);
  assert.equal(r.json.review.state, "written");
  assert.equal(x.event("P0001", "DEAT").date, "1911");
  assert.ok(kinds(person(x, "P0001")).includes("BURI"));
  // the person who may be the one here is asked, whatever the agent said; what has no scan waits unread
  assert.equal(katky(x).length, 1);
  assert.ok(!person(x, "P0001").events.some((e) => e.value === "kolář"));
  assert.equal(whys(r.json).person, 1);
  assert.ok(whys(r.json).unreviewed! >= 1, JSON.stringify(r.json.held));
  assert.deepEqual(Object.keys(whys(r.json)).sort(), ["person", "unreviewed"]);
  // both sides changed it: a conflict of the research, with what the agent said; it decides none
  const conflicts = x.tree().list<Conflict>("conflict").filter((c) => c.weighed);
  assert.deepEqual(conflicts.map((c) => [c.state, c.weighed!.choice]), [["open", "proposed"]]);
  assert.equal(x.event("P0002", "OCCU").value, "podkovář");
  // who decided is kept
  const [one] = results(x);
  assert.deepEqual([...new Set(one!.decided!.map((d) => d.by))], ["agent"]);
  assert.equal(one!.decided!.find((d) => d.choice === "take")!.agent!.reason, "Zápis úmrtí říká 1911.");

  // opened again: what waits is the person's; the agent has no second turn
  x.started();
  const again = await accept(x);
  assert.equal(x.started().length, 0);
  assert.equal(again.json.items.filter((i: any) => i.sort === "possible").length, 1);
  assert.ok(again.json.facts.length + again.json.added.length >= 1);
  const n = again.json.items.find((i: any) => i.sort === "possible").n;
  const done = await x.w.ok(["task", "accept", x.file, "--yes", "--same", String(n), "--plan", again.json.hash, "--json"], tty);
  assert.ok((done.json as any).session);
  assert.equal(katky(x).length, 1);
  assert.ok(person(x, "P0001").events.some((e) => e.value === "kolář"));
  assert.deepEqual(results(x).map((r) => r.decided!.map((d) => [d.choice, d.by ?? "human"]).sort()), [[["same", "human"], ["take", "agent"], ["take", "agent"]]], "each says who decided it");
});

test("one's own computer: a person the agent is sure of is made one, what has no scan comes as ever; undone as any other, and then the person decides", opts, async (t) => {
  const x = await made(t, true);
  const said = await x.w.ok(["task", "accept", x.file], tty);
  assert.match(said.out, /agent/iu);
  assert.equal(katky(x).length, 1);
  assert.ok(katky(x)[0]!.events.some((e) => e.kind === "BIRT" && e.place), "what they came with is added to the one here");
  assert.ok(person(x, "P0001").events.some((e) => e.value === "kolář"));
  assert.equal(x.event("P0001", "DEAT").date, "1911");
  assert.equal(results(x).length, 1);
  // the book, the burial, its scan, two facts
  assert.equal(results(x)[0]!.written!.new, 5, "the person made one with the one here, and what they came with, is nothing new");

  await x.w.ok(["task", "undo", "T0001", "--yes"], tty);
  assert.equal(x.event("P0001", "DEAT").date !== "1911", true);
  assert.ok(results(x)[0]!.undone);
  x.started();
  const back = await accept(x);
  assert.equal(x.started().length, 0, "once undone the agent does not start again");
  assert.equal(back.json.review.state, "done");
  assert.ok(back.json.review.proposals.some((p: any) => p.valid && p.choice === "same"), "what it proposed stays filled in");
  assert.equal(back.json.review.written, undefined);
});

test("what it is not sure of, what the scan has otherwise and what it leaves out: only the first two wait", opts, async (t) => {
  const x = await made(t, true, [
    { has: '"kind":"change"', says: "choice: skip\nreason: Zápis říká 1910." },
    { has: '"kind":"same"', says: "choice: later\nreason: Rok je jen přibližný." },
    { has: '"kind":"new"', says: "choice: take\nsource: 1\nscan: 11. 3. 1911\nmatch: no\nreason: Jiný den." },
  ]);
  const r = await accept(x);
  assert.deepEqual(whys(r.json), { later: 1, mismatch: 1 });
  assert.notEqual(x.event("P0001", "DEAT").date, "1911");
  assert.ok(!kinds(person(x, "P0001")).includes("BURI"));
  assert.equal(katky(x).length, 1, "a new person who waits is not written beside the one here");
  assert.equal(r.json.review.written.skipped, 1);
  const again = await accept(x);
  assert.equal(again.json.items.filter((i: any) => i.sort === "possible").length, 1);
});

test("a file that says it is of one's own computer: whose it is, this research says", opts, async (t) => {
  const x = await made(t, false, SURE, false);
  await choose(x.w, "own");
  // the hand-over here went to somebody else: the choice of one's own computer is not for it, whatever the file tells
  const r = await accept(x);
  assert.equal(r.json.audience, "other");
  assert.deepEqual([x.started().length, results(x).length], [0, 0]);
});

test("an agent takes nothing in, and turns nothing on", opts, async (t) => {
  const x = await made(t, true);
  for (const env of [{ CLAUDECODE: "1" }, { STROM_JUDGE: "1" }] as Record<string, string>[]) {
    const r = await x.w.run(["task", "accept", x.file], { env });
    assert.equal(r.code, env.STROM_JUDGE ? 2 : 4, r.err);
    assert.equal((await x.w.run(["config", "set", "handover.decide.other", "agent"], { env })).code, 4);
  }
  assert.deepEqual([x.started().length, results(x).length], [0, 0]);
});
