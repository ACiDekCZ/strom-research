// Every field of a fact, a name, a person and a couple changed by itself in the result of a task (spec 201 K3.2): what
// is said yes to is written as the result has it — over the value before and where nothing stood, from somebody else and
// from one's own computer, with the first result and with the next one — and no later result offers it again. Made-up
// names only (Lhoták, Lhota).

import { test } from "node:test";
import assert from "node:assert/strict";
import { hasGit } from "../helpers.ts";
import { AT, image, source, type Raw } from "./task-cut.helpers.ts";
import { fact, filled, list, now, of, offered, short, sound, type Offer } from "./task-accept.helpers.ts";
import type { AnyRecord, Person } from "../../src/core/model.ts";

const opts = { skip: !hasGit };
const born = (r: Record<string, Raw>): Raw => of(r.P0002!, "BIRT");
const name = (r: Record<string, Raw>): Raw => list(r.P0002!, "names")[0]!;
const witness = (person: string, role: string): Raw[] => [{ person, role }];
const note = (text: string): Raw[] => [{ at: AT, by: "user", text }];

/** Where a field is, and three values of it: before, by the first result, by the second. */
interface Row { of: string; in: (r: Record<string, Raw>) => Raw; field: string; values: [unknown, unknown, unknown]; empty?: false }
const event = (field: string, ...values: Row["values"]): Row => ({ of: "fact", in: born, field, values });
const ROWS: Row[] = [
  event("date", "1820", "1821", "1822"),
  event("place", "Lhota", "Jinde", "Zkušební okres"),
  event("value", "první", "druhá", "třetí"),
  event("note", "Slovo.", "Jiné slovo.", "Třetí slovo."),
  event("cause", "horečka", "souchotiny", "stáří"),
  event("age", "20y", "21y", "22y"),
  event("house", "12", "13", "14"),
  event("participants", witness("P0012", "witness"), witness("P0012", "godparent"), witness("P0004", "godparent")),
  { of: "name", in: name, field: "given", values: ["Matěj", "Matouš", "Matyáš"], empty: false },
  { of: "name", in: name, field: "surname", values: ["Lhoták", "Lhotský", "Lhotka"], empty: false },
  { of: "name", in: name, field: "suffix", values: ["starší", "mladší", "prostřední"] },
  { of: "person", in: (r) => r.P0002!, field: "notes", values: [note("Kovář."), note("Kovář ve Lhotě."), note("Sedlák.")], empty: false },
  { of: "person", in: (r) => r.P0002!, field: "sex", values: ["M", "F", "U"], empty: false },
  { of: "couple", in: (r) => r.F0002!, field: "union", values: ["married", "unmarried", "unknown"] },
  { of: "couple", in: (r) => r.F0001!, field: "partners", values: [["P0002", "P0003"], ["P0012", "P0003"], ["P0004", "P0003"]], empty: false },
  { of: "child", in: (r) => list(r.F0001!, "children")[0]!, field: "relation", values: ["birth", "adopted", "foster"], empty: false },
];
/** What went is what it says, whoever says it: the texts of the notes, whoever took them in. */
const said = (field: string, v: unknown): unknown => (field === "notes" ? (v as Raw[] | undefined)?.map((n) => n.text) : field === "partners" ? [...(v as string[])].sort() : v);

for (const to of ["other", "own"] as const)
  for (const [i, row] of ROWS.entries())
    test(`${row.of} ${row.field}, ${to === "own" ? "one's own computer" : "somebody else"}: written as the result has it, once`, opts, async () => {
      for (const from of row.empty === false ? [row.values[0]] : [row.values[0], undefined]) {
        const [, first, second] = row.values;
        const put = (r: Record<string, Raw>, v: unknown): void => void (row.in(r)[row.field] = structuredClone(v));
        const x = await offered({ to, before: (r) => put(r, from), there: (r) => put(r, first) });
        const what = `${row.field} ${JSON.stringify(from)} [${i}]`;
        const read = (): unknown => {
          const t = now(x);
          const all = Object.fromEntries(["P0002", "F0001", "F0002"].map((id) => [id, t.get<AnyRecord>(id) as unknown as Raw]));
          return said(row.field, row.in(all)[row.field]);
        };
        try {
          x.accept({}, { take: "all" });
          // a note or a participant of before is offered to be taken back, never taken back by itself
          const has = (v: unknown): void => (Array.isArray(v) && row.field !== "partners" ? assert.ok((read() as unknown[]).some((y) => JSON.stringify(y) === JSON.stringify((said(row.field, v) as unknown[])[0])), `${what}: ${JSON.stringify(read())}`) : assert.deepEqual(read(), said(row.field, v), what));
          has(first);
          const quiet = (more: Partial<Offer>): void => {
            const p = x.plan(more);
            assert.deepEqual([short(p).filter((s) => !/^\d+ back /u.test(s)), filled(p)], [[], []], what);
          };
          quiet({});
          quiet({ seq: 2 });
          // and another value of a later result is written over the one of the first
          const next: Partial<Offer> = { seq: 2, there: (r) => put(r, second) };
          x.accept(next, { take: "all" });
          has(second);
          quiet({ ...next, seq: 3 });
          await sound(x);
        } finally {
          x.w.cleanup();
        }
      }
    });

