// The agent's look at a result as the Strom app asks for it (spec 201 U18b): started and stopped plainly through the
// bridge, one at a time, followed while it works, on its way whatever becomes of the bridge; it writes nothing — what it
// proposed is written by a sealed `accept` alone, which says what went by the agent. The agent is a stand-in
// (result-review.helpers.ts). Made-up names only (Lhoták, Lhota).

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { agentGone, hasGit, until } from "../helpers.ts";
import { reviewOf, reviewsDir } from "../../src/core/resultreview.ts";
import { ask, type Said } from "./handover-app.helpers.ts";
import { keyOf, ok, seen } from "./handover-review.helpers.ts";

const opts = { skip: !hasGit, timeout: 240_000 };
const byKey = (r: Said): Said => Object.fromEntries(r.proposals.map((p: Said) => [p.key, p]));

test("started plainly, followed, its proposals over the plan; one or some again; nothing is written", opts, async (t) => {
  const { x, a, at, plan, start, now, ended } = await seen(t);
  assert.deepEqual(await now(), { state: "idle", auto: false, done: 0, total: 0, proposals: [], skipped: [], why: {} });
  const head = a.head();
  x.judge("reads", [{ has: "1911", says: "choice: take\nsource: 1\nreason: den na skenu souhlasí" }]);
  const begun = await ok(start(), 202);
  assert.ok(["running", "done"].includes(begun.state) && begun.total > 3, JSON.stringify(begun));
  const r = await ended();
  assert.deepEqual([r.state, r.done, r.total, r.skipped, r.base, r.agent], ["done", r.total, r.total, [], plan.base, "Claude Code"]);
  const keys = new Set([...plan.changes, ...plan.same, ...plan.conflicts, ...plan.new].map((i: Said) => i.key));
  assert.ok(r.proposals.length === r.total && r.proposals.every((p: Said) => keys.has(p.key) && p.reason && p.valid));
  assert.equal(a.head(), head, "a look writes nothing");

  // one of them again: counted alone, what was said of the others stays
  x.started();
  x.judge("reads", [{ has: "1911", says: "choice: skip\nreason: na skenu je jiný den" }]);
  const one = keyOf(plan, "changes", "1911");
  await ok(start({ items: [one] }), 202);
  const again = await ended();
  assert.deepEqual([again.done, again.total, again.proposals.length, byKey(again)[one].choice, x.started().flatMap((s) => s.items).length], [1, 1, r.total, "skip", 1]);

  // what is no request of it
  for (const [body, field] of [[{}, "base"], [{ base: "x" }, "base"], [{ base: plan.base, items: [] }, "items"], [{ base: plan.base, items: ["../x"] }, "items"], [{ base: plan.base, items: ["000000000000"] }, "items"]] as const)
    assert.deepEqual(await a.post(`${at}/review`, body).then((g) => [g.status, g.json.code, g.json.params.field]), [400, "handover.body", field], JSON.stringify(body));
  const moved = await a.post(`${at}/review`, { base: "00000000" });
  assert.deepEqual([moved.status, moved.json.code, moved.json.params.plan.base], [409, "result.moved", plan.base]);
  assert.equal((await now()).state, "done", "a refused one changes nothing");
  assert.deepEqual(await ask("POST", `${a.url}/${at}/review`, JSON.stringify({ base: plan.base }), {}).then((g) => [g.status, g.json.code]), [403, "app.only"]);
  const none = `handover/files/${"0".repeat(64)}/review`;
  for (const g of [await a.get(none), await a.post(none, { base: plan.base })]) assert.deepEqual([g.status, g.json.code], [404, "handover.file-gone"]);
  assert.deepEqual(await a.post(`${none}/stop`, {}).then((g) => [g.status, g.json.code]), [404, "review.none"]);
  // and no way to decide by it
  for (const what of ["accept", "written", "review"]) assert.notEqual((await a.post(`${at}/review/${what}`, {})).status, 200);
  assert.equal(a.head(), head);
});

