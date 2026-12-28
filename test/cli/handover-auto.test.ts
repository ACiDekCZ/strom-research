// The agent decides a result through the bridge, as the Strom app asks (spec 201 U19): accepted with `auto`, looked at,
// written by strom, what waits and why, one turn at a file; what the app reads after of who decided, its undo. The agent
// is a stand-in (result-review.helpers.ts). Made-up names only (Lhoták, Lhota).

import { test } from "node:test";
import assert from "node:assert/strict";
import { status } from "../../src/core/live.ts";
import type { Task } from "../../src/core/model.ts";
import { until } from "../helpers.ts";
import { newAsk, type Said } from "./handover-app.helpers.ts";
import { keyOf, ok, seen, type Seen } from "./handover-review.helpers.ts";
import { choose, katky, opts, SURE } from "./result-auto.helpers.ts";

const auto = (s: Seen, more: Said = {}): Promise<{ status: number; json: Said }> => s.a.sealed("accept", { ask: newAsk(), file: s.sha, base: s.plan.base, take: [], auto: true, ...more });
const results = (s: Seen) => s.x.tree().get<Task>("T0001")!.handovers!.at(-1)!.results ?? [];

test("somebody else's result: decided by the agent, what waits and why, who decided; one turn, undone, the person's then", opts, async (t) => {
  const s = await seen(t);
  const { x, a, sha, plan, now, ended } = s;
  assert.deepEqual((await ok(a.get("status"))).handover.decide, { own: "human", other: "human" });
  assert.ok((await ok(a.get("status"))).features.includes("task.handover.decide"));
  // not chosen: refused, nothing looked at; chosen is never by the bridge
  assert.deepEqual(await auto(s).then((r) => [r.status, r.json.code]), [409, "handover.decide-human"]);
  assert.equal(x.started().length, 0);
  assert.equal((await a.post("handover/decide", { source: "other", decide: "agent" })).status, 403);
  await choose(x.w, "other");
  assert.deepEqual((await ok(a.get("status"))).handover.decide, { own: "human", other: "agent" });
  // plainly no; nothing the person would say beside it; the claim that it is one's own is not read
  assert.equal((await a.post("handover/accept", { ask: newAsk(), file: sha, base: plan.base, auto: true })).status, 403);
  assert.deepEqual(await auto(s, { take: [keyOf(plan, "changes", "1911")] }).then((r) => [r.status, r.json.params?.field]), [400, "auto"]);
  assert.deepEqual(await auto(s, { base: undefined }).then((r) => [r.status, r.json.params?.field]), [400, "base"]);
  x.judge("slow", SURE);
  const first = await ok(auto(s, { own: true }), 202);
  assert.deepEqual([first.auto, ["queued", "running"].includes(first.state)], [true, true]);
  await until("it is at work", async () => (await now()).state === "running", { ms: 60_000 });
  // asked again it is the same one; the person takes nothing in meanwhile
  assert.equal((await ok(auto(s), 202)).auto, true);
  assert.deepEqual(await a.sealed("accept", { ask: newAsk(), file: sha, base: plan.base, take: [] }).then((r: Said) => [r.status, r.json.code]), [409, "review.running"]);
  const waiting = (await ok(a.get("status"))).waiting.find((w: Said) => w.handed);
  assert.deepEqual([waiting.handed.review.state, waiting.handed.review.auto], ["running", true]);
  x.go();
  const r = await ended();
  assert.deepEqual([r.state, r.auto, r.written.changes, r.written.conflicts, r.written.skipped, r.written.head], ["written", true, 1, 1, 0, a.head()], JSON.stringify(r));
  const why = Object.fromEntries(r.left.map((l: Said) => [l.key, l.why]));
  assert.equal(why[plan.same[0].key], "person");
  assert.ok(Object.entries(why).every(([k, w]) => w === (k === plan.same[0].key ? "person" : "unreviewed")), JSON.stringify(why));
  assert.equal(katky(x).length, 1);

  // what waits is on the plan opened again by the same keys
  const again = await ok(a.get(`handover/files/${sha}/plan`));
  assert.ok(again.again);
  const there = new Set([...again.new, ...again.same].map((i: Said) => i.key));
  for (const l of r.left) assert.ok(there.has(l.key), l.key);
  const what = await ok(a.get(`handover/results/${plan.result.id}`));
  assert.deepEqual([...new Set(what.decisions.map((d: Said) => d.by))], ["agent"]);
  assert.ok(what.decisions.some((d: Said) => d.reason === "Zápis úmrtí říká 1911." && d.agentChoice === "take" && d.choice === "take"));
  assert.equal((await ok(a.get("log"))).entries.find((e: Said) => e.accept).accept.by, "agent");
  const left = (status(a.root, a.w.env, "3.42.0") as Said).waiting.find((w: Said) => w.kind === "result-left");
  assert.deepEqual([left?.task, left?.result, left?.tasks, left?.items, what.left], ["T0001", plan.result.id, undefined, r.left.length, r.left.length]);
  // one turn: how it ended is said, nothing starts
  x.started();
  assert.deepEqual(await auto(s).then((g) => [g.status, g.json.state]), [200, "written"]);
  assert.equal(x.started().length, 0);
  // the person says of one who waits: it waits no more
  await ok(a.sealed("accept", { ask: newAsk(), file: sha, base: again.base, take: [], same: { [plan.same[0].key]: "same" } }));
  assert.ok(!(await now()).left.some((l: Said) => l.why === "person"));

  await ok(a.sealed("undo", { ask: newAsk(), result: plan.result.id }));
  const back = await now();
  assert.deepEqual([back.state, back.auto, back.written, back.left], ["done", false, undefined, undefined]);
  assert.ok(back.proposals.some((p: Said) => p.valid));
  assert.deepEqual(await auto(s).then((g) => [g.status, g.json.code]), [409, "handover.decide-human"]);
  assert.equal(x.started().length, 0);
});

