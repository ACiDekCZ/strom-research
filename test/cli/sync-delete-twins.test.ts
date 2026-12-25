// What the user takes off a fact in the Strom app is taken off that very fact, and comes back to it: two facts of a kind
// that then say the same, a couple's second wedding the app never had, a fact the app keeps in another shape (a military
// service, an adult's christening) — by the first send of a window and by a later one (1223 E1–E3, E5). Made-up names only.

import assert from "node:assert/strict";
import { test } from "node:test";
import { World, hasGit } from "../helpers.ts";
import type { Family, Person } from "../../src/core/model.ts";
import { PERSON, given, inRecord, off, on, open, send, waits, without } from "./sync-delete-matrix.helpers.ts";

const opts = { skip: !hasGit };

/** A research of a couple with these events (each the words of `strom event add` behind its owner). */
async function world(...events: string[][]): Promise<World> {
  const w = new World();
  await w.withTree("Lhotákovi");
  await w.ok(["source", "add", "Zápis ve Lhotě", "--kind", "death", "--transcript", "Zapsáno."], PERSON);
  await w.ok(["person", "add", "Matouš /Lhoták/", "--sex", "M"], PERSON);
  await w.ok(["person", "add", "Rozálie /Hluchavka/", "--sex", "F"], PERSON);
  await w.ok(["family", "add", "--partner", "P1", "--partner", "P2"], PERSON);
  for (const e of events) await w.ok(["event", "add", ...e], PERSON);
  return w;
}
/** The live facts of a record: number, kind, and what each says. */
const facts = (w: World, id = "P0001") =>
  open(w).get<Person | Family>(id)!.events.filter((e) => !e.retracted).map((e) => [e.id, e.kind, e.date ?? "", e.place ?? "", e.value ?? "", e.house ?? "", e.age ?? "", e.citations.filter((c) => c.source === "S0001").length].join("|"));
const asked = (w: World) => waits(w).map((x) => [x.fact, x.edit?.event ?? x.gone?.ref]);
/** The file with one fact of a person (by its number) edited. */
const fact = (eid: string, edit: (f: string) => string) => (t: string) =>
  inRecord(t, "P0001", (r) => r.split(/\n(?=1 )/u).map((f) => (f.includes(`\n2 _STROM_EID ${eid}`) ? edit(f) : f)).join("\n"));
const drop = (line: RegExp) => (f: string) => without(f, line);
const dropped = (eid: string) => (t: string) => inRecord(t, "P0001", (r) => r.split(/\n(?=1 )/u).filter((f) => !f.includes(`\n2 _STROM_EID ${eid}`)).join("\n"));

/** The edit sent and taken back, by the first send of a window and by one after it: what each leaves. */
async function bothWays(events: string[][], edit: (t: string) => string, check: (w: World, before: string[], sent: any[], first: boolean) => void, owner = "P0001"): Promise<void> {
  for (const first of [true, false]) {
    const w = await world(...events);
    try {
      const text = given(w);
      const before = facts(w, owner);
      const start = first ? undefined : (await send(w, text)).intake;
      const stand = (t: string, since: string | undefined) => (since ? on(t, since) : t);
      const changed = edit(text);
      assert.notEqual(changed, text, "the file is edited");
      const a = await send(w, stand(changed, start));
      check(w, before, a.changes, first);
      assert.deepEqual((await send(w, stand(changed, a.intake))).changes, [], `${first ? "first" : "later"}: sent again, nothing new`);
      await send(w, stand(text, a.intake));
      assert.deepEqual(facts(w, owner), before, `${first ? "first" : "later"} send: all back`);
      assert.deepEqual(asked(w), [], `${first ? "first" : "later"} send: nothing waits`);
      assert.deepEqual((await send(w, given(w))).changes, [], "a window opened anew changes nothing");
    } finally {
      w.cleanup();
    }
  }
}

test("two burials, one with a day alone: the day taken off is taken off that one, and comes back (E1)", opts, () =>
  bothWays([["P1", "BURI", "--date", "1850"], ["P1", "BURI", "--value", "tak zapsáno"]], fact("E0001", drop(/^2 DATE/u)), (w, _b, sent) => {
    assert.deepEqual(sent.map((c) => [c.kind, c.was?.id]), [["fact.changed", "E0001"]]);
    assert.deepEqual(facts(w), ["E0001|BURI||||||0", "E0002|BURI|||tak zapsáno|||0"]);
  }));

