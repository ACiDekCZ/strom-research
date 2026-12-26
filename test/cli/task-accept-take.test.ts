// What waits for a decision in the result of a task, decided by the person (spec 201 U5b): what they say yes to is
// written, what they say no to is not offered again, and what they gave themselves is never written over — it becomes a
// conflict. Nothing is ever deleted by it, nothing comes twice. Made-up names only (Lhoták, Lhota).

import { test } from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { hasGit } from "../helpers.ts";
import { AT, event, person, source, task, type Raw } from "./task-cut.helpers.ts";
import { offered, short, type Offer, type Offered } from "./task-accept.helpers.ts";
import { RECORD_TYPES, type AnyRecord, type Conflict, type Event, type Person, type RecordType, type Task } from "../../src/core/model.ts";
import type { PlanSort, TaskPlan } from "../../src/core/taskplan.ts";
import { theirsIn } from "../../src/core/tasknumbers.ts";
import { Tree } from "../../src/core/tree.ts";

const opts = { skip: !hasGit };
const list = (r: Raw, name: string): Raw[] => r[name] as Raw[];
const of = (r: Raw, kind: string): Raw => list(r, "events").find((e) => e.kind === kind)!;
const now = (x: Offered): Tree => Tree.open(x.tree.root, x.w.env);
const fact = (t: Tree, id: string, kind = "BIRT"): Event => t.get<Person>(id)!.events.find((e) => e.kind === kind)!;
const results = (t: Tree) => t.get<Task>("T0001")!.handovers![0]!.results!;
/** The numbers of the items of these kinds, of these records. */
const n = (p: TaskPlan, sort: PlanSort, id?: string): number[] => p.items.filter((i) => i.sort === sort && (id === undefined || i.id === id)).map((i) => i.n);

const files = (x: Offered): string => {
  const at = path.join(x.tree.root, "data");
  const all = (fs.readdirSync(at, { recursive: true, withFileTypes: true }) as fs.Dirent[]).filter((d) => d.isFile()).map((d) => path.join(d.parentPath, d.name)).sort();
  return all.map((f) => `${f} ${crypto.createHash("sha256").update(fs.readFileSync(f)).digest("hex")}`).join("\n");
};
const untouched = (x: Offered, act: () => void): void => {
  const before = files(x);
  act();
  assert.equal(files(x), before);
};

/** Every record that is there, by its number: nothing of them goes by taking a result in. */
const alive = (t: Tree): string[] => (Object.keys(RECORD_TYPES) as RecordType[]).flatMap((k) => t.list<AnyRecord>(k).filter((r) => !r.retracted && !r.mergedInto).flatMap((r) => [r.id, ...((r as Person).events ?? []).filter((e) => !e.retracted).map((e) => e.id)]));

/** Taken in, and the research sound after it. */
async function sound(x: Offered): Promise<void> {
  const t = now(x);
  for (const k of Object.keys(RECORD_TYPES) as RecordType[]) for (const r of t.list<AnyRecord>(k)) if (r.type !== "task") assert.deepEqual(theirsIn(r), [], r.id);
  const v = await x.w.run(["verify"]);
  assert.equal(v.code, 0, v.out + v.err);
  const c = await x.w.run(["check", "--json"]);
  assert.deepEqual(c.json.findings.filter((f: any) => f.level === "error").map((f: any) => `${f.code} ${f.id ?? ""} ${f.message}`), []);
}

