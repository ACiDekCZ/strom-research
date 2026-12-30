// The whole way of a result an agent looked at, through the bridge as the Strom app asks (spec 201 U18b): opened, looked
// at, one of its answers changed, taken in by one sealed request; what it says after of who decided, its history, its
// undo. What waits says how the look stands, on every task it is of, and what was proposed of a conflict. The agent is a
// stand-in (result-review.helpers.ts). Made-up names only (Lhoták, Lhota).

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { agentGone, hasGit, until } from "../helpers.ts";
import { status } from "../../src/core/live.ts";
import type { Conflict } from "../../src/core/model.ts";
import { newAsk, type App, type Said } from "./handover-app.helpers.ts";
import { keyOf, ok, seen } from "./handover-review.helpers.ts";
import type { Rule } from "./result-review.helpers.ts";

const opts = { skip: !hasGit, timeout: 240_000 };
const RULES: Rule[] = [
  { has: '"kind":"change"', says: "choice: take\nreason: Zápis úmrtí říká 1911." },
  { has: '"kind":"same"', says: "choice: same\nreason: Shodné jméno a rok." },
  { has: '"kind":"conflict"', says: "choice: proposed\nreason: V křestním zápisu je mlynář." },
  { has: '"kind":"new"', says: "choice: skip\nsource: 1\nscan: 11. 3. 1911\nmatch: no\nreason: Na skenu je jiný den." },
];
const waits = async (a: App): Promise<Said[]> => (await ok(a.get("status"))).waiting;
const handed = async (a: App): Promise<Said[]> => (await waits(a)).filter((w) => w.handed);

test("opened, looked at, one answer changed, taken in, who decided said, undone; what waits says how it stands", opts, async (t) => {
  const { x, a, sha, plan, at, start, now, ended } = await seen(t);
  assert.ok((await handed(a)).every((w) => w.handed.review === undefined), "nobody looked at it");
  const rev = async () => (await ok(a.get("status?parts=1"))).parts.waiting;
  const quiet = await rev();
  x.judge("hangs", RULES);
  const { total } = await ok(start(), 202);
  await until("the first proposal", async () => (await now()).done === 1, { ms: 60_000 });
  const at1 = (await handed(a))[0]!.handed.review;
  assert.deepEqual(at1, { file: sha, result: plan.result.id, state: "running", auto: false, done: 1, total });
  assert.notEqual(await rev(), quiet, "an app that reads the parts by their revs asks again");
  assert.deepEqual((await ok(a.get("status/waiting"))).waiting.find((w: Said) => w.handed).handed.review, at1);
  await ok(a.post(`${at}/review/stop`, {}));
  assert.equal((await handed(a))[0]!.handed.review.state, "stopped");
  x.judge("reads", RULES);
  await ok(start(), 202);
  const r = await ended();
  assert.deepEqual([r.state, r.proposals.length, r.proposals.map((p: Said) => p.valid)], ["done", 4, [true, true, true, true]]);

  // the change as proposed, two people after all, the detail left out as proposed
  const [change, same, fresh] = [keyOf(plan, "changes", "1911"), plan.same[0].key, r.proposals.find((p: Said) => p.match === false).key];
  const request = { ask: newAsk(), file: sha, base: plan.base, take: [change], same: { [same]: "other" }, skip: [fresh], review: true };
  // plainly nothing is written; what cannot be left out is refused
  assert.deepEqual(await a.post("handover/accept", request).then((g) => [g.status, g.json.code]), [403, "handover.person"]);
  const refused = async (more: Said) => a.sealed("accept", { ...request, ask: newAsk(), ...more }).then((g) => [g.status, g.json.code, g.json.params?.field]);
  assert.deepEqual(await refused({ skip: [change] }), [400, "handover.body", "skip"]);
  assert.deepEqual(await refused({ skip: ["S0001"] }), [400, "handover.body", "skip"]);
  assert.deepEqual(await refused({ skip: "all" }), [400, "handover.body", "skip"]);
  assert.deepEqual(await refused({ review: "yes" }), [400, "handover.body", "review"]);
  // the plan says of each new one whether it can
  assert.equal(plan.new.find((i: Said) => i.key === fresh).skippable, true);
  assert.ok(plan.new.every((i: Said) => typeof i.skippable === "boolean" && (i.kind === "fact" || !i.skippable)));
  for (const n of plan.new.filter((i: Said) => !i.skippable)) assert.deepEqual(await refused({ skip: [n.key] }), [400, "handover.body", "skip"], JSON.stringify(n));

  const said = await ok(a.sealed("accept", request));
  assert.deepEqual(said.review, { agent: 2, human: 1 });
  const what = await ok(a.get(`handover/results/${said.result}`));
  assert.deepEqual([what.state, what.review], ["accepted", { agent: 2, human: 1 }]);
  assert.deepEqual(what.decisions.map((d: Said) => [d.choice, d.agentChoice, d.by, d.reason]).sort(), [["other", "same", "human", "Shodné jméno a rok."], ["skip", "skip", "human", "Na skenu je jiný den."], ["take", "take", "human", "Zápis úmrtí říká 1911."]]);
  const logged = async () => (await ok(a.get("log"))).entries.find((e: Said) => e.accept)?.accept;
  assert.deepEqual((await logged()).review, { agent: 2, human: 1 });
  assert.ok((await handed(a)).every((w) => w.handed.review === undefined), "taken in: no result is open");
  assert.equal((await now()).state, "done");

  // undone: what did not change is proposed as before
  await ok(a.sealed("undo", { ask: newAsk(), result: said.result }));
  assert.equal((await ok(a.get(`handover/results/${said.result}`))).state, "undone");
  const back = await now();
  assert.deepEqual([back.state, back.proposals.length, back.proposals.every((p: Said) => p.valid)], ["done", 4, true]);
  assert.equal((await handed(a))[0]!.handed.review.state, "done");

  // the research changed: that proposal fell, the rest holds; the app has another plan
  await a.w.ok(["event", "edit", x.event("P0001", "DEAT").id, "--date", "ABT 1910", "--reason", "náhrobek"], { tty: true });
  const after = await now();
  assert.deepEqual(after.proposals.filter((p: Said) => !p.valid).map((p: Said) => p.why), ["research"]);
  const moved = await start();
  assert.deepEqual([moved.status, moved.json.code], [409, "result.moved"]);
});

