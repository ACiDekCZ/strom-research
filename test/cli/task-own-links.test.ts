// A task whose records say who wrote, corrected, proved or took back what is in them — a session, which never goes with a
// task (spec 201 U1): handed over by the real commands to the person's own computer and to another person, alone and with
// other tasks, opened, worked on, returned and taken in. Nothing refused, nothing changed that nobody changed. Made-up names.

import { test } from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { hasGit } from "../helpers.ts";
import { FIELDS, type Table } from "../../src/core/handfields.ts";
import { RECORD_TYPES, type AnyRecord, type Person, type RecordType } from "../../src/core/model.ts";
import type { TaskPlan } from "../../src/core/taskplan.ts";
import { SESSION, wholeRecords } from "../whole-records.ts";
import type { Raw } from "./task-cut.helpers.ts";
import { two, worked } from "./task-two.helpers.ts";

const opts = { skip: !hasGit, timeout: 240_000 };
const tty = { tty: true };

/** What goes to the own computer whole, put in a record of the research as strom wrote it. */
function filled(to: Raw, from: Raw, table: Table): void {
  for (const [k, rule] of Object.entries(table)) {
    if (from[k] === undefined || k === "sensitive" || k === "retracted") continue; // (a fact taken back is another case)
    if (rule === "V" || k === "retractedNotes") to[k] = structuredClone(from[k]);
    else if (typeof rule === "object" && Array.isArray(to[k]) && Array.isArray(from[k]) && typeof from[k][0] === "object") for (const x of to[k] as Raw[]) filled(x, from[k][0] as Raw, rule);
    else if (typeof rule === "object" && k === "notes") to[k] = structuredClone(from[k]);
  }
}
function marked(r: Record<string, Raw>): void {
  for (const x of wholeRecords() as unknown as (Raw & { id: string; type: RecordType })[]) {
    const prefix = RECORD_TYPES[x.type].prefix;
    for (const [id, to] of Object.entries(r)) if (id.startsWith(prefix)) filled(to, x, FIELDS[x.type] as Table);
  }
}

for (const own of [true, false]) {
  for (const ids of [["T0001"], ["T0001", "T0004", "T0008"]]) {
    test(`${own ? "the own computer" : "another person"}, ${ids.length} of them: there and back, and only what was done there is new`, opts, async (t) => {
      const x = await two(t, own, marked, ids);
      const all = (): Map<string, AnyRecord> => new Map((Object.keys(RECORD_TYPES) as RecordType[]).flatMap((k) => x.tree().list<AnyRecord>(k)).map((r) => [r.id, structuredClone(r)]));
      const before = all();
      assert.ok(JSON.stringify(before.get("P0001")).includes(SESSION));
      const o = { cwd: x.small, tty: true };
      await worked(x, "T1", "Matrika Lhota 1850", ["--done", "Křest nalezen", "--next", "-"], [["event", "add", "P1", "OCCU", "--value", "mlynář", "--cite", "$S"], ["note", "add", "P2", "Kovář podle matriky."]]);
      const file = path.join(x.there.dir, "1.zip");
      await x.there.ok(["task", "return", "T1", "--out", file], o);

      const plan: TaskPlan = (await x.w.ok(["task", "accept", file, "--plan", "--json"], tty)).json;
      assert.deepEqual([plan.items.map((i) => `${i.sort} ${i.id} ${i.field}`), plan.added.map((i) => `${i.id} ${i.field}`)], [[], ["P0002 notes"]]);
      assert.deepEqual(plan.facts.map((f) => `${f.id} ${f.fact.kind} ${f.fact.value}`), ["P0001 OCCU mlynář"]);
      await x.w.ok(["task", "accept", file, "--yes"], tty);

      // who wrote each thing here is who it was
      const now = all();
      const same = (r: AnyRecord | undefined): unknown => ({ ...r, updated: "", rev: 0 });
      for (const [id, r] of before) if (r.type !== "task" && !["P0001", "P0002"].includes(id)) assert.deepEqual(same(now.get(id)), same(r), id);
      const p = now.get("P0001") as Person;
      assert.deepEqual(same({ ...p, events: p.events.filter((e) => e.value !== "mlynář") }), same(before.get("P0001")));
      const q = now.get("P0002") as Person;
      assert.equal(q.notes.length, (before.get("P0002") as Person).notes.length + 1);
      assert.deepEqual(same({ ...q, notes: q.notes.slice(0, -1) }), same(before.get("P0002")));
    });
  }
}
