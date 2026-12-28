// Two facts of a kind edited in the Strom app: each stays the fact its number says (`2 _STROM_EID`), whatever its day or
// place is made to be — a day taken off, changed, both at once, exchanged, made the other's, a place added, one of two
// alike deleted — by the first send of a window and by a later one; and put back, all is as before, nothing asked (1223
// H1–H6). And a fact added there beside such an edit (no number: the app's own) is one more, never taken for the one
// that says or said the same, never the deleted one edited (1223 G1–G5). Every kind there may be more of, without a
// source and with one. Made-up names only.

import assert from "node:assert/strict";
import { test } from "node:test";
import { World, hasGit } from "../helpers.ts";
import type { Person } from "../../src/core/model.ts";
import { ASKS, PERSON, doubledFacts, given, inRecord, lostFacts, on, open, send, random, waits, without, withoutPerson } from "./sync-delete-matrix.helpers.ts";

const opts = { skip: !hasGit };
const KINDS: [string, string[], string[]][] = [
  ["BURI", [], []],
  ["OCCU", ["--value", "kovář"], ["--value", "kovář"]],
  ["RESI", ["--place", "Lhota", "--house", "14"], ["--place", "Lhota", "--house", "15"]],
  ["MILI", ["--place", "Lhota"], ["--place", "Dolní Lhota"]],
  ["CHRA", ["--place", "Lhota"], ["--place", "Dolní Lhota"]],
  ["EDUC", ["--value", "obecná škola"], ["--value", "obecná škola"]],
];
interface Who { id: string; kind: string; cited: boolean; one: string; two: string }

/**
 * People with two facts of a kind each (1850, 1861): each kind without a source and with one. `kept`: one more person with
 * a dated fact of each kind, never edited — a file in which every fact of a kind came without its day is no sure edit of
 * the person's (asked about, B091: sync-edit-holds), one in which some kept theirs is.
 */
async function world(same = false, kept = false): Promise<{ w: World; who: Who[] }> {
  const w = new World();
  const who = await w.ready(`world ${same} ${kept}`, async () => {
    await w.withTree("Lhotákovi");
    await w.ok(["source", "add", "Zápis ve Lhotě", "--kind", "death", "--transcript", "Zapsáno."], PERSON);
    await w.ok(["source", "add", "Zápis v Dolní Lhotě", "--kind", "death", "--transcript", "Zapsáno."], PERSON);
    const who: Who[] = [];
    let e = 0;
    const no = (n: number, p: string) => `${p}${String(n).padStart(4, "0")}`;
    for (const cited of [false, true])
      for (const [kind, a, b] of KINDS) {
        const id = no(who.length + 1, "P");
        await w.ok(["person", "add", `Matouš${who.length} /Lhoták/`, "--sex", "M"], PERSON);
        const from = (s: string) => (cited ? ["--cite", s, "--status", "probable"] : []);
        await w.ok(["event", "add", id, kind, "--date", "1850", ...a, ...from("S1")], PERSON);
        await w.ok(["event", "add", id, kind, "--date", same ? "1850" : "1861", ...(same ? a : b), ...from("S2")], PERSON);
        who.push({ id, kind, cited, one: no(++e, "E"), two: no(++e, "E") });
      }
    if (kept) {
      await w.ok(["person", "add", "Matěj /Lhotecký/", "--sex", "M"], PERSON);
      for (const [i, [kind, a]] of KINDS.entries()) await w.ok(["event", "add", no(who.length + 1, "P"), kind, "--date", `${1870 + i}`, ...a], PERSON);
    }
    return who;
  });
  return { w, who };
}
type Fact = { id: string; date: string; place: string; value: string; house: string; sources: string };
const facts = (w: World, id: string): Fact[] =>
  open(w).get<Person>(id)!.events.filter((e) => !e.retracted).map((e) => ({ id: e.id, date: e.date ?? "", place: e.place ?? "", value: e.value ?? "", house: e.house ?? "", sources: e.citations.map((c) => c.source).filter((s) => s < "S0003").join() }));
