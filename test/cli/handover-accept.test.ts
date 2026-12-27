// The result of a task taken in from the Strom app (spec 201 V3, U5): POST device/handover/accept by the keys of the plan
// the person saw, GET handover/results/<r> after it. Asked twice, the research changed meanwhile, its strom killed on the
// way: nothing twice, nothing lost, nothing by halves. Made-up names only (Lhoták, Lhota).

import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { readJob } from "../../src/core/handjobs.ts";
import type { Hypothesis, Person, Task } from "../../src/core/model.ts";
import { Tree } from "../../src/core/tree.ts";
import { ask as plain, done, HOLD, holding, newAsk, putAside, type App, type Said } from "./handover-app.helpers.ts";
import { handedApp, resultZip } from "./handover-result.helpers.ts";

const opts = { timeout: 120_000 };
const R = "8b10f226-7a1d-47e6-879a-2ccc798549d8";
const tree = (a: App) => Tree.open(a.root, a.w.env);
const people = (a: App) => tree(a).list<Person>("person").filter((p) => p.names[0]?.given === "Prokop");
const record = (a: App, id: string) => tree(a).get<Person>(id)!;
const clean = async (a: App) => {
  const r = await a.w.run(["check", "--json"]);
  assert.equal(r.code, 0, r.out.slice(0, 600));
};

/** The plan of the rich result, its file, the person's word on it. */
async function looked(a: App, zip = resultZip(a.w)): Promise<{ file: string; plan: Said; body: (more?: Said) => Said }> {
  const file = await putAside(a, zip);
  const { status, json: plan } = await a.get(`handover/files/${file}/plan`);
  assert.equal(status, 200, JSON.stringify(plan));
  return { file, plan, body: (more = {}) => ({ ask: newAsk(), file, base: plan.base, take: [], ...more }) };
}

test("a part of it: the change taken, the rest not, the new person said to be one of here; the same request again writes nothing", opts, async () => {
  const a = await handedApp();
  try {
    const { plan, body } = await looked(a);
    const [birth, back, task] = plan.changes as Said[];
    const said = body({ take: [birth!.key], same: { [plan.same[0].key]: "same" } });
    assert.deepEqual((await a.get(`handover/results/${R}`)).json, { result: R, state: "none" });
    const { status, json } = await a.sealed("accept", said);
    assert.equal(status, 200, JSON.stringify(json));
    // (Prokop is no new one any more, and what he came with is added to the one here: neither is counted)
    assert.deepEqual(json, { result: R, written: { new: plan.counts.new - 1, changes: 1, conflicts: 1, scans: 1 }, left: 0, tasks: [{ id: "T0001", state: "done" }], undo: true, head: a.head() });
    assert.equal(record(a, "P0002").events[0]!.date, "12 MAR 1821");
    assert.deepEqual(people(a).map((p) => p.id), ["P0021"]);
    assert.equal(record(a, "P0003").events.length, 2);
    assert.equal(tree(a).list<Hypothesis>("hypothesis").length, 0);
    await clean(a);

    const { json: r } = await a.get(`handover/results/${R}`);
    assert.deepEqual([r.state, r.written, r.left, r.undo, r.tasks], ["accepted", json.written, 0, true, json.tasks]);
    const matej = { id: "P0002", name: "Matěj Lhoták" };
    assert.deepEqual(r.decisions.map(({ source: _s, ...d }: Said) => d), [
      { title: "Narození: datum", person: matej, choice: "take", by: "human" },
      { title: "Narození", person: { id: "P0003", name: "Dorota Lhotáková" }, choice: "skip", by: "human" },
      { title: "Nový úkol", choice: "skip", by: "human" },
      { title: "Prokop Lhoták", person: { id: "P0021", name: "Prokop Lhoták" }, choice: "same", by: "human" },
    ]);
    assert.equal(r.decisions[0].source.title.length > 0, true);
    assert.ok(back && task);

    // the same request: its answer; another one with the plan of before: what it is now, nothing written
    const head = a.head();
    assert.deepEqual((await a.sealed("accept", said)).json, json);
    const again = await a.sealed("accept", { ...said, ask: newAsk() });
    assert.deepEqual([again.status, again.json.code, again.json.params.plan.again !== null], [409, "result.moved", true]);
    // the same file looked at again: only what was not taken; nothing said yes to, nothing is written
    const { plan: rest, body: more } = await looked(a);
    assert.deepEqual([rest.counts.new, rest.changes.map((x: Said) => x.key), rest.same, rest.conflicts], [0, [back.key, task.key], [], []]);
    const none = await a.sealed("accept", more());
    assert.deepEqual([none.status, none.json.written, none.json.left, none.json.head], [200, { new: 0, changes: 0, conflicts: 0, scans: 0 }, 0, head]);
    assert.equal(a.head(), head);
  } finally {
    await done(a);
  }
});

