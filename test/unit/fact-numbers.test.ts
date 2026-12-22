// The number of a fact (E…) is one in the whole research (K079). Unlike a record's, no file says it is taken: a strom
// ended while it wrote its counters (killed, the power gone, another program holding the file) left the counter behind,
// and the next fact got the number of one there already. Now a number is given above the highest one of every person and
// family, found once per lock; a write that would give two facts one number is refused, one that has the two already
// goes on; numbers another process gave meanwhile are never taken back with a failed command. Made-up names only.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { World, hasGit } from "../helpers.ts";
import { Tree } from "../../src/core/tree.ts";
import { addEvent, addFamily, addPerson, citeEvent, findEventOwner, mergePersons } from "../../src/core/actions.ts";
import type { AnyRecord, Family, Person } from "../../src/core/model.ts";

const opts = { skip: !hasGit };

function research(fn: (tree: Tree, w: World) => void): void {
  const w = new World();
  try {
    fn(Tree.create(path.join(w.dir, "Lhotákovi"), "Lhotákovi", "cs", w.env), w);
  } finally {
    w.cleanup();
  }
}
const countersOf = (tree: Tree) => path.join(tree.root, "data", "_counters.json");
const setCounters = (tree: Tree, change: (c: Record<string, number>) => void) => {
  const c = JSON.parse(fs.readFileSync(countersOf(tree), "utf8")) as Record<string, number>;
  change(c);
  fs.writeFileSync(countersOf(tree), JSON.stringify(c));
};
const op = (id: string) => ({ op: "event.edit", targets: [id], summary: "test" });
/** Two people and their family, each person's birth (E0001, E0002); all in the research. */
const couple = (tree: Tree) => {
  const a = addPerson(tree, { name: "Josef /Lhoták/", sex: "M", born: "1812" } as never);
  const b = addPerson(tree, { name: "Anna /Prouzalová/", sex: "F", born: "1815" } as never);
  const f = addFamily(tree, { partners: [a.id, b.id], children: [] } as never);
  return { a, b, f };
};
/** What an older strom left: the family's marriage with the number of the first person's birth, written past the check. */
const shareNumber = (tree: Tree, f: string, id = "E0001") => {
  const file = tree.recordPath("family", f);
  const rec = JSON.parse(fs.readFileSync(file, "utf8")) as Family;
  rec.events.push({ id, kind: "MARR", date: "1835", status: "lead", citations: [] } as never);
  fs.writeFileSync(file, JSON.stringify(rec, null, 2));
  tree.reread();
};

test("a counter behind the facts: the next fact is numbered above the highest one of the people and the families", opts, () =>
  research((tree) => {
    const { a, f } = couple(tree);
    assert.equal(addEvent(tree, f.id, { kind: "MARR", date: "1835" } as never).event.id, "E0003");
    setCounters(tree, (c) => (c.E = 1));
    assert.equal(tree.peekId("E"), "E0004", "said as it will be given");
    assert.equal(addEvent(tree, a.id, { kind: "OCCU", value: "tkadlec" } as never).event.id, "E0004", "above the family's fact");
    assert.equal(addEvent(tree, a.id, { kind: "RESI", place: "Lhota" } as never).event.id, "E0005");
    assert.equal(JSON.parse(fs.readFileSync(countersOf(tree), "utf8")).E, 5, "the counter healed");
    setCounters(tree, (c) => delete c.E);
    assert.equal(addEvent(tree, a.id, { kind: "RELI", value: "katolík" } as never).event.id, "E0006");
    setCounters(tree, (c) => (c.E = 40));
    assert.equal(addEvent(tree, a.id, { kind: "EDUC", value: "škola" } as never).event.id, "E0041", "a counter ahead holds");
  }),
);

test("the highest number is found once per lock, never again for each fact", opts, () =>
  research((tree) => {
    const { a } = couple(tree);
    const list = tree.list.bind(tree);
    let read = 0;
    tree.withTreeLock(() => {
      tree.allocate("E");
      tree.list = ((t: never) => (read++, list(t))) as never;
      for (let i = 0; i < 50; i++) {
        const id = tree.allocate("E");
        const p = tree.get<Person>(a.id)!;
        tree.put({ ...p, events: [...p.events, { id, kind: "RESI", place: `Lhota ${i}`, status: "lead", citations: [] }] } as never, op(a.id));
      }
      tree.list = list;
    });
    assert.equal(read, 0);
    assert.equal(tree.get<Person>(a.id)!.events.length, 51);
  }),
);