/** Facts as lines in no order. */
const lines = (all: Fact[]) => all.map((f) => JSON.stringify(f)).sort().join("\n");
const asked = (w: World) => waits(w).map((x) => x.edit?.event ?? x.gone?.ref ?? "?").sort();
const fact = (t: string, id: string, eid: string, edit: (f: string) => string) =>
  inRecord(t, id, (r) => r.split(/\n(?=1 )/u).flatMap((f) => (f.includes(`\n2 _STROM_EID ${eid}`) ? [edit(f)].filter(Boolean) : [f])).join("\n"));
const day = (d: string) => (f: string) => (d ? f.replace(/\n2 DATE [^\n]*/u, `\n2 DATE ${d}`) : without(f, /^2 DATE/u));

/** What an edit makes of the two facts: their days, or a fact gone (null); undefined — as it was. */
interface Edit { one?: string | null; two?: string | null; place?: boolean; same?: boolean }
const EDITS: [string, Edit][] = [
  ["the first's day taken off", { one: "" }],
  ["the second's day taken off (H1)", { two: "" }],
  ["both days taken off (H1)", { one: "", two: "" }],
  ["the second's day changed", { two: "1899" }],
  ["both days changed (H3)", { one: "1870", two: "1899" }],
  ["the days exchanged (H3)", { one: "1861", two: "1850" }],
  ["the second given the first's day (H5)", { two: "1850" }],
  ["the first given the second's day, the second another (H2)", { one: "1861", two: "1899" }],
  ["a place given to the second (H6)", { place: true }],
  ["one of two alike deleted (H4)", { two: null, same: true }],
  ["two alike both deleted (H4)", { one: null, two: null, same: true }],
];

for (const [what, edit] of EDITS)
  for (const first of [true, false])
    test(`two facts of a kind, ${what}: ${first ? "the first send" : "a later send"}`, opts, async () => {
      const { w, who } = await world(edit.same, edit.one === "" && edit.two === "");
      try {
        const text = given(w);
        const before = new Map(who.map((x) => [x.id, facts(w, x.id)]));
        const start = first ? undefined : (await send(w, text)).intake;
        let changed = text;
        for (const x of who) {
          for (const [eid, d] of [[x.one, edit.one], [x.two, edit.two]] as const) if (d !== undefined) changed = fact(changed, x.id, eid, d === null ? () => "" : day(d));
          if (edit.place && !["RESI", "MILI", "CHRA"].includes(x.kind)) changed = fact(changed, x.id, x.two, (f) => `${f}\n2 PLAC Horní Lhota`);
        }
        assert.notEqual(changed, text);
        const a = await send(w, start ? on(changed, start) : changed);
        const waiting = asked(w);
        const off: string[] = [];
        for (const x of who) {
          const was = before.get(x.id)!;
          const want = (f: Fact, d: string | null | undefined): Fact | undefined => (d === null ? undefined : { ...f, date: d ?? f.date, place: edit.place && f.id === x.two ? f.place || "Horní Lhota" : f.place });
          const wanted = [want(was[0]!, edit.one), want(was[1]!, edit.two)].filter((f) => !!f);
          const now = facts(w, x.id);
          // a record's fact deleted is asked about, each of its own number, and stays; its day edited: the person's fact in
          // its place, of no source of the record's (B091); what only adds to it is taken in
          const [change1, change2] = [edit.one !== undefined, edit.two !== undefined];
          // (a deletion by the first send of a window is always asked about)
          if (x.cited && !edit.place && !edit.same) {
            const [one, two] = [change1, change2].map((c, i) => (c ? { ...wanted[i]!, id: "", sources: "" } : wanted[i]!));
            const got = now.map((f) => (f.id === x.one || f.id === x.two ? f : { ...f, id: "" }));
            if (lines(got) !== lines([one!, two!])) off.push(`${x.kind} cited: ${JSON.stringify(now)}`);
            if (waiting.some((q) => q === x.one || q === x.two)) off.push(`${x.kind} cited: asked about`);
          } else if ((x.cited && !edit.place) || (first && edit.same)) {
            if (JSON.stringify(now) !== JSON.stringify(was)) off.push(`${x.kind} asked, not taken: ${JSON.stringify(now)}`);
            const asks = [...(change1 ? [x.one] : []), ...(change2 ? [x.two] : [])];
            const got = waiting.filter((q) => q === x.one || q === x.two);
            if (got.join() !== asks.join()) off.push(`${x.kind}${x.cited ? " cited" : ""} asks ${got.join()}, not ${asks.join()}`);
          } else if (JSON.stringify(now) !== JSON.stringify(wanted)) off.push(`${x.kind}${x.cited ? " cited" : ""}: ${JSON.stringify(now)}`);
        }
        assert.deepEqual(off, [], "each edit at its own fact");
        assert.deepEqual((await send(w, on(changed, a.intake))).changes.map((c: any) => [c.kind, c.person, c.was?.id]), [], "sent again, nothing new");
        await send(w, on(text, a.intake));
        assert.deepEqual(who.filter((x) => JSON.stringify(facts(w, x.id)) !== JSON.stringify(before.get(x.id))).map((x) => [x.kind, x.cited, facts(w, x.id)]), [], "put back, all as before");
        assert.deepEqual(asked(w), [], "put back, nothing waits");
        assert.deepEqual((await send(w, given(w))).changes, [], "a window opened anew changes nothing");
      } finally {
        w.cleanup();
      }
    });

