// The result of several tasks handed over as one file, taken in (spec 201 U7): one plan said by its tasks and one yes,
// what they share once; the next result of the same file brings only what came since; undone as a whole. Made-up names.

import { test } from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { spawn } from "node:child_process";
import { hasGit } from "../helpers.ts";
import { standingOf } from "../../src/core/acceptundo.ts";
import { handedValues } from "../../src/core/handedfrom.ts";
import { resultsLeft } from "../../src/core/handleft.ts";
import type { Person, Session, Task } from "../../src/core/model.ts";
import { openResult } from "../../src/core/taskresultin.ts";
import { tasksOf, type TaskPlan } from "../../src/core/taskplan.ts";
import { changed } from "./task-open.helpers.ts";
import { two, worked, type Two } from "./task-two.helpers.ts";

const opts = { skip: !hasGit };
const IDS = ["T0001", "T0004", "T0008"];
const tty = { tty: true };

const task = (x: Two, id: string): Task => x.tree().get<Task>(id)!;
const states = (x: Two): string[] => IDS.map((id) => task(x, id).state);
const planOf = async (x: Two, file: string): Promise<TaskPlan> => (await x.w.ok(["task", "accept", file, "--plan", "--json"], tty)).json;
const accept = (x: Two, file: string, ...more: string[]) => x.w.ok(["task", "accept", file, "--yes", ...more], tty);
/** What the research holds of the evidence, whatever its numbers: nothing twice. */
const held = (x: Two): { sources: string[]; facts: string[] } => ({
  sources: x.tree().list("source").filter((s) => !s.retracted).map((s) => (s as { title: string }).title).sort(),
  facts: x.tree().list<Person>("person").flatMap((p) => p.events.map((e) => `${p.id} ${e.kind} ${e.value ?? e.date ?? ""}`)).sort(),
});

/** Two of three done and back, one of them with a fact, and both a word on the same person. */
async function firstBack(x: Two): Promise<string> {
  const o = { cwd: x.small, tty: true };
  const s1 = await worked(x, "T1", "Matrika Lhota 1850", ["--done", "Křest nalezen", "--next", "-"], [["event", "add", "P1", "OCCU", "--value", "mlynář", "--cite", "$S"]]);
  await worked(x, "T4", "Matrika Lhota 1851", ["--continue", "--summary", "Zatím nic", "--next", "listy 5–9"], [["event", "add", "P1", "RESI", "--date", "1849", "--cite", s1]]);
  const file = path.join(x.there.dir, "1.zip");
  await x.there.ok(["task", "return", "T1", "T4", "--left", "T4: listy 5–9", "--out", file], o);
  return file;
}
/** The third done, more of the second: the next result holds all three. */
async function thenBack(x: Two): Promise<string> {
  const o = { cwd: x.small, tty: true };
  await worked(x, "T4", "Matrika Lhota 1852", ["--done", "Přečteno celé", "--next", "-"]);
  await worked(x, "T8", "Matrika Lhota 1853", ["--done", "Oddací list", "--next", "-"]);
  const file = path.join(x.there.dir, "2.zip");
  await x.there.ok(["task", "return", "--out", file], o);
  return file;
}

