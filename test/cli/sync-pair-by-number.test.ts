// Two facts of a kind edited in the Strom app: each stays the fact its number says (`2 _STROM_EID`), whatever its day or
// place is made to be — a day taken off, changed, both at once, exchanged, made the other's, a place added, one of two
// alike deleted — by the first send of a window and by a later one; and put back, all is as before, nothing asked (1223
// H1–H6). Every kind there may be more of, without a source and with one. Made-up names only.

import assert from "node:assert/strict";
import { test } from "node:test";
import { World, hasGit } from "../helpers.ts";
import type { Person } from "../../src/core/model.ts";
import { PERSON, given, inRecord, on, open, send, waits, without } from "./sync-delete-matrix.helpers.ts";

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

/** People with two facts of a kind each (1850, 1861): each kind without a source and with one. */
async function world(same = false): Promise<{ w: World; who: Who[] }> {
  const w = new World();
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
  return { w, who };
}
type Fact = { id: string; date: string; place: string; value: string; house: string; sources: string };
const facts = (w: World, id: string): Fact[] =>
  open(w).get<Person>(id)!.events.filter((e) => !e.retracted).map((e) => ({ id: e.id, date: e.date ?? "", place: e.place ?? "", value: e.value ?? "", house: e.house ?? "", sources: e.citations.map((c) => c.source).filter((s) => s < "S0003").join() }));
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
      const { w, who } = await world(edit.same);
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
          // a record's fact is asked about, each of its own number, and stays; what only adds to it is taken in
          const [change1, change2] = [edit.one !== undefined, edit.two !== undefined];
          // (a deletion by the first send of a window is always asked about)
          if ((x.cited && !edit.place) || (first && edit.same)) {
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