for (const both of [false, true])
  test(`two alike but for the note, ${both ? "one of two equal notes deleted" : "the note moved to the other"}: each note stays its own event's`, opts, async () => {
    const w = new World();
    try {
      await w.withTree("Lhotákovi");
      await w.ok(["person", "add", "Matouš /Lhoták/", "--sex", "M"], PERSON);
      await w.ok(["event", "add", "P0001", "EDUC", "--date", "1850", "--note", "Podle zápisu."], PERSON);
      await w.ok(["event", "add", "P0001", "EDUC", "--date", "1850", ...(both ? ["--note", "Podle zápisu."] : [])], PERSON);
      const notes = () => open(w).get<Person>("P0001")!.events.map((e) => e.note ?? "");
      const [text, before] = [given(w), notes()];
      const start = (await send(w, text)).intake;
      let changed = fact(text, "P0001", "E0001", (f) => without(f, /^2 NOTE/u));
      if (!both) changed = fact(changed, "P0001", "E0002", (f) => `${f}\n2 NOTE Podle zápisu.`);
      assert.notEqual(changed, text);
      const a = await send(w, on(changed, start));
      assert.deepEqual(notes(), ["", "Podle zápisu."]);
      assert.deepEqual((await send(w, on(changed, a.intake))).changes, [], "sent again, nothing new");
      await send(w, on(text, a.intake));
      assert.deepEqual(notes(), before, "put back, all as before");
      assert.deepEqual((await send(w, given(w))).changes, [], "a window opened anew changes nothing");
    } finally {
      w.cleanup();
    }
  });

/**
 * A fact added in the app beside an edit of the two, in one send or after another: as the block of the file it is made
 * of says, without its number, its sources and strom's own lines.
 */
interface Added { one?: string | null; two?: string | null; of: 1 | 2; day: string; bare?: boolean }
const ADDED: [string, Added][] = [
  ["alone, saying what the first says", { of: 1, day: "1850" }],
  ["with the day the first had, the first's day changed (G1)", { one: "1899", of: 1, day: "1850" }],
  ["with the day the second had, the second's day changed (G1)", { two: "1899", of: 2, day: "1861" }],
  ["with the day the first had, the first's day taken off (G2)", { one: "", of: 1, day: "1850" }],
  ["with another day, no value and no house, the second deleted (G3, G5)", { two: null, of: 2, day: "1890", bare: true }],
  ["with the first's day, the second deleted", { two: null, of: 1, day: "1850" }],
  ["with the first's day, the days exchanged", { one: "1861", two: "1850", of: 1, day: "1850" }],
];
const newFact = (t: string, x: Who, a: Added): string => {
  const its = t.split(/\n(?=[01] )/u).find((f) => f.includes(`\n2 _STROM_EID ${a.of === 1 ? x.one : x.two}`))!;
  // (each such line with the lines under it)
  const drop = (f: string, line: RegExp): string => (line.test(f) ? drop(without(f, line), line) : f);
  const block = drop(day(a.day)(its), a.bare ? /^2 (?:_STROM_|SOUR|NOTE|SHA|ADDR)/mu : /^2 (?:_STROM_|SOUR|NOTE|SHA|ADDR ?$)/mu);
  return a.bare && x.kind === "OCCU" ? block.replace(/^1 OCCU [^\n]*/u, "1 OCCU") : block;
};
const says = (f: Omit<Fact, "id" | "sources">) => [f.date, f.place, f.value, f.house].join("|");