test("all of it, whether they are one person not known now: a new one and a question; none of it: what is new alone", opts, async () => {
  const [a, b] = await Promise.all([handedApp(), handedApp()]);
  try {
    const { plan, body } = await looked(a);
    const { status, json } = await a.sealed("accept", body({ take: plan.changes.map((x: Said) => x.key) }));
    assert.deepEqual([status, json.written, json.left], [200, { new: plan.counts.new, changes: 3, conflicts: 1, scans: 1 }, 0], JSON.stringify(json));
    assert.equal(people(a).length, 2);
    const [q, ...more] = tree(a).list<Hypothesis>("hypothesis");
    assert.deepEqual([more.length, q!.state, q!.variants[0]!.links], [0, "open", [{ kind: "same", persons: [people(a).find((p) => p.id !== "P0021")!.id, "P0021"] }]]);
    // what is to be taken back is only said: the fact stays
    assert.equal(record(a, "P0003").events.length, 2);
    assert.ok(tree(a).list<Task>("task").some((t) => t.what === "Dohledat svatbu Prokopa" && t.state === "open"));
    await clean(a);
    const { json: r } = await a.get(`handover/results/${R}`);
    assert.deepEqual(r.decisions.map((d: Said) => [d.choice, d.person?.id ?? d.title]), [["take", "P0002"], ["take", "P0003"], ["take", "Dohledat svatbu Prokopa"], ["later", "P0021"]]);

    const x = await looked(b);
    const none = await b.sealed("accept", x.body({ same: { [x.plan.same[0].key]: "other" } }));
    assert.deepEqual([none.status, none.json.written, none.json.left], [200, { new: x.plan.counts.new, changes: 0, conflicts: 1, scans: 1 }, 0], JSON.stringify(none.json));
    assert.deepEqual([people(b).length, tree(b).list<Hypothesis>("hypothesis").length, record(b, "P0002").events[0]!.date], [2, 0, "1820"]);
    await clean(b);
    // two people said to be two: the same file asks of them never more, whatever else of it is taken in then
    const { plan: rest, body: again } = await looked(b);
    assert.deepEqual([rest.same, rest.changes.map((c: Said) => c.key).sort()], [[], x.plan.changes.map((c: Said) => c.key).sort()]);
    const later = await b.sealed("accept", again({ take: [rest.changes.find((c: Said) => c.person?.id === "P0002").key] }));
    assert.equal(later.status, 200, JSON.stringify(later.json));
    assert.deepEqual((await looked(b)).plan.same, []);
    assert.equal(people(b).length, 2);
  } finally {
    await Promise.all([done(a), done(b)]);
  }
});

test("the research changed since the plan: what it is now, nothing written; then by the new plan, the same keys", opts, async () => {
  const a = await handedApp();
  try {
    const { plan, body } = await looked(a);
    const e = record(a, "P0002").events[0]!.id;
    await a.w.ok(["event", "edit", e, "--date", "1819", "--reason", "jiný zápis"]);
    const head = a.head();
    const said = body({ take: [plan.changes[0].key], same: { [plan.same[0].key]: "other" } });
    const { status, json } = await a.sealed("accept", said);
    assert.deepEqual([status, json.code, json.params.plan.base !== plan.base], [409, "result.moved", true], JSON.stringify(json).slice(0, 300));
    assert.equal(a.head(), head);
    assert.deepEqual(json.params.plan, (await a.get(`handover/files/${said.file}/plan`)).json);
    // the refusal is not remembered: the same request by the new plan is another one
    const now = json.params.plan as Said;
    assert.equal(now.same[0].key, plan.same[0].key);
    const ok = await a.sealed("accept", { ...said, ask: newAsk(), base: now.base, take: [] });
    assert.equal(ok.status, 200, JSON.stringify(ok.json));
    assert.equal(record(a, "P0002").events[0]!.date, "1819");
    await clean(a);
  } finally {
    await done(a);
  }
});

test("only the person in the paired app: a plain request, a word that is none, somebody at work on the task", opts, async () => {
  const a = await handedApp();
  try {
    const { plan, body } = await looked(a);
    const head = a.head();
    const no = async (path: string, b: Said, headers?: Record<string, string>) => {
      const r = headers ? await plain("POST", `${a.url}/${path}`, JSON.stringify(b), headers) : await a.post(path, b);
      return [r.status, r.json.code];
    };
    assert.deepEqual(await no("handover/accept", body()), [403, "handover.person"]);
    assert.deepEqual(await no("handover/accept", body(), {}), [403, "handover.person"]);
    for (const [more, field] of [
      [{ base: "xyz" }, "base"], [{ take: undefined }, "take"], [{ take: ["1"] }, "take"], [{ take: [plan.conflicts[0].key] }, "take"], [{ take: ["0".repeat(12)] }, "take"],
      [{ same: { [plan.same[0].key]: "yes" } }, "same"], [{ same: { [plan.changes[0].key]: "same" } }, "same"], [{ own: true }, "own"], [{ own: true, take: undefined, base: undefined }, "own"], [{ file: "x" }, "file"],
    ] as [Said, string][]) {
      const r = await a.sealed("accept", body(more));
      assert.deepEqual([r.status, r.json.code, r.json.params?.field], [400, "handover.body", field], JSON.stringify([more, r.json]).slice(0, 300));
    }
    assert.equal((await a.sealed("accept", body({ file: "0".repeat(64) }))).json.code, "handover.file-gone");
    // the task taken back and worked on: what is written meanwhile is no part of the plan
    await a.w.ok(["task", "hand", "T0001", "--back"]);
    await a.w.ok(["session", "start", "T0001"]);
    const held = await a.sealed("accept", body({ base: plan.base }));
    assert.deepEqual([held.status, held.json.code], [409, "task.accept-held"], JSON.stringify(held.json));
    assert.notEqual(a.head(), "");
    assert.equal(people(a).length, 1);
    assert.ok(head);
  } finally {
    await done(a);
  }
});

