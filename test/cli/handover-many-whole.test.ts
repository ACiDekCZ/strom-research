// The whole way of three tasks in one file between two computers, each through its own bridge, as the Strom app asks
// (spec 201 U7b): handed over, opened, two of them returned — one done, one not — and taken in with one yes; the third
// returned and only what came since taken in; what was taken in undone as a whole. A lost answer asked for again is the
// same act; a request without a seal is refused; what the next result takes back is said. Made-up names (Lhoták, Lhota).

import { test, type TestContext } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { hasGit } from "../helpers.ts";
import type { Person, Task } from "../../src/core/model.ts";
import { Tree } from "../../src/core/tree.ts";
import { app, done, newAsk, openedFrom, putAside, recipient, type App, type Said } from "./handover-app.helpers.ts";
import { worked, type Two } from "./task-two.helpers.ts";

const opts = { skip: !hasGit, timeout: 240_000 };
const IDS = ["T0001", "T0004", "T0008"];
const treeOf = (a: App): Tree => Tree.open(a.root, a.w.env);
const states = (a: App): string[] => IDS.map((id) => treeOf(a).get<Task>(id)!.state);
/** What the research holds of the evidence, whatever its numbers. */
const held = (a: App): Said => ({
  sources: treeOf(a).list("source").filter((s) => !s.retracted).map((s) => (s as { title: string }).title).sort(),
  facts: treeOf(a).list<Person>("person").filter((p) => !p.retracted).flatMap((p) => p.events.filter((e) => !e.retracted).map((e) => `${p.id} ${e.kind} ${e.value ?? e.date ?? ""}`)).sort(),
});
const work = (b: App, ...more: [task: string, title: string, end: string[], also?: string[][]]) => worked({ there: b.w, small: b.root } as unknown as Two, ...more);
const ok = async (r: Promise<{ status: number; json: Said }>, status = 200): Promise<Said> => {
  const { status: is, json } = await r;
  assert.equal(is, status, JSON.stringify(json));
  return json;
};
const opened = async (t: TestContext, ids = IDS, query?: string): Promise<{ a: App; b: App; pack: Buffer }> => {
  // (the answer itself is waited for on a slow machine)
  const [a, there] = await Promise.all([app({ env: { STROM_TEST_HANDOVER_QUICK: "60000" } }), recipient()]);
  t.after(() => Promise.all([done(a), done(there)]));
  if (query) assert.deepEqual((await ok(a.get(`handover/preview?${query}&to=person`))).tasks.filter((x: Said) => x.can !== false).map((x: Said) => x.id), ids);
  const job = await a.job((await ok(a.sealed("hand", await a.hand({ tasks: ids })), 202)).job);
  assert.equal(job.state, "done", JSON.stringify(job));
  const pack = fs.readFileSync(path.join(a.desk, job.file.name));
  return { a, pack, b: await openedFrom(there, pack) };
};
const from = async (b: App): Promise<Said[]> => (await ok(b.get("status"))).handover.from.tasks;
/** The result returned with the words said of each task, put aside at `a`. */
async function sent(a: App, b: App, tasks: Said[]): Promise<{ file: string; job: Said; request: Said }> {
  const { state } = await ok(b.get(`handover/return/preview?tasks=${tasks.map((t) => t.id).join(",")}`));
  const request = { ask: newAsk(), tasks, state };
  const job = await b.job((await ok(b.sealed("return", request), 202)).job);
  assert.equal(job.state, "done", JSON.stringify(job));
  return { job, request, file: await putAside(a, fs.readFileSync(path.join(b.desk, job.file.name))) };
}
const planOf = (a: App, file: string) => ok(a.get(`handover/files/${file}/plan`));
const by = (list: Said[], k: (x: Said) => unknown) => list.map((x) => [k(x), x.tasks]);