test("one at a time: asked twice it is one; stopped it says how far it came; a bridge restarted meanwhile follows it on", opts, async (t) => {
  const { x, a, at, sha, start, now, ended, aside } = await seen(t);
  x.judge("hangs");
  const two = await Promise.all([ok(start(), 202), ok(start({ items: undefined }), 202)]);
  assert.deepEqual(two.map((r) => r.state), ["running", "running"]);
  assert.equal((await ok(start(), 202)).state, "running");
  await until("the first proposal", async () => (await now()).proposals.length === 1, { ms: 60_000 });
  assert.equal(x.started().length, 1, "one reader, however often it was asked for");

  // another file waits for its turn
  await x.again(["person", "add", "Josef /Lhoták/", "--sex", "M"]);
  const other = await aside();
  const b2 = (await ok(a.get(`handover/files/${other}/plan`))).base;
  assert.deepEqual(await a.post(`handover/files/${other}/review`, { base: b2 }).then((g) => [g.status, g.json.code, g.json.params.file]), [409, "review.running", sha]);

  // the bridge ends and starts: the look goes on
  await a.w.ok(["live", "stop"]);
  assert.equal(reviewOf(x.tree(), sha)?.state, "running");
  const b = await a.at(a.root);
  const on = await ok(b.get(`${at}/review`));
  assert.deepEqual([on.state, on.done, on.proposals.length], ["running", 1, 1]);
  const stopped = await ok(b.post(`${at}/review/stop`, {}));
  assert.deepEqual([stopped.state, stopped.done, stopped.total], ["stopped", 1, on.total]);
  const r = await ok(b.get(`${at}/review`));
  assert.deepEqual([r.state, r.proposals.length, r.skipped.length, new Set(Object.values(r.why))], ["stopped", 1, on.total - 1, new Set(["stopped"])]);
  assert.equal((await ok(b.post(`${at}/review/stop`, {}))).state, "stopped", "stopped again: the same");

  // its strom killed: over, never at work for ever
  await ok(b.post(`${at}/review`, { base: r.base }), 202);
  const pid = reviewOf(x.tree(), sha)!.pid;
  process.kill(process.platform === "win32" ? pid : -pid, "SIGKILL");
  await until("it is over", async () => (await ok(b.get(`${at}/review`))).state === "failed");
  assert.deepEqual(await ok(b.get(`${at}/review`)).then((s) => [s.code, s.proposals.length]), ["review.failed", 1]);
  x.judge();
  await ok(b.post(`${at}/review`, { base: r.base }), 202);
  let last: Said = {};
  await until("the next one", async () => (last = await ok(b.get(`${at}/review`))).state === "done", { ms: 60_000, state: () => last });
  void ended;
});

test("the limit of the agent, no agent, a slow start: said as the app reads it", opts, async (t) => {
  const { x, a, at, plan, start, ended } = await seen(t);
  x.judge("You've hit your limit · resets 3pm (Europe/Prague)");
  await ok(start(), 202);
  const limit = await ended();
  assert.deepEqual([limit.state, limit.code, limit.skipped.length], ["failed", "review.limit", limit.total], JSON.stringify(limit));
  // no agent on this computer
  await a.w.ok(["live", "stop"]);
  agentGone(path.join(a.w.dir, "agents"), "claude");
  fs.rmSync(reviewsDir(a.root), { recursive: true });
  const b = await a.at(a.root);
  const no = await ok(b.post(`${at}/review`, { base: plan.base }), 202);
  assert.deepEqual([no.state, no.code, no.done], ["failed", "review.no-agent", 0]);
  assert.deepEqual(await ok(b.get(`${at}/review`)).then((s) => [s.state, s.code]), ["failed", "review.no-agent"]);
  assert.equal((await b.get(`${at}/plan`)).status, 200, "decided by hand as before");
  // not at work before the app stops waiting: on its way, and what became of it said by the next question
  await a.w.ok(["live", "stop"]);
  a.w.env.STROM_TEST_REVIEW_QUEUED = "0";
  const c = await a.at(a.root);
  assert.deepEqual(await ok(c.post(`${at}/review`, { base: "00000000" }), 202), { state: "queued", auto: false, done: 0, total: 0 });
  assert.equal((await ok(c.get(`${at}/review`))).state, "queued");
  await until("it did not begin", async () => (await ok(c.get(`${at}/review`))).state !== "queued", { ms: 60_000 });
  assert.deepEqual(await ok(c.get(`${at}/review`)).then((s) => [s.state, s.code, s.params]), ["failed", "review.failed", { reason: "result.moved" }]);
});
