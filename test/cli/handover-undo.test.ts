// The taking in of a result undone from the Strom app (spec 201 V3, U5): what it would do and what holds it (GET
// tasks/<T>/undo), the person's word for it (POST device/handover/undo). Said twice, its strom killed before it
// answered: undone once. Made-up names only (Lhoták, Lhota).

import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import type { Person, Task } from "../../src/core/model.ts";
import { Tree } from "../../src/core/tree.ts";
import { ask as plain, done, HOLD, holding, newAsk, putAside, type App, type Said } from "./handover-app.helpers.ts";
import { handedApp, resultZip } from "./handover-result.helpers.ts";

const opts = { timeout: 120_000 };
const R = "8b10f226-7a1d-47e6-879a-2ccc798549d8";
const FROM = "Karel Ukázkový";
const tree = (a: App) => Tree.open(a.root, a.w.env);
const living = (a: App) => tree(a).list<Person>("person").filter((p) => !p.retracted).map((p) => p.id);

/** The rich result taken in, all of it. */
async function taken(a: App): Promise<{ file: string; plan: Said; written: Said }> {
  const file = await putAside(a, resultZip(a.w));
  const plan = (await a.get(`handover/files/${file}/plan`)).json;
  const { status, json } = await a.sealed("accept", { ask: newAsk(), file, base: plan.base, take: plan.changes.map((x: Said) => x.key) });
  assert.equal(status, 200, JSON.stringify(json));
  return { file, plan, written: json.written };
}

test("undone as the person says it: the research as before, the task handed over; said twice, once; the same file again", opts, async () => {
  const a = await handedApp();
  try {
    const people = living(a);
    const birth = tree(a).get<Person>("P0002")!.events[0]!;
    assert.deepEqual([(await a.get("tasks/T0001/undo")).json.code, (await a.sealed("undo", { ask: newAsk(), result: R })).json.code], ["task.none", "handover.none"]);
    const { file, plan, written } = await taken(a);
    const { status, json: look } = await a.get("tasks/T0001/undo");
    assert.equal(status, 200, JSON.stringify(look));
    assert.deepEqual([look.can, look.reasonCode, look.result, look.blocked], [true, undefined, { id: R, seq: 1, from: FROM, handed: true }, []]);
    assert.ok(look.counts.back >= 2 && look.counts.out >= 2 && look.counts.tasks === 1, JSON.stringify(look.counts));

    // a plain request never, whoever makes it; without its result neither
    const head = a.head();
    for (const [p, body, code] of [["tasks/T0001/undo", { confirm: true }, "handover.person"], ["handover/undo", { ask: newAsk(), result: R }, "handover.person"]] as const) {
      const r = await a.post(p, body);
      assert.deepEqual([r.status, r.json.code], [403, code]);
      assert.equal((await plain("POST", `${a.url}/${p}`, JSON.stringify(body), {})).status, 403);
    }
    const bad = await a.sealed("undo", { ask: newAsk(), result: "../x" });
    assert.deepEqual([bad.status, bad.json.code, bad.json.params], [400, "handover.body", { field: "result" }]);
    assert.equal(a.head(), head);

    const said = { ask: newAsk(), result: R };
    const { status: ok, json } = await a.sealed("undo", said);
    assert.equal(ok, 200, JSON.stringify(json));
    assert.deepEqual([json.undone, json.tasks, json.head, json.backup.head], [look.counts, [{ id: "T0001", state: "handed" }], a.head(), head]);
    assert.notEqual(json.head, head);
    assert.deepEqual([living(a), tree(a).get<Person>("P0002")!.events[0]], [people, birth]);

    // the same request, and another one that asks the same: what was done, nothing written
    assert.deepEqual((await a.sealed("undo", said)).json, json);
    const again = await a.sealed("undo", { ...said, ask: newAsk() });
    assert.deepEqual([again.status, again.json.undone, again.json.tasks, again.json.head], [200, json.undone, json.tasks, json.head]);
    const { json: r } = await a.get(`handover/results/${R}`);
    assert.deepEqual([r.state, r.written, r.left, r.undo, r.decisions.length], ["undone", written, 0, undefined, 4]);
    const past = (await a.get("tasks/T0001/undo")).json;
    assert.deepEqual([past.can, past.reasonCode, past.result.id, past.result.seq, past.result.from], [false, "task.undo.done", R, 1, FROM], "which one was undone");

    // the same file once more, as for the first time
    const next = (await a.get(`handover/files/${file}/plan`)).json;
    assert.deepEqual([next.counts, next.changes.map((x: Said) => x.key), next.again], [plan.counts, plan.changes.map((x: Said) => x.key), null]);
    const second = await a.sealed("accept", { ask: newAsk(), file, base: next.base, take: [] });
    assert.deepEqual([second.status, second.json.written.new], [200, plan.counts.new], JSON.stringify(second.json));
    assert.equal((await a.get(`handover/results/${R}`)).json.state, "accepted");
    assert.equal((await a.w.run(["check", "--json"])).code, 0);
  } finally {
    await done(a);
  }
});