test("two of three taken in with one yes, then the third: said by tasks, only what came since, nothing twice; undone whole", opts, async (t) => {
  const x = await two(t, false, undefined, IDS);
  const was = held(x);
  const one = await firstBack(x);

  const plan = await planOf(x, one);
  assert.deepEqual(plan.tasks!.map((a) => [a.id, a.finished, a.summary, a.left, a.told]), [["T0001", true, "Křest nalezen", "-", undefined], ["T0004", false, "Zatím nic", "listy 5–9", undefined]]);
  // each fact of one person is of the task it was found for; the person of both
  assert.deepEqual(plan.facts.map((f) => [f.fact.kind, tasksOf(plan, f)]), [["OCCU", ["T0001"]], ["RESI", ["T0004"]]]);
  assert.deepEqual(tasksOf(plan, { id: "P0001" }), ["T0001", "T0004"]);
  const said = (await x.w.ok(["task", "accept", one, "--plan"], tty)).out;
  assert.ok(said.indexOf("— T0001") < said.indexOf("— T0004"), said);
  assert.equal(said.split("Matrika Lhota 1850").length > 1, true, said);
  assert.equal(said.match(/^ +.*: 1 .*Matrika Lhota 1850/gmu)?.length, 1, said);
  // an agent takes nothing in
  assert.equal((await x.w.run(["task", "accept", one, "--yes"], { env: { CLAUDECODE: "1" } })).code, 4);

  const done = (await accept(x, one, "--json")).json;
  assert.deepEqual(done.tasks, [{ id: "T0001", state: "done" }, { id: "T0004", state: "back" }]);
  assert.deepEqual(states(x), ["done", "open", "waiting"]);
  assert.match(task(x, "T0004").notes.map((n) => n.text).join("\n"), /listy 5–9/u);
  assert.doesNotMatch(task(x, "T0001").notes.map((n) => n.text).join("\n"), /listy 5–9/u);
  const s = x.tree().get<Session>(done.session)!;
  assert.deepEqual([s.task, s.from!.tasks], ["T0001", ["T0001", "T0004"]]);
  const after = held(x);
  assert.deepEqual(after.sources.filter((a) => !was.sources.includes(a)), ["Matrika Lhota 1850", "Matrika Lhota 1851"]);
  // whom a value came from says whose of the tasks it is
  const v = handedValues(x.tree())!;
  const titled = (n: string) => x.tree().list("source").find((a) => (a as { title: string }).title === n)!.id;
  assert.equal(v.record(titled("Matrika Lhota 1851"))!.task, "T0004");
  assert.equal(v.fact(x.tree().get<Person>("P0001")!.events.find((e) => e.kind === "RESI")!)!.task, "T0004");
  // the same again: nothing
  await accept(x, one);
  assert.deepEqual(held(x), after);

  const both = await thenBack(x);
  const next = await planOf(x, both);
  assert.deepEqual(next.tasks!.map((a) => [a.id, !!a.told]), [["T0001", true], ["T0004", false], ["T0008", false]]);
  assert.equal(next.since!.seq, 1);
  assert.deepEqual(next.fresh.filter((r) => r.type === "source").map((r) => (r as { title: string }).title).sort(), ["Matrika Lhota 1852", "Matrika Lhota 1853"]);
  assert.equal(next.facts.length, 0);
  await accept(x, both);
  assert.deepEqual(states(x), ["done", "done", "done"]);
  assert.deepEqual(held(x), { sources: [...after.sources, "Matrika Lhota 1852", "Matrika Lhota 1853"].sort(), facts: after.facts });
  // the first one after it: nothing back, nothing twice
  const last = held(x);
  const older = await x.w.run(["task", "accept", one, "--yes", "--json"], tty);
  assert.deepEqual(held(x), last);
  assert.deepEqual(states(x), ["done", "done", "done"]);
  assert.ok(older.code === 0 || older.json.code === "task.accept-older", older.out + older.err);

  // undone by any of its tasks: the last one, whole
  const see = await x.w.ok(["task", "undo", "T0001"], tty);
  assert.match(see.out, /T0001, T0004, T0008/u);
  await x.w.ok(["task", "undo", "T0001", "--yes"], tty);
  assert.deepEqual(states(x), ["done", "open", "waiting"]);
  assert.deepEqual(held(x), after);
  await x.w.ok(["task", "undo", "T0004", "--yes"], tty);
  assert.deepEqual(states(x), ["waiting", "waiting", "waiting"]);
  assert.deepEqual(held(x), was);
  assert.equal(standingOf(x.tree(), task(x, "T0001")), undefined);
  // and taken in once more, the later one first and alone
  await accept(x, both);
  assert.deepEqual(states(x), ["done", "done", "done"]);
  assert.deepEqual(held(x), last);
  await x.w.ok(["check"]);
});

test("what waits for a decision is said once, whichever task is looked at", opts, async (t) => {
  const x = await two(t, false, undefined, IDS);
  await x.there.ok(["person", "edit", "P1", "--sex", "F", "--reason", "podle zápisu"], { cwd: x.small, tty: true });
  const file = await firstBack(x);
  const plan = await planOf(x, file);
  assert.ok(plan.items.length);
  await accept(x, file);
  const left = resultsLeft(x.tree());
  assert.deepEqual(left.map((a) => [a.task, a.tasks]), [["T0001", ["T0001", "T0004"]]]);
});

