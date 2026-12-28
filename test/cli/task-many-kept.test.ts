// Several tasks handed over as one file (spec 201 U7): the kept package and result (test/fixtures/task-pack/tasks/)
// are read by every later strom and what is written now has their shape; a whole line there and back in parts, and one
// task alone written as it always was. Made-up names only (Lhoták, Lhota).

import { test, type TestContext } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { hasGit, World } from "../helpers.ts";
import type { Person, Task } from "../../src/core/model.ts";
import { Tree } from "../../src/core/tree.ts";
import { FORMAT_1, partsOf } from "./task-open.helpers.ts";
import { task } from "./task-cut.helpers.ts";
import { two, worked, type Two } from "./task-two.helpers.ts";

const opts = { skip: !hasGit };
const tty = { tty: true };
const KEPT = path.join(FORMAT_1, "..", "tasks");
const MAKE = process.env.STROM_MAKE_TASK_PACK === "1";

/** The shape of a value: every path in it with what stands there; the items of a list as one, a record's ID as such. */
function shapeOf(v: unknown, at = ""): string[] {
  if (Array.isArray(v)) return [`${at}[]`, ...v.flatMap((i) => shapeOf(i, `${at}[]`))];
  if (v && typeof v === "object") return Object.entries(v).flatMap(([k, i]) => shapeOf(i, `${at}.${k.replace(/^[A-Z]\d{4,}$/u, "<id>")}`));
  return [`${at}: ${typeof v}`];
}
const shape = (file: string) => {
  const p = partsOf(file);
  return {
    files: [...new Set([...p.files.keys()].map((f) => f.replace(/[0-9a-f]{64}/u, "<sha256>").replace(/^texts\/.*$/u, "texts/<path>")))].sort(),
    manifest: [...new Set(shapeOf(p.manifest))].sort(),
  };
};
const taskOf = (x: Two, id: string): Task => x.tree().get<Task>(id)!;

/** Three tasks there, two of them back: one done with a fact, one not. */
async function part(t: TestContext): Promise<{ x: Two; pack: string; result: string }> {
  const x = await two(t, false, undefined, ["T0001", "T0004", "T0008"]);
  const o = { cwd: x.small, tty: true };
  await worked(x, "T1", "Matrika Lhota 1850", ["--done", "Křest nalezen", "--next", "-"], [["event", "add", "P1", "OCCU", "--value", "mlynář", "--cite", "$S"]]);
  await worked(x, "T4", "Matrika Lhota 1851", ["--continue", "--summary", "Zatím nic", "--next", "listy 5–9"]);
  const result = path.join(x.there.dir, "1.zip");
  await x.there.ok(["task", "return", "T1", "T4", "--left", "T4: listy 5–9", "--out", result], o);
  return { x, pack: path.join(x.w.dir, "úkol.zip"), result };
}

test("what is written of several tasks has the shape of the kept package and result", opts, async (t) => {
  const { pack, result } = await part(t);
  for (const [name, file] of [["person.zip", pack], ["result-person.zip", result]] as const) {
    const kept = path.join(KEPT, name);
    // made anew only before the first beta that writes them (test/fixtures/task-pack/README.md)
    if (MAKE) {
      fs.mkdirSync(KEPT, { recursive: true });
      fs.copyFileSync(file, kept);
    }
    assert.deepEqual(shape(file), shape(kept), `${name}: the shape changed`);
    assert.deepEqual([partsOf(kept).manifest.format, partsOf(kept).manifest.needs], [1, ["tasks"]]);
  }
});

test("the kept package opens: one research, its three tasks in the queue", opts, async (t) => {
  const there = new World();
  t.after(() => there.cleanup());
  await there.withTree("Zkušební rodina");
  await there.ok(["unpack", path.join(KEPT, "person.zip")], { answers: ["a"] });
  const trees = path.dirname(there.treeDir("x"));
  const small = path.join(trees, fs.readdirSync(trees).find((n) => n.startsWith("T0001 "))!);
  const tasks = Tree.open(small, there.env).list<Task>("task").filter((a) => a.state === "open").map((a) => a.id);
  assert.deepEqual(tasks, ["T0001", "T0004", "T0008"]);
});

test("a whole line: back in two parts, each taken in, both undone; nothing twice, nothing left behind", opts, async (t) => {
  const x = await two(t, true, (r) => {
    r.T0001!.research = "G0001";
    r.T0004!.research = "G0001";
    r.T0010 = task(["P0002"], ["B0001"], { what: "Křest Matěje", research: "G0001" });
  }, ["G0001"]);
  const o = { cwd: x.small, tty: true };
  const line = x.tree().list<Task>("task").filter((a) => a.handed).map((a) => a.id);
  assert.ok(["T0001", "T0004", "T0010"].every((id) => line.includes(id)), line.join(" "));
  const states = () => line.map((id) => taskOf(x, id).state);
  const jobs = () => x.tree().get<Person>("P0001")!.events.filter((e) => e.kind === "OCCU").length;
  const [was, wereJobs] = [states(), jobs()];
  await worked(x, "T1", "Matrika Lhota 1850", ["--done", "Křest nalezen", "--next", "-"], [["event", "add", "P1", "OCCU", "--value", "mlynář", "--cite", "$S"]]);
  await worked(x, "T4", "Matrika Lhota 1851", ["--done", "Přečteno", "--next", "-"]);
  const [one, both] = ["1.zip", "2.zip"].map((n) => path.join(x.there.dir, n)) as [string, string];
  await x.there.ok(["task", "return", "T1", "T4", "--out", one], o);
  await x.w.ok(["task", "accept", one, "--yes"], tty);
  assert.deepEqual([taskOf(x, "T0001").state, taskOf(x, "T0004").state, taskOf(x, "T0010").state, jobs()], ["done", "done", "waiting", wereJobs + 1]);
  assert.match((await x.w.ok(["task", "list", "--handed"])).out, new RegExp(`${line.length} tasks in one file .* returned 2 of ${line.length} · last result`, "u"));
  const rest = line.filter((id) => id !== "T0001" && id !== "T0004");
  for (const id of rest) await worked(x, id, `Matrika ${id}`, ["--done", "Hotovo", "--next", "-"]);
  await x.there.ok(["task", "return", "--out", both], o);
  await x.w.ok(["task", "accept", both, "--yes"], tty);
  assert.deepEqual([...new Set(states())], ["done"]);
  assert.equal(jobs(), wereJobs + 1);
  assert.equal((await x.w.ok(["task", "list", "--handed"])).out.trim(), "no task is handed over");
  await x.w.ok(["task", "undo", rest[0]!, "--yes"], tty);
  await x.w.ok(["task", "undo", "T0001", "--yes"], tty);
  assert.deepEqual([states(), jobs()], [was, wereJobs]);
  await x.w.ok(["check"]);
});

test("one task alone: nothing of several in its package nor in what is listed", opts, async (t) => {
  const x = await two(t, false);
  const m = partsOf(path.join(x.w.dir, "úkol.zip")).manifest;
  assert.deepEqual([m.needs, m.tasks, taskOf(x, "T0001").handovers![0]!.tasks], [[], undefined, undefined]);
  assert.match((await x.w.ok(["task", "list", "--handed"])).out, /^T0001 → Karel Ukázkový · since \S+ · no result yet$/mu);
  // a person asked for by nothing: said, never a crash
  const none = await x.w.run(["person", "show", "", "--json"]);
  assert.deepEqual([none.code, none.json.code], [2, "person.no-match"]);
});