test("changed since: nothing undone, each change said — whose record, who, when, where the history has it", opts, async () => {
  const a = await handedApp();
  try {
    await taken(a);
    await a.w.ok(["event", "edit", tree(a).get<Person>("P0002")!.events[0]!.id, "--date", "1822", "--reason", "jiný zápis"]);
    const head = a.head();
    const { json: look } = await a.get("tasks/T0001/undo");
    assert.deepEqual([look.can, look.reasonCode, look.blocked.length], [false, "task.undo.blocked", 1], JSON.stringify(look));
    const [b] = look.blocked;
    assert.deepEqual([b.id, b.name, b.by.user, b.head], ["P0002", "Matěj Lhoták", true, head]);
    // the history's own entry of that change
    assert.ok((await a.get("log")).json.entries.some((e: Said) => e.head === b.head));
    const no = await a.sealed("undo", { ask: newAsk(), result: R });
    assert.deepEqual([no.status, no.json.code, no.json.blocked, a.head()], [409, "task.undo.blocked", look.blocked, head], JSON.stringify(no.json));
    assert.equal(tree(a).get<Task>("T0001")!.handovers![0]!.results![0]!.undone, undefined);
  } finally {
    await done(a);
  }
});

test("its strom killed once it is written, before the history has it: the same request again says what was done, and it is saved", opts, async () => {
  const hold = holding();
  const a = await handedApp("person", { env: { [HOLD]: `undone:${hold.file}`, STROM_TEST_HANDOVER_DIE: "1" } });
  try {
    const people = living(a);
    await taken(a);
    const { json: look } = await a.get("tasks/T0001/undo");
    const said = { ask: newAsk(), result: R };
    const cut = await a.sealed("undo", said);
    assert.deepEqual([cut.status, cut.json.code], [409, "handover.failed"]);
    assert.equal(fs.existsSync(hold.file), false);
    const { status, json } = await a.sealed("undo", said);
    assert.deepEqual([status, json.undone, json.tasks], [200, look.counts, [{ id: "T0001", state: "handed" }]], JSON.stringify(json));
    assert.deepEqual(living(a), people);
    assert.equal(a.head(), json.head);
    assert.equal((await a.w.run(["check", "--json"])).code, 0);
    // all of it in the history
    assert.equal(execFileSync("git", ["status", "--porcelain", "--", "data", "notes"], { cwd: path.resolve(a.root), encoding: "utf8" }), "");
    // and once more from the start: taken in, undone
    await taken(a);
    const last = await a.sealed("undo", { ask: newAsk(), result: R });
    assert.deepEqual([last.status, last.json.undone, living(a)], [200, look.counts, people], JSON.stringify(last.json));
  } finally {
    hold.end();
    await done(a);
  }
});