for (const [what, a] of ADDED)
  for (const steps of ["in one send", "in one send, a later one", "the addition sent first", "the edit sent first"])
    for (const fields of steps === "in one send, a later one" && a.two !== null ? [true, false] : [true])
      test(`a fact added ${what}: ${steps}${fields ? "" : ", an app that does not say what its file carries"}`, opts, async () => {
        const { w, who } = await world();
        try {
          const text = fields ? given(w) : given(w).replace(/\n1 _STROM_FIELDS [^\n]*/u, "");
          const before = new Map(who.map((x) => [x.id, facts(w, x.id)]));
          const edit = (t: string) => who.reduce((t1, x) => ([[x.one, a.one], [x.two, a.two]] as const).reduce((t2, [eid, d]) => (d === undefined ? t2 : fact(t2, x.id, eid, d === null ? () => "" : day(d))), t1), t);
          const add = (t: string) => who.reduce((t1, x) => inRecord(t1, x.id, (r) => `${r}\n${newFact(text, x, a)}`), t);
          const all = edit(add(text));
          let start = steps === "in one send" ? undefined : (await send(w, text)).intake;
          if (steps === "the addition sent first") start = (await send(w, on(add(text), start!))).intake;
          if (steps === "the edit sent first") start = (await send(w, on(edit(text), start!))).intake;
          const sent = await send(w, start ? on(all, start) : all);
          const waiting = asked(w);
          const off: string[] = [];
          for (const x of who) {
            const was = before.get(x.id)!;
            const now = facts(w, x.id);
            const fresh = now.filter((f) => f.id !== x.one && f.id !== x.two);
            // a record's fact edited: the person's in its place under another number, of no source of the record's (B091)
            const inPlace = [a.one, a.two].map((d, i) => {
              if (!x.cited || typeof d !== "string") return undefined;
              const k = fresh.findIndex((f) => !f.sources && says(f) === says({ ...was[i]!, date: d }));
              if (k < 0) off.push(`${x.kind} cited, edited: ${JSON.stringify(now)}`);
              return k < 0 ? undefined : fresh.splice(k, 1)[0];
            });
            const mould = was[a.of - 1]!;
            const wanted = says({ date: a.day, place: mould.place, value: x.kind !== "OCCU" ? "" : a.bare ? "?" : mould.value, house: a.bare ? "" : mould.house });
            // the same as one of the two: that one, as it is after the edits (1223 I2); the edit in this very send may leave both
            const own = [a.one, a.two].flatMap((d, i) => (d === null ? [] : [says({ ...was[i]!, date: d ?? was[i]!.date })]));
            if (own.includes(says({ ...mould, date: a.day })) && !fresh.length) fresh.push({ ...mould, id: "", date: a.day, value: x.kind === "OCCU" ? mould.value : "" });
            // a person has one burial: another in the place of the deleted one is that one corrected — a record's kept
            // withdrawn with its source, the person's in its place of no source of its (B091)
            if (x.kind === "BURI" && a.two === null && !own.includes(wanted) && !steps.startsWith("the")) {
              const second = x.cited ? fresh.pop() : now.find((f) => f.id === x.two);
              if (fresh.length || !second || JSON.stringify(now[0]) !== JSON.stringify(was[0]) || second.date !== a.day || (x.cited && (!!second.sources || now.some((f) => f.id === x.two))) || waiting.includes(x.two))
                off.push(`BURI${x.cited ? " cited" : ""} in the place of the deleted: ${JSON.stringify(now)}`);
              const kept = open(w).get<Person>(x.id)!.events.find((e) => e.id === x.two)!;
              if (x.cited && JSON.stringify([!!kept.retracted, kept.date, kept.citations.map((c) => c.source)]) !== JSON.stringify([true, was[1]!.date, ["S0002"]]))
                off.push(`BURI cited, the record's not kept withdrawn with its source: ${JSON.stringify(kept)}`);
              continue;
            }
            // (only an occupation has its value in the file; of one added without it, not known which: "?")
            if (fresh.length !== 1 || says(fresh[0]!) !== wanted) off.push(`${x.kind}${x.cited ? " cited" : ""} added ${wanted}: ${JSON.stringify(now)}`);
            for (const [i, d] of [a.one, a.two].entries()) {
              const id = i ? x.two : x.one;
              const mine = now.find((f) => f.id === id);
              // a record's fact deleted, or a deletion by the first send: asked about under its own number, as it was till then, its sources too
              const asks = d === null && (x.cited || steps === "in one send");
              if (waiting.includes(id) !== asks) off.push(`${x.kind}${x.cited ? " cited" : ""} ${id} ${asks ? "not asked" : "asked"}`);
              const want = asks || d === undefined ? was[i] : d === null || inPlace[i] ? undefined : { ...was[i], date: d };
              if (JSON.stringify(mine) !== JSON.stringify(want)) off.push(`${x.kind}${x.cited ? " cited" : ""} ${id}: ${JSON.stringify(mine)}`);
            }
          }
          assert.deepEqual(off, []);
          assert.deepEqual((await send(w, on(all, sent.intake))).changes.map((c: any) => [c.kind, c.person, c.was?.id]), [], "sent again, nothing new");
          await send(w, on(text, sent.intake));
          const bare = (id: string) => facts(w, id).map(({ id: _id, ...f }) => JSON.stringify(f)).sort();
          assert.deepEqual(who.filter((x) => bare(x.id).join() !== before.get(x.id)!.map(({ id: _id, ...f }) => JSON.stringify(f)).sort().join()).map((x) => [x.kind, x.cited, facts(w, x.id)]), [], "put back, all as before");
          assert.deepEqual(asked(w), [], "put back, nothing waits");
          assert.deepEqual((await send(w, given(w))).changes, [], "a window opened anew changes nothing");
        } finally {
          w.cleanup();
        }
      });