test("a result of one's own computer is taken in unasked: the rest waits, a person who may be here is new and asked about", opts, async () => {
  const a = await handedApp("own");
  try {
    const file = await putAside(a, resultZip(a.w, undefined, "own"));
    const said = { ask: newAsk(), file, own: true };
    const { status, json } = await a.sealed("accept", said);
    assert.equal(status, 200, JSON.stringify(json));
    assert.deepEqual([json.written.changes, json.written.conflicts, json.left, json.undo], [1, 0, 0, true]);
    assert.deepEqual([people(a).length, tree(a).list<Hypothesis>("hypothesis").length], [2, 1]);
    assert.deepEqual((await a.sealed("accept", said)).json, json);
    assert.deepEqual((await a.get(`handover/results/${json.result}`)).json.decisions, []);
    // unasked once more by another request: all of it is here
    const head = a.head();
    const again = await a.sealed("accept", { ...said, ask: newAsk() });
    assert.deepEqual([again.status, again.json.written.new, again.json.head], [200, 0, head]);
    await clean(a);
  } finally {
    await done(a);
  }
});

const PHASES = [["scans", false], ["saving", false], ["commit", true], ["written", true]] as const;
for (const [phase, is] of PHASES)
  test(`it takes long: a job, never called off; its strom killed at "${phase}": ${is ? "taken in once" : "nothing of it is here"}`, opts, async () => {
    const hold = holding();
    const a = await handedApp("person", { env: { [HOLD]: `${phase}:${hold.file}`, STROM_TEST_HANDOVER_QUICK: "0" } });
    try {
      const { plan, body } = await looked(a);
      const head = a.head();
      const said = body({ take: [plan.changes[0].key], same: { [plan.same[0].key]: "later" } });
      const started = await a.sealed("accept", said);
      assert.equal(started.status, 202, JSON.stringify(started.json));
      const { job } = started.json;
      const at = (await a.get(`handover/jobs/${job}`)).json;
      assert.deepEqual([at.kind, at.state, at.cancel, at.tasks], ["accept", "running", false, ["T0001"]]);
      const off = await a.post(`handover/jobs/${job}/cancel`, {});
      assert.deepEqual([off.status, off.json.code], [409, "handover.too-late"]);
      // where it stands: before its image, before it writes, written, saved
      const there: Record<string, () => boolean> = {
        scans: () => true, saving: () => readJob(tree(a), job)!.phase === "saving",
        commit: () => /"results"/.test(fs.readFileSync(path.join(a.root, "data", "tasks", "T0001.json"), "utf8")), written: () => a.head() !== head,
      };
      for (let i = 0; !there[phase]!(); i++) assert.ok(i < 400), await new Promise((r) => setTimeout(r, 50));
      process.kill(readJob(tree(a), job)!.pid, "SIGKILL");
      hold.down();
      const ended = await a.job(job);
      assert.deepEqual([ended.state, ended.code, ended.result], is ? ["done", undefined, R] : ["failed", "handover.interrupted", undefined], JSON.stringify(ended));
      const r = (await a.get(`handover/results/${R}`)).json;
      assert.equal(r.state, is ? "accepted" : "none");
      if (!is) {
        assert.equal(a.head(), head);
        assert.equal(people(a).length, 1);
        // the same plan, asked by another request, is written whole
        const ok = await a.sealed("accept", { ...said, ask: newAsk() });
        assert.equal((await a.job(ok.json.job)).state, "done");
      } else assert.deepEqual((await a.sealed("accept", said)).json, { job });
      assert.deepEqual([people(a).length, tree(a).list<Hypothesis>("hypothesis").length, tree(a).get<Task>("T0001")!.handovers![0]!.results!.length], [2, 1, 1]);
      const { json: now } = await a.get(`handover/files/${said.file}/plan`);
      assert.deepEqual([now.counts?.new, now.counts?.same, now.again !== null], [0, 0, true], JSON.stringify(now).slice(0, 300));
      await clean(a);
    } finally {
      hold.end();
      await done(a);
    }
  });
