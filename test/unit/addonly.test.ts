// "Only add" (spec 173 V6, core/addonly.ts): what the work of the person's instruction writes never takes from what the
// research had before it. Here: a child's relation to a family once known stays (to both partners, or to one), a child
// added with its relation goes; an old record merged into a new one is refused as the merge it is, with the way to
// merge right. Made-up names only (Lhoták, Lhota).

import { test } from "node:test";
import assert from "node:assert/strict";
import { takesAway, type AddOnly } from "../../src/core/addonly.ts";
import type { AnyRecord, ChildLink, Family, Person } from "../../src/core/model.ts";

const guard: AddOnly = { task: "T0002", since: "2026-12-06T10:00:00.000Z" };
const OLD = "2026-01-01T00:00:00.000Z";

const family = (children: ChildLink[], created = OLD): Family =>
  ({ id: "F0002", type: "family", created, updated: created, partners: ["P0001", "P0002"], children, events: [], notes: [] }) as unknown as Family;

const person = (over: Partial<Person> = {}): Person =>
  ({ id: "P0002", type: "person", created: OLD, updated: OLD, sex: "M", names: [{ given: "Václav", surname: "Lhoták" }], events: [], notes: [], ...over }) as unknown as Person;

const code = (prev: AnyRecord | undefined, next: AnyRecord) => takesAway(prev, next, guard)?.code;

test("only add: the relation of a child of before to the family, or to one partner of it, is not changed", () => {
  const before = family([{ person: "P0003", relation: "birth" }]);
  // to both partners: refused, said which child and what to do instead
  const both = takesAway(before, family([{ person: "P0003", relation: "adopted" }]), guard);
  assert.equal(both?.code, "task.add-only");
  assert.match(both!.message, /the relation of the child P0003 of F0002/u);
  assert.match(both!.hint ?? "", /strom hypothesis add/u);
  // to one partner (family edit --child … --parent … --relation …): refused too
  assert.equal(code(before, family([{ person: "P0003", relation: "birth", relations: { P0001: "step" } }])), "task.add-only");
  // a relation to one partner of before changed, or taken off back to the other: refused
  const own = family([{ person: "P0003", relation: "birth", relations: { P0002: "step" } }]);
  assert.equal(code(own, family([{ person: "P0003", relation: "birth" }])), "task.add-only");
  assert.equal(code(own, family([{ person: "P0003", relation: "birth", relations: { P0002: "foster" } }])), "task.add-only");
  // written the other way with the same meaning: no change
  assert.equal(code(own, family([{ person: "P0003", relation: "step", relations: { P0001: "birth" } }])), undefined);
});

test("only add: a child added with its relation goes, an unknown relation made known goes, a family of the instruction's own is its to change", () => {
  const before = family([{ person: "P0003", relation: "birth" }]);
  assert.equal(code(before, family([{ person: "P0003", relation: "birth" }, { person: "P0009", relation: "adopted" }])), undefined, "a new child with its relation");
  assert.equal(code(family([{ person: "P0003", relation: "unknown" }]), family([{ person: "P0003", relation: "birth" }])), undefined, "unknown made known");
  const mine = family([{ person: "P0003", relation: "birth" }], "2026-12-06T10:05:00.000Z");
  assert.equal(code(mine, family([{ person: "P0003", relation: "adopted" }], mine.created)), undefined);
});

test("only add: an old person merged into a new one is refused as a merge, with the way the other way round", () => {
  const before = person();
  // a merge retracts the record merged away too: said as the merge, never as a record taken back
  const merged = person({ mergedInto: "P0005", retracted: { at: "2026-12-06T10:06:00.000Z", reason: "merged into P0005" } } as Partial<Person>);
  const e = takesAway(before, merged, guard);
  assert.equal(e?.code, "task.add-only");
  assert.match(e!.message, /the record merged away of P0002/u);
  assert.match(e!.hint ?? "", /merge the other way.*strom person merge <old> <new>/u);
  // retracted alone: the record taken back
  const back = takesAway(before, person({ retracted: { at: "2026-12-06T10:06:00.000Z", reason: "omyl" } } as Partial<Person>), guard);
  assert.match(back!.message, /the whole record taken back of P0002/u);
});