test("an app that gives no numbers: a fact changed and another added with its old day, both are there", opts, async () => {
  const { w, who } = await world();
  try {
    const text = given(w);
    const plain = (t: string) => t.replace(/\n2 _STROM_EID E[^\n]*(?:\n[3-9] [^\n]*)*/gu, "");
    const start = (await send(w, plain(text))).intake;
    const loose = who.filter((x) => !x.cited);
    const changed = loose.reduce((t, x) => inRecord(fact(t, x.id, x.one, day("1899")), x.id, (r) => `${r}\n${newFact(text, x, { of: 1, day: "1850" })}`), text);
    await send(w, on(plain(changed), start));
    assert.deepEqual(loose.filter((x) => facts(w, x.id).map((f) => f.date).sort().join() !== "1850,1861,1899").map((x) => [x.kind, facts(w, x.id)]), []);
  } finally {
    w.cleanup();
  }
});

for (const first of [true, false])
  test(`a note written to an occupation alone is taken in (G4): ${first ? "the first send" : "a later send"}`, opts, async () => {
    const { w, who } = await world();
    try {
      const text = given(w);
      const start = first ? undefined : (await send(w, text)).intake;
      const jobs = who.filter((x) => x.kind === "OCCU");
      const changed = jobs.reduce((t, x) => fact(t, x.id, x.two, (f) => `${f}\n2 NOTE Připsáno ve Lhotě.`), text);
      const a = await send(w, start ? on(changed, start) : changed);
      const notes = () => jobs.flatMap((x) => open(w).get<Person>(x.id)!.events.map((e) => e.note ?? ""));
      assert.deepEqual(notes(), ["", "Připsáno ve Lhotě.", "", "Připsáno ve Lhotě."]);
      assert.deepEqual((await send(w, on(changed, a.intake))).changes, [], "sent again, nothing new");
      // a window opened now has it with the person's notes: another line written to the occupation is added to it
      const later = given(w);
      assert.deepEqual((await send(w, later)).changes, [], "a window opened anew changes nothing");
      await send(w, jobs.reduce((t, x) => fact(t, x.id, x.two, (f) => `${f}\n2 NOTE A ještě jednou.`), later));
      assert.deepEqual(notes(), ["", "Připsáno ve Lhotě.\nA ještě jednou.", "", "Připsáno ve Lhotě.\nA ještě jednou."]);
    } finally {
      w.cleanup();
    }
  });