test("how much waits: as many as the window with the result shows, the scan of a source said with it", opts, async (t) => {
  const s = await seen(t);
  const { x, a, sha, plan, ended } = s;
  await choose(x.w, "other");
  x.judge("reads", [...SURE.filter((r) => !r.has.includes('"new"')), { has: '"kind":"new"', says: "choice: take\nsource: 1\nscan: 11. 3. 1911\nmatch: no\nreason: Jiný den." }]);
  await ok(auto(s), 202);
  const r = await ended();
  assert.equal(r.state, "written", JSON.stringify(r));
  const again = await ok(a.get(`handover/files/${sha}/plan`));
  const source = again.new.find((i: Said) => i.kind === "source");
  assert.ok(source?.scan, JSON.stringify(again.new));
  assert.ok(!again.new.some((i: Said) => i.kind === "media"));
  // a new person who may be the one here is counted as the question
  const shown = again.counts.new - 1 + again.counts.changes + again.counts.same;
  const { left } = await ok(a.get(`handover/results/${plan.result.id}`));
  const waits = (status(a.root, a.w.env, "3.42.0") as Said).waiting.find((w: Said) => w.kind === "result-left");
  const logged = (await ok(a.get("log"))).entries.find((e: Said) => e.accept).accept.left;
  assert.deepEqual([waits.items, left, logged, r.left.length], [shown, shown, shown, shown], JSON.stringify([r.left, again.counts]));
});

test("one's own computer: a person made one by the agent; the bridge stopped and started again changes nothing of it", opts, async (t) => {
  const s = await seen(t, { own: true });
  const { x, a, sha } = s;
  await choose(x.w, "own");
  x.judge("slow", SURE);
  await ok(auto(s, { own: true, take: undefined }), 202);
  await until("it is at work", async () => (await s.now()).state === "running", { ms: 60_000 });
  // the look is a strom of its own: it goes on without the bridge, and writes
  await x.w.ok(["live", "stop"]);
  x.go();
  await until("it wrote", async () => results(s).length === 1, { ms: 60_000 });
  const b = await a.at(a.root);
  await until("and said so", async () => (await ok(b.get(`handover/files/${sha}/review`))).state === "written", { ms: 60_000 });
  assert.equal(katky(x).length, 1);
  // opened again by the app: nothing of what waits is written of itself
  const { json } = await b.sealed("accept", { ask: newAsk(), file: sha, own: true });
  assert.deepEqual(json.written, { new: 0, changes: 0, conflicts: 0, scans: 0 }, JSON.stringify(json));
});

test("one's own computer and the agent stopped, or it could go no further: what comes without it is written, nothing more", opts, async (t) => {
  for (const [mode, state] of [["slow", "stopped"], ["You've hit your usage limit", "failed"]] as const) await t.test(state, async (t) => {
    const s = await seen(t, { own: true });
    await choose(s.x.w, "own");
    s.x.judge(mode, SURE);
    await ok(auto(s, { own: true }), 202);
    if (state === "stopped") {
      await until("it is at work", async () => (await s.now()).state === "running", { ms: 60_000 });
      await ok(s.a.post(`${s.at}/review/stop`, {}));
    }
    const r = await s.ended();
    assert.deepEqual([r.state, r.auto, r.left], [state, true, undefined], JSON.stringify(r));
    assert.ok(r.written.new > 0);
    const [one] = results(s);
    assert.ok((one!.decided ?? []).every((d) => d.by === undefined), "the agent decided nothing");
    assert.equal(s.x.tree().list("hypothesis").filter((h) => !h.retracted).length >= 1, true, "whether the two are one is a question of the research, as without it");
  });
});

test("a strom that ended while the agent decided: failed, nothing written, and never at work for good", opts, async (t) => {
  const s = await seen(t);
  await choose(s.x.w, "other");
  s.x.judge("slow", SURE);
  await ok(auto(s), 202);
  await until("it is at work", async () => (await s.now()).state === "running", { ms: 60_000 });
  process.kill(s.x.reviewPid(s.sha), "SIGKILL");
  const r = await s.ended();
  assert.deepEqual([r.state, r.code, r.auto, r.written], ["failed", "review.failed", true, undefined]);
  s.x.go();
  assert.deepEqual([results(s).length, (await auto(s)).json.state], [0, "failed"]);
});