test("a write that would give two facts one number is refused; a dry run says the same", opts, () =>
  research((tree) => {
    const { a, b, f } = couple(tree);
    const taken = { id: "E0001", kind: "MARR", date: "1835", status: "lead", citations: [] };
    const refused = (fn: () => void) => assert.throws(() => tree.withTreeLock(fn), (e: { code?: string; message: string }) => e.code === "event.number-taken" && /two facts would have the number E0001/u.test(e.message));
    const fam = () => tree.get<Family>(f.id)!;
    refused(() => tree.put({ ...fam(), events: [taken] } as never, op(f.id)));
    refused(() => tree.putMany([{ ...fam(), events: [taken] } as never], [], op(f.id)));
    const p = tree.get<Person>(b.id)!;
    refused(() => tree.put({ ...p, events: [...p.events, taken] } as never, op(b.id)));
    // twice in one record; a record changed in place before it is written
    const q = tree.get<Person>(a.id)!;
    refused(() => tree.put({ ...q, events: [...q.events, taken] } as never, op(a.id)));
    refused(() => {
      const rec = tree.get<Family>(f.id)!;
      rec.events.push(taken as never);
      tree.put(rec, op(f.id));
    });
    tree.reread();
    tree.dryRun = true;
    refused(() => tree.put({ ...fam(), events: [taken] } as never, op(f.id)));
    tree.dryRun = false;
    assert.deepEqual(fam().events, [], "nothing written");
    // a fact moved from one record to another in one write is no second one
    tree.withTreeLock(() => {
      const from = tree.get<Person>(a.id)!;
      const to = tree.get<Person>(b.id)!;
      tree.putMany([{ ...to, events: [...to.events, ...from.events] }, { ...from, events: [] }] as AnyRecord[], [], op(b.id));
    });
    assert.equal(findEventOwner(tree, "E0001").owner.id, b.id);
  }),
);

test("two people merged keep the numbers of their facts", opts, () =>
  research((tree) => {
    const a = addPerson(tree, { name: "Josef /Lhoták/", sex: "M", born: "1812" } as never);
    const b = addPerson(tree, { name: "Josef /Lhoták/", sex: "M", died: "1880" } as never);
    mergePersons(tree, a.id, b.id, "one person");
    assert.deepEqual(tree.get<Person>(a.id)!.events.map((e) => e.id), ["E0001", "E0002"]);
    assert.equal(findEventOwner(tree, "E0002").owner.id, a.id);
  }),
);

test("a research with two facts of one number goes on: other writes pass, the number itself is refused with both named", opts, () =>
  research((tree) => {
    const { a, b, f } = couple(tree);
    shareNumber(tree, f.id);
    // the records that share it are written as before, a new fact beside them gets its own number
    assert.equal(addEvent(tree, a.id, { kind: "OCCU", value: "tkadlec" } as never).event.id, "E0003");
    assert.equal(addEvent(tree, f.id, { kind: "RESI", place: "Lhota" } as never).event.id, "E0004");
    assert.equal(addEvent(tree, b.id, { kind: "OCCU", value: "přadlena" } as never).event.id, "E0005");
    tree.withTreeLock(() => tree.put({ ...tree.get<Family>(f.id)!, updated: "2026-01-01T00:00:00.000Z" } as never, op(f.id)));
    for (const fn of [() => findEventOwner(tree, "e0001"), () => citeEvent(tree, "E0001", { source: "S0001" })])
      assert.throws(fn, (e: { code?: string; message: string; hint?: string }) => e.code === "event.shared-number" && e.message.includes(`${a.id} BIRT 1812 and ${f.id} MARR 1835`) && /strom fixes show fact-numbers/u.test(e.hint ?? ""));
    // a third one is refused all the same
    assert.throws(
      () => tree.withTreeLock(() => tree.put({ ...tree.get<Person>(b.id)!, events: [{ id: "E0001", kind: "DEAT", status: "lead", citations: [] }] } as never, op(b.id))),
      (e: { code?: string }) => e.code === "event.number-taken",
    );
  }),
);

test("a failed command that let the lock go keeps the numbers another process gave meanwhile", opts, () =>
  research((tree, w) => {
    const { a, b } = couple(tree);
    tree.commit("the couple");
    tree.settle();
    // strom fetch and the like: a part under the lock, the lock let go, another part
    tree.withTreeLock(() => tree.allocate("T"));
    const other = Tree.open(tree.root, w.env);
    assert.equal(addEvent(other, b.id, { kind: "OCCU", value: "přadlena" } as never).event.id, "E0003");
    other.commit("another process");
    const left = fs.readFileSync(countersOf(tree), "utf8");
    tree.withTreeLock(() => tree.rollback());
    assert.equal(fs.readFileSync(countersOf(tree), "utf8"), left, "as the other process left them");
    // the same with another part of its own after it
    tree.withTreeLock(() => tree.allocate("T"));
    assert.equal(addEvent(other, b.id, { kind: "RELI", value: "katolička" } as never).event.id, "E0004");
    other.commit("another process");
    tree.withTreeLock(() => tree.allocate("T"));
    tree.withTreeLock(() => tree.rollback());
    assert.equal(JSON.parse(fs.readFileSync(countersOf(tree), "utf8")).E, 4);
    assert.equal(addEvent(tree, a.id, { kind: "OCCU", value: "tkadlec" } as never).event.id, "E0005");
    // nobody else wrote: taken back whole, nothing left of the command
    tree.commit("the occupation");
    tree.settle();
    const before = fs.readFileSync(countersOf(tree), "utf8");
    tree.withTreeLock(() => tree.allocate("T"));
    tree.withTreeLock(() => tree.rollback());
    assert.equal(fs.readFileSync(countersOf(tree), "utf8"), before);
  }),
);