test("a note written to an occupation and taken back: none is left", opts, async () => {
  const { w, who } = await world();
  try {
    const text = given(w);
    const job = who.find((x) => x.kind === "OCCU")!;
    const a = await send(w, fact(text, job.id, job.one, (f) => `${f}\n2 NOTE Připsáno ve Lhotě.`));
    await send(w, on(text, a.intake));
    assert.deepEqual(open(w).get<Person>(job.id)!.events.map((e) => e.note ?? ""), ["", ""]);
  } finally {
    w.cleanup();
  }
});

// ── the same fact is there once, another one is never taken for it (1223 I1–I5)
const days = (w: World, id: string) => facts(w, id).map((f) => f.date).sort().join();

test("a day moved to the other's, that one deleted; put back, the first deleted; put back, the first another day: both stay (I1)", opts, async () => {
  const { w, who } = await world();
  try {
    const text = given(w);
    const loose = who.filter((x) => !x.cited);
    const step = (one: string | null, two: string | null) =>
      loose.reduce((t, x) => [[x.one, one, "1850"], [x.two, two, "1861"]].reduce((t1, [e, d, was]) => (d === was ? t1 : fact(t1, x.id, e!, d === null ? () => "" : day(d!))), t), text);
    let at = (await send(w, text)).intake;
    for (const [one, two, want] of [["1861", null, "1861"], [null, "1861", "1861"], ["1870", "1861", "1861,1870"], ["1850", "1861", "1850,1861"]] as const) {
      at = (await send(w, on(step(one, two), at))).intake;
      assert.deepEqual(loose.map((x) => [x.kind, days(w, x.id)]), loose.map((x) => [x.kind, want]), `${one} ${two}`);
    }
    assert.deepEqual(asked(w), []);
  } finally {
    w.cleanup();
  }
});

for (const numbered of [true, false])
  test(`two people of the same facts merged: each fact is there once (I2)${numbered ? "" : ", without the numbers of the other's"}`, opts, async () => {
    const w = new World();
    try {
      await w.withTree("Lhotákovi");
      for (const n of ["Matouš", "Matoušek"]) await w.ok(["person", "add", `${n} /Lhoták/`, "--sex", "M"], PERSON);
      for (const p of ["P1", "P2"]) for (const [kind, a] of KINDS) await w.ok(["event", "add", p, kind, "--date", "1850", ...a], PERSON);
      const text = given(w);
      const start = (await send(w, text)).intake;
      let theirs: string[] = [];
      inRecord(text, "P0002", (r) => ((theirs = r.split(/\n(?=1 )/u).filter((f) => f.includes("\n2 _STROM_EID "))), ""));
      assert.equal(theirs.length, KINDS.length);
      if (!numbered) theirs = theirs.map((f) => without(f, /^2 _STROM_EID/u));
      const merged = inRecord(withoutPerson("P0002")(text), "P0001", (r) => [r, ...theirs].join("\n"));
      const sent = await send(w, on(merged, start));
      assert.equal(facts(w, "P0001").length, KINDS.length);
      const again = await send(w, on(merged, sent.intake));
      // (that the other is merged is said each time)
      assert.deepEqual(again.changes.filter((c: any) => c.code !== "person.merged"), []);
      assert.equal(facts(w, "P0001").length, KINDS.length);
    } finally {
      w.cleanup();
    }
  });

