// The next result of a task handed over (spec 201 U7b): what was taken back there since the one before — a fact or a
// record that one brought, a value put back as it had gone — is said to whoever took the first one in, never only
// missing; a result after it still says it. The same of several tasks in one file. Made-up names only (Lhoták, Lhota).

import { test, type TestContext } from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { hasGit } from "../helpers.ts";
import type { AnyRecord, Person } from "../../src/core/model.ts";
import type { TaskPlan } from "../../src/core/taskplan.ts";
import { Tree } from "../../src/core/tree.ts";
import { two, worked, type Two } from "./task-two.helpers.ts";

const opts = { skip: !hasGit, timeout: 240_000 };
const tty = { tty: true };

const planOf = async (x: Two, file: string): Promise<TaskPlan> => (await x.w.ok(["task", "accept", file, "--plan", "--json"], tty)).json;
const said = (p: TaskPlan) => p.items.map((i) => [i.sort, i.id, i.field, i.reason ?? ""]);

async function later(t: TestContext, ids: string[]): Promise<void> {
  const x = await two(t, false, (r) => void (r.P0001 = { ...r.P0001!, sex: "M" }), ids);
  const o = { cwd: x.small, tty: true };
  const there = () => Tree.open(x.small, x.there.env);
  const out = async (name: string, ...more: string[]): Promise<string> => {
    const file = path.join(x.there.dir, `${name}.zip`);
    await x.there.ok(["task", "return", ...more, "--out", file], o);
    return file;
  };
  await worked(x, "T1", "Matrika Lhota 1850", ["--done", "Křest nalezen", "--next", "-"], [
    ["event", "add", "P1", "OCCU", "--value", "mlynář", "--cite", "$S"],
    ["person", "edit", "P1", "--sex", "F", "--reason", "podle zápisu"],
    ["person", "add", "Božena /Lhotáková/", "--sex", "F", "--cite", "$S"],
  ]);
  const one = await out("1", ...(ids.length > 1 ? ["T1"] : []));
  await x.w.ok(["task", "accept", one, "--yes", "--take", "1"], tty);
  const here = () => x.tree().get<Person>("P0001")!;
  assert.deepEqual([here().sex, here().events.some((e) => e.value === "mlynář")], ["F", true]);
  const bozena = x.tree().list<Person>("person").find((p) => p.names[0]!.given === "Božena")!.id;

  // there: the fact and the person taken back, the sex as it had gone
  const trade = there().get<Person>("P0001")!.events.find((e) => e.value === "mlynář")!.id;
  const hers = there().list<Person>("person").find((p) => p.names[0]!.given === "Božena")!.id;
  await x.there.ok(["event", "retract", trade, "--reason", "jiný Vojtěch"], o);
  await x.there.ok(["person", "retract", hers, "--reason", "jiná osoba"], o);
  await x.there.ok(["person", "edit", "P1", "--sex", "M", "--reason", "omyl"], o);
  for (const name of ["2", "3"]) {
    // (the third says it too: whoever did not take the second one in learns it all the same)
    // — and a word added to the task when it was done and taken in is a find like any other
    if (name === "3") await x.there.ok(["note", "add", "T1", "Kniha 3 chybí od roku 1851"], o);
    const p = await planOf(x, await out(name, ...(ids.length > 1 ? ["T1"] : [])));
    const all = said(p);
    assert.ok(all.some(([sort, id, field, why]) => sort === "back" && id === "P0001" && field === "events" && why === "jiný Vojtěch"), `${name}: the fact ${JSON.stringify(all)}`);
    assert.ok(all.some(([sort, id, , why]) => sort === "back" && id === bozena && why === "jiná osoba"), `${name}: the person ${JSON.stringify(all)}`);
    assert.ok(p.items.some((i) => i.id === "P0001" && i.field === "sex" && i.to === "M"), `${name}: the sex ${JSON.stringify(all)}`);
    if (name === "3") assert.match(JSON.stringify([p.work.notes, p.tasks?.map((k) => k.notes)]), /Kniha 3 chybí/u);
  }
  assert.equal((x.tree().get<AnyRecord>(bozena) as Person).retracted, undefined);
}

test("what the first result brought and was taken back there since is said in the next ones", opts, (t) => later(t, ["T0001"]));
test("the same of one of several tasks in one file", opts, (t) => later(t, ["T0001", "T0004"]));