test("…one with a source: taken off that one, the record's kept aside, and the source never goes to the other (E1)", opts, () =>
  bothWays([["P1", "BURI", "--date", "1850", "--cite", "S1", "--status", "probable"], ["P1", "BURI", "--value", "tak zapsáno"]], fact("E0001", drop(/^2 DATE/u)), (w) => {
    assert.deepEqual(asked(w), []);
    assert.deepEqual(facts(w), ["E0002|BURI|||tak zapsáno|||0", "E0003|BURI||||||0"]);
    assert.ok(open(w).get<Person>("P0001")!.events.find((e) => e.id === "E0001")!.retracted);
  }));

test("…its day changed to the other's: that fact is changed (E1)", opts, () =>
  bothWays([["P1", "BURI", "--date", "1850"], ["P1", "BURI", "--date", "1861"]], fact("E0001", (f) => f.replace("2 DATE 1850", "2 DATE 1861")), (w, _b, sent) => {
    assert.deepEqual(sent.map((c) => [c.kind, c.was?.id]), [["fact.changed", "E0001"]]);
    assert.deepEqual(facts(w), ["E0001|BURI|1861|||||0", "E0002|BURI|1861|||||0"]);
  }));

for (const kind of ["MARR", "DIV"])
  test(`a couple of two ${kind}: taken off in the app, only the one the app had is asked about (E2)`, opts, () =>
    bothWays(
      [["F1", kind, "--date", "1850", "--place", "Lhota", "--cite", "S1", "--status", "probable"], ["F1", kind, "--date", "1861", "--place", "Dolní Lhota", "--cite", "S1", "--status", "probable"]],
      (t) => off("F0001", new RegExp(`^1 ${kind}`, "u"))(off("F0001", new RegExp(`^1 ${kind}`, "u"))(t)),
      (w, before) => {
        assert.deepEqual(asked(w), [[kind, "E0001"]]);
        assert.deepEqual(facts(w, "F0001"), before);
      },
      "F0001",
    ));

for (const [what, line, left] of [["place", /^2 PLAC/u, "E0001|MILI|1850||||20y|0"], ["day", /^2 DATE/u, "E0001|MILI||Lhota|||20y|0"]] as const)
  test(`a military service: its ${what} taken off and back, no question (E3)`, opts, () =>
    bothWays([["P1", "MILI", "--date", "1850", "--place", "Lhota", "--age", "20 let"]], fact("E0001", drop(line)), (w) => {
      assert.deepEqual(facts(w), [left]);
      assert.deepEqual(asked(w), []);
    }));

test("…its only words, a place: the same (E3)", opts, () =>
  bothWays([["P1", "MILI", "--place", "Lhota"]], fact("E0001", drop(/^2 PLAC/u)), (w) => {
    assert.deepEqual(facts(w), ["E0001|MILI||||||0"]);
    assert.deepEqual(asked(w), []);
  }));

for (const [what, edit, left] of [
  ["another day", (f: string) => f.replace("2 DATE 1850", "2 DATE 1851"), "E0001|CHRA|1851|Lhota||14||0"],
  ["another place", (f: string) => f.replace("2 PLAC Lhota", "2 PLAC Dolní Lhota"), "E0001|CHRA|1850|Dolní Lhota||14||0"],
  ["no day", drop(/^2 DATE/u), "E0001|CHRA||Lhota||14||0"],
  ["no place", drop(/^2 PLAC/u), "E0001|CHRA|1850|||14||0"],
] as const)
  test(`the christening of an adult given ${what} in the app stays one fact (E5)`, opts, () =>
    bothWays([["P1", "CHRA", "--date", "1850", "--place", "Lhota", "--house", "14"]], fact("E0001", edit), (w) => {
      assert.deepEqual(facts(w), [left]);
      assert.deepEqual(asked(w), []);
    }));

test("…its house taken off: taken off, or asked about — never passed over (E5)", opts, () =>
  bothWays([["P1", "CHRA", "--date", "1850", "--place", "Lhota", "--house", "14"]], fact("E0001", drop(/^2 ADDR/u)), (_w, _b, sent) => assert.deepEqual(sent.map((c) => c.kind), ["fact.detail"])));

test("…deleted and put back: the very fact, an adult's christening still (E5)", opts, () =>
  bothWays([["P1", "CHRA", "--date", "1850", "--place", "Lhota"]], dropped("E0001"), (_w, _b, sent) => assert.deepEqual(sent.map((c) => c.kind), ["fact.gone"])));