/** Of each kind that waits: a value nobody touched here, the user's own, one changed on both sides, one of an import, a task, one to take back. */
const work: Offer = {
  before: (r) => {
    Object.assign(of(r.P0003!, "BIRT"), { origin: { by: "user" } });
    Object.assign(of(r.P0005!, "BIRT"), { origin: { by: "import", source: "S0002" }, citations: [{ source: "S0002" }], place: undefined });
  },
  there: (r) => {
    r.S900001 = source("Křest", { recordset: "B0001", folio: "12", media: ["M0001"] });
    Object.assign(of(r.P0002!, "BIRT"), { date: "1821", citations: [{ source: "S900001" }] });
    of(r.P0003!, "BIRT").date = "1826";
    of(r.P0004!, "BIRT").date = "1791";
    of(r.P0005!, "BIRT").place = "Lhota";
    list(r.P0004!, "names")[0]!.given = "Šimon Jan";
    r.B0001!.callNumber = "N 12";
    r.T900001 = task(["P0002"], ["B0001"], { what: "Dohledat svatbu, viz S900001" });
  },
  here: (r) => {
    of(r.P0004!, "BIRT").date = "1789";
  },
  removed: [{ id: "E0006", of: "P0003", reason: "úmrtí jiné Doroty" } as never],
};

test("the user's own value is never written over, whatever is said yes to: it becomes a conflict they decide", opts, async () => {
  const x = await offered(work);
  try {
    const before = alive(now(x));
    const plan = x.plan();
    assert.equal(n(plan, "user").length, 1, short(plan).join("\n"));
    assert.equal(n(plan, "both").length, 1, short(plan).join("\n"));
    const r = x.accept({}, { take: "all" });
    const t = now(x);
    assert.equal(fact(t, "P0003").date, "1825");
    assert.deepEqual(fact(t, "P0003").origin, { by: "user" });
    assert.equal(fact(t, "P0004").date, "1789", "changed here since: not written over either");
    const open = t.list<Conflict>("conflict").filter((c) => c.state === "open");
    assert.deepEqual(open.map((c) => c.id).sort(), [...r.conflicts].sort());
    assert.deepEqual(open.map((c) => [c.subject[0], c.fact, c.proposal?.kind, c.edit?.date]).sort(), [["P0003", "BIRT", "user", "1826"], ["P0004", "BIRT", "import", "1791"]]);
    // nothing of this research is gone by it, what is proposed to be taken back neither
    for (const id of before) assert.ok(alive(t).includes(id), id);
    await sound(x);
    // decided the usual way
    const c = open.find((c) => c.subject[0] === "P0003")!;
    await x.w.ok(["conflict", "resolve", c.id, "--take", "research", "--reasoning", "zápis"], { tty: true });
    assert.equal(fact(now(x), "P0003").date, "1826");
    // and never offered again
    assert.deepEqual(x.plan({ seq: 2 }).items.map((i) => i.sort), ["back"]);
  } finally {
    x.w.cleanup();
  }
});

test("what is said yes to is written with its sources; an import's value too, kept to be put back; a task is among those of here", opts, async () => {
  const x = await offered(work);
  try {
    const r = x.accept({}, { take: "all" });
    const t = now(x);
    const ids = results(t)[0]!.ids!;
    const born = fact(t, "P0002");
    assert.deepEqual([born.date, born.citations.map((c) => c.source), born.origin], ["1821", [ids.S900001], undefined]);
    assert.equal(t.get<Person>("P0004")!.names[0]!.given, "Šimon Jan");
    assert.equal((t.get<AnyRecord>("B0001") as { callNumber?: string }).callNumber, "N 12");
    const imported = fact(t, "P0005");
    assert.deepEqual([imported.place, imported.origin], ["Lhota", undefined]);
    assert.ok(imported.was);
    const made = t.get<Task>(ids.T900001!)!;
    assert.deepEqual([made.state, made.what, made.subject], ["open", `Dohledat svatbu, viz ${ids.S900001}`, ["P0002"]]);
    assert.deepEqual([r.changes, r.filled], [3, 1]);
    await sound(x);
  } finally {
    x.w.cleanup();
  }
});