test("a fact with a source deleted and written anew the same: its question closes, it is there once (I3)", opts, async () => {
  const { w, who } = await world();
  try {
    const text = given(w);
    const cited = who.filter((x) => x.cited);
    const start = (await send(w, text)).intake;
    const gone = cited.reduce((t, x) => fact(t, x.id, x.one, () => ""), text);
    const a = await send(w, on(gone, start));
    assert.deepEqual(asked(w), cited.map((x) => x.one).sort());
    const anew = cited.reduce((t, x) => inRecord(t, x.id, (r) => `${r}\n${newFact(text, x, { of: 1, day: "1850" })}`), gone);
    const b = await send(w, on(anew, a.intake));
    assert.deepEqual(asked(w), []);
    assert.deepEqual(cited.map((x) => days(w, x.id)), cited.map(() => "1850,1861"));
    // its day changed (asked about at an agent's sync), then the other moved to its old day: that one is not it, the
    // question waits
    const x = cited.find((y) => y.kind === "BURI")!;
    const edited = (d: string, other: string) => inRecord(other ? fact(gone, x.id, x.two, day(other)) : gone, x.id, (r) => `${r}\n${newFact(text, x, { of: 1, day: d })}`);
    const c = await send(w, on(edited("1870", ""), b.intake), ASKS);
    assert.equal(asked(w).includes(x.one), true);
    await send(w, on(edited("1899", "1850"), c.intake), ASKS);
    assert.equal(asked(w).includes(x.one), true, "never closed by the other fact");
  } finally {
    w.cleanup();
  }
});

test("a day changed in one window and the fact of that day added in an older one: it is there once (I4)", opts, async () => {
  const { w, who } = await world();
  try {
    const loose = who.filter((x) => !x.cited);
    const text = given(w);
    const start = (await send(w, text)).intake;
    const other = given(w, "treeB");
    const startB = (await send(w, other)).intake;
    await send(w, on(loose.reduce((t, x) => fact(t, x.id, x.one, day("1899")), text), start));
    const older = loose.reduce((t, x) => inRecord(t, x.id, (r) => `${r}\n${newFact(text, x, { of: 1, day: "1899" })}`), other);
    const b = await send(w, on(older, startB));
    assert.deepEqual(loose.map((x) => days(w, x.id).split(",").filter((d) => d === "1899").length), loose.map(() => 1));
    assert.deepEqual((await send(w, on(older, b.intake))).changes, []);
  } finally {
    w.cleanup();
  }
});

for (const kind of ["BURI", "MILI"])
  test(`an app that gives no numbers: the day of one of three taken off, none is taken for deleted (${kind}, I5)`, opts, async () => {
    const w = new World();
    try {
      await w.withTree("Lhotákovi");
      await w.ok(["person", "add", "Matouš /Lhoták/", "--sex", "M"], PERSON);
      await w.ok(["source", "add", "Zápis ve Lhotě", "--kind", "death", "--transcript", "Zapsáno."], PERSON);
      for (const [d, ...c] of [["1850", "--cite", "S1", "--status", "probable"], ["1861"], ["1868", "--cite", "S1", "--status", "probable"]]) await w.ok(["event", "add", "P1", kind, "--date", d!, "--place", "Lhota", ...c], PERSON);
      const plain = (t: string) => t.replace(/\n2 _STROM_EID E[^\n]*(?:\n[3-9] [^\n]*)*/gu, "");
      const text = given(w);
      const start = (await send(w, plain(text))).intake;
      await send(w, on(plain(fact(text, "P0001", "E0002", day(""))), start));
      assert.equal(days(w, "P0001").replace("1861", "").split(",").filter(Boolean).join(), "1850,1868");
      assert.equal(facts(w, "P0001").length, 3);
      assert.deepEqual(asked(w).filter((e) => e !== "E0002"), []);
    } finally {
      w.cleanup();
    }
  });