test("without a look everything is as it was; a newer file of the result keeps what is the same in it", opts, async (t) => {
  const { x, a, sha, plan, start, ended, aside } = await seen(t);
  x.judge("reads", RULES);
  await ok(start(), 202);
  await ended();
  await x.again(["event", "edit", await x.theirs("P0001", "DEAT"), "--date", "1912", "--reason", "kniha pohřbů"]);
  const next = await aside();
  assert.notEqual(next, sha);
  const r = await ok(a.get(`handover/files/${next}/review`));
  assert.deepEqual([r.state, r.proposals.length, r.proposals.filter((p: Said) => !p.valid).map((p: Said) => p.why)], ["idle", 4, ["file"]]);
  const p2 = await ok(a.get(`handover/files/${next}/plan`));
  assert.notEqual(p2.base, plan.base);
  const said = await ok(a.sealed("accept", { ask: newAsk(), file: next, base: p2.base, take: [] }));
  assert.deepEqual(Object.keys(said).filter((k) => k === "review"), []);
  const what = await ok(a.get(`handover/results/${said.result}`));
  assert.ok(!("review" in what) && what.decisions.every((d: Said) => !("agentChoice" in d)));
  const { accept } = (await ok(a.get("log"))).entries.find((e: Said) => e.accept);
  assert.ok(accept && !("review" in accept));
  assert.ok((await waits(a)).filter((w) => w.kind === "conflict").every((w) => !("proposal" in w)));
});

test("of several tasks in one file: one look, said on each of them, one yes", opts, async (t) => {
  const { x, a, sha, plan, start, ended } = await seen(t, { ids: ["T0001", "T0004"] });
  x.judge("reads", RULES);
  await ok(start(), 202);
  const r = await ended();
  assert.equal(x.started().length, 1);
  const said = (await handed(a)).map((w) => [w.id, w.handed.review]);
  const is = { file: sha, result: plan.result.id, state: "done", auto: false, done: r.total, total: r.total };
  assert.deepEqual(said, [["T0001", is], ["T0004", is]]);
  const got = await ok(a.sealed("accept", { ask: newAsk(), file: sha, base: plan.base, take: [keyOf(plan, "changes", "1911")], same: { [plan.same[0].key]: "same" }, review: true }));
  assert.deepEqual(got.review, { agent: 2, human: 1 });
  assert.deepEqual((await ok(a.get(`handover/results/${got.result}`))).review, got.review);

  // the conflict it left open waits for the person with what was proposed of it, which decides nothing — in a research
  // whose agent is gone too; an archive says nothing of an agent
  const conflicts = () => (status(a.root, a.w.env, "3.42.0").waiting as Said[]).filter((w) => w.kind === "conflict");
  const c = conflicts().find((w) => w.proposal)!;
  assert.ok(c, "the conflict waits for the person");
  const { by, at, ...proposal } = c.proposal;
  assert.deepEqual([proposal, typeof by, typeof at], [{ choice: "proposed", reason: "V křestním zápisu je mlynář." }, "string", "string"]);
  assert.equal(x.tree().get<Conflict>(c.id)!.state, "open");
  assert.match((await a.w.ok(["conflict", "show", c.id])).out, /V křestním zápisu je mlynář/u);
  agentGone(path.join(a.w.dir, "agents"), "claude");
  assert.deepEqual(conflicts().find((w) => w.id === c.id)!.proposal, c.proposal);
  const config = path.join(a.root, "strom.json");
  fs.writeFileSync(config, JSON.stringify({ ...JSON.parse(fs.readFileSync(config, "utf8")), mode: "archive" }));
  assert.deepEqual(conflicts().filter((w) => w.id === c.id).map((w) => "proposal" in w), [false]);
  assert.doesNotMatch((await a.w.ok(["conflict", "show", c.id])).out, /V křestním zápisu je mlynář/u);
});