test("some by their numbers: only those; the rest is not offered by a later result till it says something else", opts, async () => {
  const x = await offered(work);
  try {
    const plan = x.plan();
    const born = plan.items.find((i) => i.sort === "change" && i.id === "P0002")!;
    x.accept({}, { take: [born.n] });
    let t = now(x);
    assert.equal(fact(t, "P0002").date, "1821");
    assert.equal(t.get<Person>("P0004")!.names[0]!.given, "Šimon");
    assert.equal(results(t)[0]!.ids!.T900001, undefined);
    // the same file shows them, a later result does not
    assert.ok(x.plan().items.some((i) => i.sort === "task"));
    assert.deepEqual(x.plan({ seq: 2 }).items, []);
    // another value of it is another question
    const other: Partial<Offer> = { seq: 2, there: (r) => (work.there(r), void (list(r.P0004!, "names")[0]!.given = "Šimon Petr")) };
    assert.deepEqual(x.plan(other).items.map((i) => [i.id, i.to]), [["P0004", "Šimon Petr"]]);
    // changed their mind: by the same file
    const again = x.plan();
    const name = again.items.find((i) => i.id === "P0004")!;
    x.accept({}, { take: [name.n] });
    t = now(x);
    assert.equal(t.get<Person>("P0004")!.names[0]!.given, "Šimon Jan");
    assert.ok(!results(t)[0]!.refused!.some((k) => k.startsWith("P0004")));
  } finally {
    x.w.cleanup();
  }
});

test("nothing said of it: it waits, and a later result offers it too; none of it: it does not", opts, async () => {
  const x = await offered(work);
  try {
    x.accept();
    const later = x.plan({ seq: 2 });
    assert.ok(later.items.length >= 4, short(later).join("\n"));
    assert.ok(later.items.every((i) => i.before));
    assert.equal(fact(now(x), "P0002").date, "1820");
    x.accept({}, { take: "none" });
    assert.equal(fact(now(x), "P0002").date, "1820");
    assert.deepEqual(x.plan({ seq: 2 }).items, []);
  } finally {
    x.w.cleanup();
  }
});

test("a number that is none, of another plan, a person joined by a yes: refused, not a byte written", opts, async () => {
  const x = await offered(work);
  try {
    untouched(x, () => {
      assert.throws(() => x.accept({}, { take: [99] }), { code: "task.accept-number" });
      assert.throws(() => x.accept({}, { same: [1] }), { code: "task.accept-number" });
    });
    const { hash } = x.plan();
    x.write((r) => void (of(r.P0004!, "BIRT").date = "1788"));
    untouched(x, () => assert.equal(x.accept({}, { plan: hash, take: "all" }).changed, true));
  } finally {
    x.w.cleanup();
  }
});

test("taken twice: nothing comes twice, not a conflict, a note, a source of a fact nor a task", opts, async () => {
  const x = await offered(work);
  try {
    x.accept({}, { take: "all" });
    const count = (t: Tree) => [t.list("conflict").length, t.list("task").length, t.get<Person>("P0003")!.notes.length, fact(t, "P0002").citations.length, t.list("source").length];
    const before = count(now(x));
    x.accept({}, { take: "all" });
    assert.deepEqual(count(now(x)), before);
    x.accept({ seq: 2 }, { take: "all" });
    assert.deepEqual(count(now(x)), before);
    await sound(x);
  } finally {
    x.w.cleanup();
  }
});

test("a commit that cannot be made leaves nothing of what was said yes to", opts, async () => {
  const x = await offered(work);
  try {
    untouched(x, () => assert.throws(() => x.accept({}, { take: "all", commit: () => { throw new Error("no commit"); } }), /no commit/u));
  } finally {
    x.w.cleanup();
  }
});

test("one's own computer: a change and a task are written straight; what both changed is a conflict, nothing is taken back", opts, async () => {
  const x = await offered({ ...work, to: "own" });
  try {
    const r = x.accept();
    const t = now(x);
    assert.equal(fact(t, "P0002").date, "1821");
    assert.ok(results(t)[0]!.ids!.T900001);
    assert.equal(fact(t, "P0004").date, "1789");
    assert.equal(r.conflicts.length, 2);
    assert.ok(!t.get<Person>("P0003")!.events.some((e) => e.retracted));
    await sound(x);
  } finally {
    x.w.cleanup();
  }
});