test("a result of tasks that did not go with the file is refused whole; one at work here waits", opts, async (t) => {
  const x = await two(t, false, undefined, IDS);
  const file = await firstBack(x);
  const before = held(x);
  const refused = async (change: (m: Record<string, any>) => void, code = "task.accept-bad"): Promise<void> => {
    const bad = changed(path.join(x.there.dir, "bad.zip"), file, (p) => change(p.manifest as Record<string, any>));
    const r = await x.w.run(["task", "accept", bad, "--yes", "--json"], tty);
    assert.notEqual(r.code, 0);
    assert.equal(r.json.code, code, r.out + r.err);
    assert.deepEqual(held(x), before);
    assert.deepEqual(states(x), ["waiting", "waiting", "waiting"]);
  };
  const swap = (m: Record<string, any>, from: string, to: string) => {
    m.tasks = m.tasks.map((a: { id: string }) => (a.id === from ? { ...a, id: to } : a));
    m.of = Object.fromEntries(Object.entries(m.of as Record<string, string[]>).map(([k, v]) => [k, v.map((id) => (id === from ? to : id))]));
  };
  // another task of this research, one that is none
  await refused((m) => swap(m, "T0004", "T0002"));
  await refused((m) => swap(m, "T0004", "T0999"));
  // another of them said to be the one that keeps it
  await refused((m) => { m.task = "T0004"; });
  // taken back meanwhile, one of the two: its finds come, its state stays
  await x.w.ok(["task", "hand", "T0004", "--back", "--yes"], tty);
  const plan = await planOf(x, file);
  assert.deepEqual(plan.tasks!.map((a) => a.meanwhile), [undefined, "back"]);
  const now = task(x, "T0004").state;
  await accept(x, file);
  assert.deepEqual([task(x, "T0001").state, task(x, "T0004").state], ["done", now]);
  assert.ok(openResult(file).manifest.tasks);
});

const url = (rel: string): string => JSON.stringify(new URL(rel, import.meta.url).href);

/** The result taken in by a process of its own, killed before its `at`-th file is put in place; "commit": before it is saved in git. */
async function cut(x: Two, file: string, at: number | "commit"): Promise<boolean> {
  const code = `
    import fs from "node:fs";
    import { syncBuiltinESMExports } from "node:module";
    const { Tree } = await import(${url("../../src/core/tree.ts")});
    const { acceptResult } = await import(${url("../../src/core/taskaccept.ts")});
    const { wentOut } = await import(${url("../../src/core/taskbase.ts")});
    const { handedOver, openResult } = await import(${url("../../src/core/taskresultin.ts")});
    const real = fs.renameSync;
    const at = ${JSON.stringify(at)};
    let n = 0;
    const end = () => { fs.writeSync(1, "killed"); process.kill(process.pid, "SIGKILL"); };
    const tree = Tree.open(process.cwd(), process.env);
    const f = openResult(${JSON.stringify(file)});
    const read = (t) => { const h = handedOver(t, f.manifest, []); const base = wentOut(t, h, f.manifest); return { h, base, r: f.take(h.audience, base.records) }; };
    read(tree);
    fs.renameSync = (a, b) => { if (++n === at) end(); return real(a, b); };
    syncBuiltinESMExports();
    acceptResult(tree, { manifest: f.manifest, read, shared: ${JSON.stringify(path.join(x.w.dir, "shared"))}, commit: () => { if (at === "commit") end(); tree.commit("taken in"); } });`;
  const child = spawn(process.execPath, ["--input-type=module", "-e", code], { cwd: x.w.cwd, env: { ...process.env, ...x.w.env } as NodeJS.ProcessEnv, stdio: ["ignore", "pipe", "pipe"] });
  let [out, err] = ["", ""];
  child.stdout.setEncoding("utf8").on("data", (d: string) => (out += d));
  child.stderr.setEncoding("utf8").on("data", (d: string) => (err += d));
  const status = await new Promise<number | null>((done, fail) => child.on("error", fail).on("close", done));
  assert.ok(out !== "" || status === 0, err);
  return out !== "";
}

test("killed as it writes the result: all of the tasks taken in or none, and the same file goes again", opts, async (t) => {
  const x = await two(t, false, undefined, IDS);
  const file = await firstBack(x);
  const before = held(x);
  let whole = 0;
  for (const at of [1, 2, 4, 6, 8, "commit"] as const) {
    assert.ok(await cut(x, file, at), `${at}: not killed`);
    // the next command finds all or nothing
    await x.w.ok(["verify"]);
    const all = task(x, "T0001").state === "done";
    assert.deepEqual(states(x), all ? ["done", "open", "waiting"] : ["waiting", "waiting", "waiting"], String(at));
    if (!all) assert.deepEqual(held(x), before, String(at));
    if (all) {
      whole++;
      break;
    }
  }
  assert.equal(whole, 1);
  await accept(x, file);
  assert.deepEqual(states(x), ["done", "open", "waiting"]);
  assert.deepEqual(held(x).sources.filter((a) => a.startsWith("Matrika Lhota 185")), ["Matrika Lhota 1850", "Matrika Lhota 1851"]);
  // brought to its end: it can be undone, all of it
  await x.w.ok(["task", "undo", "T0004", "--yes"], tty);
  assert.deepEqual(states(x), ["waiting", "waiting", "waiting"]);
  assert.deepEqual(held(x), before);
});
