// The agent was to decide the result of a task handed over (spec 201 U19) and did not come to its end, or no longer may:
// nothing is written, the person decides. Several tasks as one file. Made-up names only (Lhoták, Lhota).

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { agentGone, until } from "../helpers.ts";
import { stopReview } from "../../src/core/resultreview.ts";
import { sha256 } from "../../src/core/seal.ts";
import { accept, choose, made, opts, results, SURE, tty } from "./result-auto.helpers.ts";
import { judged, type Judged } from "./result-review.helpers.ts";

test("the research changed, the choice was taken back, it was stopped: nothing is written and the person decides", opts, async (t) => {
  for (const [what, act, code] of [
    ["changed", (x: Judged) => x.w.ok(["event", "edit", x.event("P0001", "DEAT").id, "--place", "Lhota", "--reason", "matrika"], tty), "result.moved"],
    ["turned off", (x: Judged) => choose(x.w, "own", "human"), "handover.decide-human"],
    ["stopped", (x: Judged) => stopReview(x.tree(), sha256(fs.readFileSync(x.file))), undefined],
  ] as const) await t.test(what, async (t) => {
    const x = await made(t, true);
    // it says the first and waits; then all of it is there
    x.judge("slow", SURE);
    const running = accept(x);
    await until("it is at work", async () => fs.existsSync(x.w.env.FAKE_LOG!), { ms: 60_000 });
    await act(x);
    x.go();
    const r = await running;
    assert.equal(r.code, 0, r.err);
    assert.equal(results(x).length, 0);
    assert.equal(r.json.review.code, code);
    assert.notEqual(r.json.review.state, "written");
    assert.notEqual(x.event("P0001", "DEAT").date, "1911");
    x.started();
    assert.equal((await accept(x)).json.hash, r.json.hash, "the plan shown is of the research as it is now");
    assert.equal(x.started().length, 0, "it does not start again by itself");
  });
});

test("a limit, an agent that fails, no agent here: nothing is written, what happened is said", opts, async (t) => {
  for (const [mode, code] of [["You've hit your usage limit", "review.limit"], ["něco se pokazilo", "review.failed"], ["Not logged in · Please run /login", "review.no-agent"]] as const) await t.test(mode, async (t) => {
    const x = await made(t, false);
    x.judge(mode, SURE);
    const r = await accept(x);
    assert.equal(r.code, 0, r.err);
    assert.deepEqual([r.json.review.state, r.json.review.code, results(x).length], ["failed", code, 0]);
  });
  const x = await made(t, false);
  agentGone(path.join(x.w.dir, "agents"), "claude");
  const r = await accept(x);
  assert.equal(r.code, 0, r.err);
  // a research without its agent here is the person's alone: nothing is said of one
  assert.deepEqual([r.json.review, results(x).length], [undefined, 0]);
});

test("several tasks as one file: one taking in, by the agent on each", opts, async (t) => {
  const x = await judged(t, ["claude"], ["T0001", "T0002"]);
  await choose(x.w, "other");
  x.judge("reads", SURE);
  const r = await accept(x);
  assert.equal(r.json.review.state, "written", r.err);
  assert.deepEqual([results(x).length, results(x)[0]!.tasks], [1, ["T0001", "T0002"]]);
  assert.equal(x.event("P0001", "DEAT").date, "1911");
  await x.w.ok(["task", "undo", "T0002", "--yes"], tty);
  assert.ok(results(x)[0]!.undone);
});