const CITED = [{ source: "S0001", information: "primary" }];
/** How sure a fact is: alone, on the record cited here already or on one that comes with it. */
test("how sure a fact is, changed alone: as the result has it, up and down, never lowered in silence", opts, async () => {
  for (const to of ["other", "own"] as const)
    for (const [from, first, second] of [["possible", "probable", "proven"], ["lead", "probable", "possible"], ["probable", "proven", "possible"], ["proven", "probable", "possible"], ["proven", "possible", "probable"], ["possible", "lead", "disproven"]]) {
      const x = await offered({ to, before: (r) => Object.assign(born(r), { status: from, citations: CITED }), there: (r) => void (born(r).status = first) });
      const what = `${to} ${from} → ${first} → ${second}`;
      try {
        assert.deepEqual(short(x.plan()), [`1 change P0002 events.status ${fact(now(x), "P0002").id} ${from} → ${first}`]);
        const r = x.accept({}, { take: "all" });
        assert.deepEqual([r.changes, r.left, fact(now(x), "P0002").status], [1, 0, first], what);
        assert.deepEqual([short(x.plan()), short(x.plan({ seq: 2 }))], [[], []], what);
        const next: Partial<Offer> = { seq: 2, there: (r) => void (born(r).status = second) };
        x.accept(next, { take: "all" });
        assert.equal(fact(now(x), "P0002").status, second, what);
        assert.deepEqual(short(x.plan({ ...next, seq: 3 })), [], what);
        await sound(x);
      } finally {
        x.w.cleanup();
      }
    }
});

test("how sure a fact is with the record that says it, and how sure a name is: as the result has it", opts, async () => {
  const x = await offered({
    before: (r) => void (name(r).citations = CITED, name(r).status = "probable"),
    there: (r) => {
      r.S900001 = source("Křest Matěje", { recordset: "B0001", folio: "12", media: ["M0001"] });
      Object.assign(born(r), { status: "proven", citations: [{ source: "S900001" }] });
      name(r).status = "proven";
    },
  });
  try {
    x.accept({}, { take: "all" });
    const t = now(x);
    assert.deepEqual([fact(t, "P0002").status, fact(t, "P0002").citations.length, (t.get<AnyRecord>("P0002") as unknown as { names: Raw[] }).names[0]!.status], ["proven", 1, "proven"]);
    assert.deepEqual([short(x.plan({ seq: 2 })), filled(x.plan({ seq: 2 }))], [[], []]);
    await sound(x);
  } finally {
    x.w.cleanup();
  }
});

test("another value of a proven fact or name without a scan of its source: a lead from another person, said in the plan; as it is with a scan, from the own computer, with no other value", opts, async () => {
  const before = (r: Record<string, Raw>) => {
    Object.assign(born(r), { status: "proven", citations: CITED });
    Object.assign(name(r), { status: "proven", citations: CITED });
  };
  const there = (media: string[] | undefined, value = true) => (r: Record<string, Raw>) => {
    if (media) r.M900001 = image("nový sken", { recordset: "B0001", image: 7 });
    r.S900001 = source("Opis křtu", { form: "derivative", ...(media ? { media } : {}) });
    Object.assign(born(r), { ...(value ? { date: "1821" } : {}), citations: [{ source: "S900001" }] });
    Object.assign(name(r), { ...(value ? { surname: "Lhotský" } : {}), citations: [{ source: "S900001" }] });
  };
  for (const [to, media, status] of [["other", undefined, "lead"], ["other", ["M900001"], "proven"], ["own", undefined, "proven"]] as const) {
    const x = await offered({ to, before, there: there(media && [...media]) });
    const e = fact(now(x), "P0002").id;
    const lead = status === "lead" ? { from: "proven", to: "lead" } : undefined;
    // the record of before is proposed to be taken back, an item of its own
    const changes = (more?: Partial<Offer>) => x.plan(more).items.filter((i) => i.sort !== "back");
    const p = x.plan();
    assert.deepEqual(changes().map((i) => [i.sort, i.field, i.to, i.status]), [["change", "names.surname", "Lhotský", lead], ["change", "events.date", "1821", lead]], to);
    assert.deepEqual(p.lowered.map((l) => [l.id, l.fact, l.from]), lead ? [["P0002", e, "proven"], ["P0002", undefined, "proven"]] : []);
    x.accept({}, { take: "all" });
    const t = now(x);
    assert.deepEqual([fact(t, "P0002").date, fact(t, "P0002").status], ["1821", status], to);
    assert.equal(t.get<Person>("P0002")!.names[0]!.surname, "Lhotský");
    // what a record cited makes of a name is said by core/namestatus.ts
    if (lead) assert.equal(t.get<Person>("P0002")!.names[0]!.status, "lead");
    // the same said again is nothing new; with a scan later it is proven again
    assert.deepEqual([changes(), changes({ seq: 2 }).filter((i) => i.fact)], [[], []], to);
    if (lead) {
      const scanned = { seq: 2, there: there(["M900001"]) };
      assert.deepEqual(changes(scanned).filter((i) => i.fact).map((i) => [i.field, i.from, i.to]), [["events.status", "lead", "proven"]]);
    }
  }
  // another record of the same value lowers nothing
  const same = await offered({ before, there: there(undefined, false) });
  assert.deepEqual([same.plan().items.filter((i) => i.sort === "change"), same.plan().lowered], [[], []]);
});

test("a fact that has no source at all is still no proven one: taken back here and put in again, it is a lead", opts, async () => {
  const x = await offered({
    before: (r) => Object.assign(born(r), { status: "proven", citations: CITED }),
    there: (r) => Object.assign(born(r), { date: "1821", citations: [] }) && void (born(r).status = "possible"),
    here: (r) => void (born(r).retracted = { at: AT, by: "user", reason: "omyl" }),
  });
  try {
    x.accept({}, { take: "all" });
    const again = (now(x).get<AnyRecord>("P0002") as unknown as { events: Raw[] }).events.filter((e) => e.kind === "BIRT" && !e.retracted);
    assert.deepEqual(again.map((e) => [e.date, e.status]), [["1821", "possible"]]);
  } finally {
    x.w.cleanup();
  }
});