test("three tasks there, two back, the third: one yes each time, only what came since; undone whole", opts, async (t) => {
  const { a, b, pack } = await opened(t);
  const was = held(a);
  // what is in the file, wherever it is looked at
  const seen = await ok(b.get(`handover/files/${await putAside(b, pack)}`));
  assert.deepEqual([seen.kind, seen.tasks.map((x: Said) => x.id), !!seen.opened], ["task", IDS, true]);
  assert.deepEqual((await from(b)).map((x) => [x.id, x.state, x.returnedIn]), IDS.map((id) => [id, "open", undefined]));

  // ---- two of three worked on: one done, one not
  const s1 = await work(b, "T1", "Matrika Lhota 1850", ["--done", "Křest nalezen", "--next", "-"], [["event", "add", "P1", "OCCU", "--value", "mlynář", "--cite", "$S"], ["note", "add", "T1", "Kniha 2 je poškozená"], ["person", "edit", "P1", "--sex", "F", "--reason", "podle zápisu"]]);
  await work(b, "T4", "Matrika Lhota 1851", ["--continue", "--summary", "Zatím nic", "--next", "listy 5–9"], [["event", "add", "P1", "RESI", "--date", "1849", "--cite", s1]]);
  const chosen = await ok(b.get("handover/return/preview?tasks=T0001,T0004"));
  assert.deepEqual(chosen.tasks.map((x: Said) => [x.id, x.n, x.done, x.summary]), [["T0001", 1, true, "Křest nalezen"], ["T0004", 1, false, "Zatím nic"]]);
  // a wrong request writes nothing: twice the same, one of none, left unsaid; without a seal it is nobody's
  for (const tasks of [[], [{ id: "T0001", done: true }, { id: "T0001", done: true }], [{ id: "T0001", done: true }, { id: "T0004", done: false }], [{ id: "T0001" }], ["T0001"]])
    await ok(b.sealed("return", { ask: newAsk(), tasks }), 400);
  await ok(b.sealed("return", { ask: newAsk(), tasks: [{ id: "T0777", done: true }] }), 404);
  const plain = await b.post("handover/return", { ask: newAsk(), tasks: [{ id: "T0001", done: true }] });
  assert.deepEqual([plain.status, plain.json.code], [403, "handover.person"], JSON.stringify(plain.json));
  const one = await sent(a, b, [{ id: "T0001", done: true }, { id: "T0004", done: false, left: "Chybí listy 5–9." }]);
  assert.deepEqual(one.job.tasks, ["T0001", "T0004"]);
  // the answer lost and asked for again: the same job, no second file
  assert.equal((await b.sealed("return", one.request)).json.job, one.job.id);
  assert.equal(b.files().filter((n) => n.endsWith(".zip")).length, 1);
  assert.deepEqual((await from(b)).map((x) => [x.id, x.state, x.returnedIn?.n, x.returnedIn?.finished, x.returnedIn?.left]), [["T0001", "returned", 1, true, undefined], ["T0004", "returned", 1, false, "Chybí listy 5–9."], ["T0008", "open", undefined, undefined, undefined]]);

  // ---- taken in with one yes
  assert.deepEqual((await ok(a.get(`handover/files/${one.file}`))).tasks.map((x: Said) => x.id), ["T0001", "T0004"]);
  const plan = await planOf(a, one.file);
  assert.deepEqual(plan.tasks.map((x: Said) => [x.id, x.state, x.done]), [["T0001", "handed", true], ["T0004", "handed", false]]);
  assert.deepEqual(by(plan.new.filter((x: Said) => x.kind === "source"), (x) => x.title), [["Matrika Lhota 1850", ["T0001"]], ["Matrika Lhota 1851", ["T0004"]]]);
  assert.deepEqual(by(plan.notes.slice(0, 2), (x) => x.text), [["Křest nalezen", ["T0001"]], ["Kniha 2 je poškozená", ["T0001"]]]);
  // two tasks wrote at the same person: said once, of both
  const sex = [...plan.new, ...plan.changes].filter((x: Said) => x.field === "sex");
  assert.deepEqual(by(sex, (x) => x.person.id), [["P0001", ["T0001", "T0004"]]], JSON.stringify(plan));
  assert.deepEqual([...plan.new, ...plan.changes, ...plan.leads, ...plan.notes].filter((x: Said) => !Array.isArray(x.tasks)), []);
  const take = { ask: newAsk(), file: one.file, base: plan.base, take: [] };
  assert.equal((await a.post("handover/accept", take)).status, 403);
  const first = await ok(a.sealed("accept", take));
  assert.deepEqual(first.tasks, [{ id: "T0001", state: "done" }, { id: "T0004", state: "open" }]);
  assert.deepEqual(await ok(a.sealed("accept", take)), first, "asked again: the same answer");
  assert.deepEqual(states(a), ["done", "open", "waiting"]);
  const half = held(a);
  const waiting = (await ok(a.get("status"))).waiting.filter((x: Said) => x.kind === "handed");
  assert.deepEqual(waiting.map((x: Said) => [x.id, x.handed.group.returned]), [["T0008", 2]], JSON.stringify(waiting));

  // ---- the third, and more of the second; a fact of the first result taken back, a word added to the task taken in
  await work(b, "T4", "Matrika Lhota 1852", ["--done", "Přečteno celé", "--next", "-"]);
  await work(b, "T8", "Matrika Lhota 1853", ["--done", "Oddací list", "--next", "-"]);
  const trade = treeOf(b).get<Person>("P0001")!.events.find((e) => e.value === "mlynář")!.id;
  const o = { cwd: b.root, tty: true };
  await b.w.ok(["event", "retract", trade, "--reason", "jiný Vojtěch"], o);
  await b.w.ok(["note", "add", "T1", "Kniha 3 chybí"], o);
  const more = await ok(b.get("handover/return/preview?tasks=T0004,T0008"));
  assert.deepEqual([more.n, more.prev.n, more.sincePrev.sources, more.sincePrev.removed], [2, 1, 2, 1], JSON.stringify(more.sincePrev));
  const two = await sent(a, b, [{ id: "T0004", done: true }, { id: "T0008", done: true }]);
  const next = await planOf(a, two.file);
  assert.deepEqual([next.before.n, next.tasks.map((x: Said) => [x.id, x.state, x.done, x.told])], [1, [["T0001", "done", true, true], ["T0004", "handed", true, undefined], ["T0008", "handed", true, undefined]]]);
  assert.deepEqual(by(next.new, (x) => x.title), [["Matrika Lhota 1852", ["T0004"]], ["Matrika Lhota 1853", ["T0008"]]]);
  assert.deepEqual(next.changes.map((x: Said) => [x.sort, x.field, x.reason, x.tasks]), [["back", "occupation", "jiný Vojtěch", ["T0001"]]]);
  assert.deepEqual(by(next.notes, (x) => x.text), [["Kniha 3 chybí", ["T0001"]], ["Přečteno celé", ["T0004"]], ["Oddací list", ["T0008"]]]);
  const second = await ok(a.sealed("accept", { ask: newAsk(), file: two.file, base: next.base, take: [next.changes[0].key] }));
  assert.deepEqual([states(a), second.undo], [["done", "done", "done"], true]);
  assert.deepEqual(held(a), { sources: [...half.sources, "Matrika Lhota 1852", "Matrika Lhota 1853"].sort(), facts: half.facts });
  // what was taken back there stays here, a note with the reason beside it: only the person takes a fact back
  assert.match(JSON.stringify(treeOf(a).get<Person>("P0001")!.notes), /jiný Vojtěch/u);
  assert.match(treeOf(a).get<Task>("T0001")!.notes.map((n) => n.text).join("\n"), /Kniha 3 chybí/u);

  // ---- undone: all of its tasks at once, whichever is asked about; the last result first
  for (const id of ["T0001", "T0008"]) {
    const see = await ok(a.get(`tasks/${id}/undo`));
    assert.deepEqual([see.can, see.tasks, see.counts.tasks, see.counts.dropped, see.result.seq], [true, IDS, 3, 0, 2], JSON.stringify(see));
  }
  assert.equal((await a.post("handover/undo", { ask: newAsk(), result: two.job.result })).status, 403);
  assert.equal((await a.sealed("undo", { ask: newAsk(), result: one.job.result })).status, 409);
  const undo = { ask: newAsk(), result: two.job.result };
  const back = await ok(a.sealed("undo", undo));
  assert.deepEqual(back.tasks.map((x: Said) => x.id), IDS);
  assert.deepEqual([back.undone.tasks, back.undone.dropped], [3, 0]);
  assert.deepEqual(await ok(a.sealed("undo", undo)), back);
  assert.deepEqual([held(a), states(a)], [half, ["done", "open", "waiting"]]);
  assert.doesNotMatch(treeOf(a).get<Task>("T0001")!.notes.map((n) => n.text).join("\n"), /Kniha 3 chybí/u);
  await ok(a.sealed("undo", { ask: newAsk(), result: one.job.result }));
  assert.deepEqual([held(a), states(a)], [was, ["waiting", "waiting", "waiting"]]);
  await a.w.ok(["check"]);
});