// any of it by chance, sent after each step: what the window has the research has, or it is asked about; sent again
// nothing new; all put back, all as before. The seeds are fixed, a failure is made again by its number
for (const seed of (process.env.STROM_TEST_SEEDS ?? "1,7,11,15,24,32,50,56,99").split(",").map(Number))
  test(`facts edited, deleted, added and put back by chance: none lost without a word (${seed})`, { ...opts, timeout: 180_000 }, async () => {
    const pick = random(seed);
    const DAYS = ["", "1850", "1861", "1870", "1899"];
    const { w, who } = await world();
    try {
      const text = given(w);
      const before = new Map(who.map((x) => [x.id, facts(w, x.id)]));
      // the days of the two (null: deleted) and of what was added
      const now = new Map(who.map((x) => [x.id, { own: ["1850", "1861"] as (string | null)[], more: [] as string[] }]));
      const did: string[] = [];
      let at = (await send(w, text)).intake;
      for (let step = 0; step < 6; step++) {
        for (const x of who)
          for (let n = 1 + pick(2); n; n--) {
            const f = now.get(x.id)!;
            const i = pick(2);
            const what = pick(6);
            if (what < 2) f.own[i] = DAYS[pick(5)]!;
            else if (what === 2) f.own[i] = null;
            else if (what === 3) f.own[i] = ["1850", "1861"][i]!;
            else if (what === 4 && f.more.length < 2) f.more.push(DAYS[1 + pick(4)]!);
            else if (f.more.length) pick(2) ? f.more.pop() : (f.more[0] = DAYS[1 + pick(4)]!);
          }
        did.push(JSON.stringify([...now].map(([id, f]) => [id, f.own, f.more])));
        const file = who.reduce((t, x) => {
          const f = now.get(x.id)!;
          const edited = f.own.reduce<string>((t1, d, i) => (d === ["1850", "1861"][i] ? t1 : fact(t1, x.id, i ? x.two : x.one, d === null ? () => "" : day(d))), t);
          return f.more.length ? inRecord(edited, x.id, (r) => [r, ...f.more.map((d) => newFact(text, x, { of: 1, day: d }))].join("\n")) : edited;
        }, text);
        const sent = await send(w, on(file, at));
        const off: unknown[] = [...lostFacts(w, file, sent.changes), ...doubledFacts(w, file, sent.changes)];
        const waiting = new Set(waits(w).flatMap((x) => x.subject));
        for (const x of who) {
          const f = now.get(x.id)!;
          // (only an occupation has its value in the file)
          const says = (e: Omit<Fact, "id" | "sources">) => [e.date, e.place, x.kind === "OCCU" ? e.value : "", e.house].join("|");
          const has = facts(w, x.id).map(says).sort();
          const [first, second] = before.get(x.id)!;
          const want = [...f.own.flatMap((d, i) => (d === null ? [] : [says({ ...[first!, second!][i]!, date: d })])), ...f.more.map((d) => says({ ...first!, date: d }))].sort();
          const times = (l: string[], k: string) => l.filter((y) => y === k).length;
          // each there, none more often than the window has it (one said twice there may be one)
          if ((want.some((k) => !has.includes(k)) || has.some((k) => times(has, k) > times(want, k))) && !waiting.has(x.id)) off.push(`${x.id} ${x.kind}${x.cited ? " cited" : ""}: ${has} for ${want}`);
        }
        assert.deepEqual(off, [], did.join("\n"));
        const again = await send(w, on(file, sent.intake));
        assert.deepEqual(again.changes.map((c: any) => [c.kind, c.action, c.person, c.was?.id]), [], `sent again: ${did.join("\n")}`);
        at = again.intake;
      }
      await send(w, on(text, at));
      const bare = (list: Fact[]) => list.map(({ id: _id, ...f }) => JSON.stringify(f)).sort();
      for (const x of who) assert.deepEqual(bare(facts(w, x.id)), bare(before.get(x.id)!), `${x.id} ${x.kind} put back: ${did.join("\n")}`);
      assert.deepEqual(asked(w), [], did.join("\n"));
    } finally {
      w.cleanup();
    }
  });