test("a whole line there; first back is a task that is not its first one, then nothing new, then the rest", opts, async (t) => {
  const line = ["T0001", "T0002", "T0003", "T0004"];
  const { a, b } = await opened(t, line, "line=G0001");
  const now = () => line.map((id) => treeOf(a).get<Task>(id)!.state);
  assert.deepEqual((await from(b)).map((x) => x.id), line);
  await work(b, "T2", "Matrika Lhota 1854", ["--done", "Nalezeno", "--next", "-"]);
  const one = await sent(a, b, [{ id: "T0002", done: true }]);
  const plan = await planOf(a, one.file);
  assert.deepEqual([plan.tasks.map((x: Said) => x.id), by(plan.new, (x) => x.title)], [["T0002"], [["Matrika Lhota 1854", ["T0002"]]]]);
  const got = await ok(a.sealed("accept", { ask: newAsk(), file: one.file, base: plan.base, take: [] }));
  assert.deepEqual([got.tasks, now()], [[{ id: "T0002", state: "done" }], ["waiting", "done", "waiting", "waiting"]]);
  // the same again: nothing to return, no file
  const none = await b.sealed("return", { ask: newAsk(), tasks: [{ id: "T0002", done: true }] });
  assert.deepEqual([none.status, none.json.code], [409, "handover.nothing"], JSON.stringify(none.json));
  const two = await sent(a, b, line.filter((id) => id !== "T0002").map((id) => ({ id, done: false, left: `Zbývá ${id}.` })));
  const rest = await planOf(a, two.file);
  assert.deepEqual(rest.tasks.map((x: Said) => [x.id, x.state, x.done, !!x.told]), [["T0001", "handed", false, false], ["T0002", "done", true, true], ["T0003", "handed", false, false], ["T0004", "handed", false, false]]);
  await ok(a.sealed("accept", { ask: newAsk(), file: two.file, base: rest.base, take: [] }));
  assert.deepEqual(now(), ["open", "done", "open", "open"]);
  for (const id of ["T0001", "T0003"]) assert.match(treeOf(a).get<Task>(id)!.notes.map((n) => n.text).join("\n"), new RegExp(`Zbývá ${id}`, "u"));
});
