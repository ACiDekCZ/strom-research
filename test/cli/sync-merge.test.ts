// Two people joined into one in the Strom app, sent, edited, taken back — as its file says it: the one kept has the facts
// of both, the other's without the research's number (the app drops it), its own under it; `_STROM_MERGED` says who went.
// What both say alike is in the research once, with the sources of both (1223 I3); what differs in anything, a house
// number alone, is a fact of its own, and a later edit or deletion in the same window is of that one (I1); taken back,
// each has their own again, nothing more, nothing waits (I6). Made-up names only.

import assert from "node:assert/strict";
import { test } from "node:test";
import { World, hasGit } from "../helpers.ts";
import type { Person } from "../../src/core/model.ts";
import { PERSON, given, inRecord, on, open, send, waits, without, withoutPerson } from "./sync-delete-matrix.helpers.ts";

const opts = { skip: !hasGit };
const S1 = ["--cite", "S1", "--status", "probable"];
const S2 = ["--cite", "S2", "--status", "probable"];
const BURI = ["BURI", "--date", "1850-05-01"];
const HOME = ["RESI", "--date", "1850", "--place", "Lhota"];

/** Matouš (P0001) and Matoušek (P0002), each with these facts, two sources. */
async function world(one: string[][], two: string[][]): Promise<World> {
  const w = new World();
  await w.withTree("Lhotákovi");
  for (const s of ["Zápis ve Lhotě", "Zápis v Dolní Lhotě"]) await w.ok(["source", "add", s, "--kind", "death", "--transcript", "Zapsáno."], PERSON);
  for (const [id, n, facts] of [["P0001", "Matouš", one], ["P0002", "Matoušek", two]] as const) {
    await w.ok(["person", "add", `${n} /Lhoták/`, "--sex", "M"], PERSON);
    for (const f of facts) await w.ok(["event", "add", id, ...f], PERSON);
  }
  return w;
}
const factsIn = (r: string) => r.split(/\n(?=1 )/u).filter((f) => /^1 (?:BURI|RESI|OCCU)\b/u.test(f));
const inOne = (text: string, id: string) => {
  let out = "";
  inRecord(text, id, (r) => ((out = r), ""));
  return out;
};
const bare = (f: string) => (/\n2 _STROM_EID/u.test(f) ? without(f, /^2 _STROM_EID/u) : f);
/** The file of `gone` joined into `kept`: the facts of the one kept first, the other's after them without their numbers. */
function joined(text: string, kept = "P0001", gone = "P0002"): string {
  let theirs: string[] = [];
  inRecord(text, gone, (r) => ((theirs = factsIn(r)), ""));
  const t = inRecord(withoutPerson(gone)(text), kept, (r) => [r, ...theirs.map(bare)].join("\n"));
  return t.replace(/^(1 _STROM_HEAD .*\n)/mu, `$11 _STROM_MERGED ${gone}\n2 _INTO ${kept}\n`);
}
/** Each fact of a person: its day, place, house, sources of the two (`+` the app's edits), who is at it. */
const facts = (w: World, id = "P0001") =>
  open(w)
    .get<Person>(id)!
    .events.filter((e) => !e.retracted)
    .map((e) => [e.kind, e.date ?? "", e.house ?? "", e.citations.map((c) => c.source).filter((s) => s < "S0003").sort().join("+"), (e.participants ?? []).map((p) => p.name).join()].join("|"))
    .sort();
const said = (r: { changes: any[] }) => r.changes.filter((c) => c.code !== "person.merged").map((c) => `${c.kind} ${c.action}`);
const answer = async (w: World, side: "user" | "research") => {
  for (const x of waits(w)) await w.ok(["conflict", "resolve", x.id, "--take", side, "--reasoning", "The app's word."], PERSON);
};
/** The one fact of the file that says this, edited; `""` — taken out. */
const edit = (text: string, id: string, what: RegExp, by: (f: string) => string) =>
  inRecord(text, id, (r) => {
    let n = 0;
    const out = r.split(/\n(?=1 )/u).flatMap((f) => (what.test(f) ? (n++, [by(f)].filter(Boolean)) : [f]));
    assert.equal(n, 1, `${what} once`);
    return out.join("\n");
  });

for (const numbered of [true, false])
  test(`someone made in the app, joined with one of the research's who has the same burial from a record: its source stays (I3)${numbered ? "" : ", no number in the file"}`, opts, async () => {
    // (a fact of someone else's gives the file its numbers)
    const w = await world(numbered ? [["OCCU", "--value", "kovář"]] : [], [[...BURI, ...S2]]);
    try {
      const text = given(w);
      const start = (await send(w, text)).intake;
      // the one kept is the app's own: its burial first, of no source, then the research's of its source; the number of the research's person is its now
      const file = inRecord(text, "P0002", (r) => {
        const theirs = factsIn(r).map(bare);
        const rest = r.split(/\n(?=1 )/u).filter((f) => !/^1 BURI/u.test(f)).join("\n").replace("Matoušek", "Matěj");
        return [rest, "1 BURI\n2 DATE 1 MAY 1850", ...theirs].join("\n");
      });
      const r = await send(w, on(file, start));
      assert.deepEqual(said(r), ["name.changed correct"]);
      assert.deepEqual(facts(w, "P0002"), ["BURI|1 MAY 1850||S0002|"]);
      assert.deepEqual(said(await send(w, on(file, r.intake))), []);
      assert.deepEqual(facts(w, "P0002"), ["BURI|1 MAY 1850||S0002|"]);
    } finally {
      w.cleanup();
    }
  });

for (const [kept, gone] of [["P0001", "P0002"], ["P0002", "P0001"]] as const)
  test(`one of two homes differing in the house only, edited and deleted after the people were joined (I1): ${gone} into ${kept}`, opts, async () => {
    const [a, b] = [[[...HOME, "--house", "14"]], [[...HOME, "--house", "14"], [...HOME, "--house", "15"]]];
    const w = kept === "P0001" ? await world(a, b) : await world(b, a);
    try {
      const text = given(w);
      const start = (await send(w, text)).intake;
      const both = joined(text, kept, gone);
      const has = (...h: string[]) => assert.deepEqual(facts(w, kept), h.map((x) => `RESI|${x}||`).sort());
      let r = await send(w, on(both, start));
      has("1850|14", "1850|15");
      const steps: [string, string[]][] = [
        [edit(both, kept, /ADDR [^\n]*15/u, (f) => f.replace(/(ADDR [^\n]*)15/u, "$199")), ["1850|14", "1850|99"]],
        [edit(both, kept, /ADDR [^\n]*15/u, (f) => f.replace("DATE 1850", "DATE 1861")), ["1850|14", "1861|15"]],
        [edit(both, kept, /ADDR [^\n]*15/u, () => ""), ["1850|14"]],
        [both, ["1850|14", "1850|15"]],
      ];
      for (const [file, want] of steps) {
        r = await send(w, on(file, r.intake));
        has(...want);
        assert.deepEqual(said(await send(w, on(file, r.intake))), [], "sent again, nothing new");
      }
      assert.deepEqual(waits(w), []);
      await send(w, on(text, r.intake));
      has("1850|14");
      assert.equal(facts(w, gone).length, 2, "taken back, the other has theirs");
      assert.deepEqual((await send(w, given(w))).changes, [], "a window opened anew changes nothing");
    } finally {
      w.cleanup();
    }
  });

for (const marked of [true, false])
  test(`joined, sent and taken back: the source and the witness who came with the other go with them, nothing asked (I6)${marked ? "" : ", an app that says no _STROM_MERGED"}`, opts, async () => {
    const w = await world([[...BURI, ...S1]], [[...BURI, ...S2, "--with", "priest:Vavřinec Lhoták"]]);
    try {
      const text = given(w);
      const start = (await send(w, text)).intake;
      const both = marked ? joined(text) : joined(text).replace(/^1 _STROM_MERGED .*\n2 _INTO .*\n/mu, "");
      let r = await send(w, on(both, start));
      assert.deepEqual(facts(w), ["BURI|1 MAY 1850||S0001+S0002|Vavřinec Lhoták"]);
      r = await send(w, on(text, r.intake));
      assert.deepEqual(facts(w), ["BURI|1 MAY 1850||S0001|"]);
      assert.deepEqual(facts(w, "P0002"), ["BURI|1 MAY 1850||S0002|Vavřinec Lhoták"]);
      assert.deepEqual(waits(w), []);
      assert.deepEqual(said(await send(w, on(text, r.intake))), [], "sent again, nothing new");
      // joined once more: both again
      r = await send(w, on(both, r.intake));
      assert.ok(facts(w)[0]!.includes("Vavřinec Lhoták"), facts(w)[0]);
    } finally {
      w.cleanup();
    }
  });

test("a source given to a fact in the app, sent, and taken off it again in the same window: it goes; one of another window's stays, said", opts, async () => {
  const w = await world([[...BURI, ...S1]], [[...BURI, ...S2]]);
  try {
    const text = given(w);
    const start = (await send(w, text)).intake;
    const cite = /^2 SOUR @S0*2@(?:\n[3-9] .*)*/mu.exec(factsIn(inOne(text, "P0002")).join("\n"))![0];
    const two = edit(text, "P0001", /^1 BURI/u, (f) => `${f}\n${cite}`);
    let r = await send(w, on(two, start));
    assert.deepEqual(facts(w), ["BURI|1 MAY 1850||S0001+S0002|"]);
    r = await send(w, on(text, r.intake));
    assert.deepEqual(said(r), ["fact.uncite user"]);
    assert.deepEqual(facts(w), ["BURI|1 MAY 1850||S0001|"]);
    assert.deepEqual(said(await send(w, on(text, r.intake))), []);
    // sent by one window, not in the data of the other (its _STROM_BASE says so)
    r = await send(w, on(two, r.intake));
    assert.deepEqual(facts(w), ["BURI|1 MAY 1850||S0001+S0002|"]);
    r = await send(w, on(text, r.intake, start));
    assert.deepEqual(r.changes.map((c: any) => [c.kind, c.action, c.code]), [["fact.uncite", "report", "sentSince"]]);
    assert.deepEqual(facts(w), ["BURI|1 MAY 1850||S0001+S0002|"]);
  } finally {
    w.cleanup();
  }
});

test("a record's fact changed in the app and deleted there before the answer (I4): one question of it, the last meant; taken back, the edit's again; that too, none", opts, async () => {
  const w = await world([["OCCU", "--value", "kovář", "--date", "1850", ...S1]], []);
  try {
    const text = given(w);
    const start = (await send(w, text)).intake;
    const other = edit(text, "P0001", /^1 OCCU/u, (f) => f.replaceAll("kovář", "kolář"));
    const none = edit(text, "P0001", /^1 OCCU/u, () => "");
    const asked = () => waits(w).map((x) => x.claims.map((c: { value: string }) => c.value).join(" > "));
    let r = await send(w, on(other, start));
    assert.deepEqual(asked(), ["kovář, 1850 > kolář, 1850"]);
    r = await send(w, on(none, r.intake));
    assert.deepEqual(asked(), ["kovář, 1850 > "]);
    r = await send(w, on(other, r.intake));
    assert.deepEqual(asked(), ["kovář, 1850 > kolář, 1850"]);
    r = await send(w, on(text, r.intake));
    assert.deepEqual(asked(), []);
    r = await send(w, on(other, r.intake));
    r = await send(w, on(none, r.intake));
    await answer(w, "user");
    assert.deepEqual(facts(w), [], "gone, as the person said last");
    assert.deepEqual(waits(w), []);
    assert.deepEqual((await send(w, given(w))).changes, []);
  } finally {
    w.cleanup();
  }
});

test("the send with such a deletion undone (I4): the question it closed waits again, its own no more", opts, async () => {
  const w = await world([["OCCU", "--value", "kovář", "--date", "1850", ...S1]], []);
  try {
    const text = given(w);
    const start = (await send(w, text)).intake;
    const asked = () => waits(w).map((x) => x.claims.map((c: { value: string }) => c.value).join(" > "));
    let r = await send(w, on(edit(text, "P0001", /^1 OCCU/u, (f) => f.replaceAll("kovář", "kolář")), start));
    r = await send(w, on(edit(text, "P0001", /^1 OCCU/u, () => ""), r.intake));
    assert.deepEqual(asked(), ["kovář, 1850 > "]);
    await w.ok(["sync", "undo", r.input!, "--reason", "x"], PERSON);
    assert.deepEqual(asked(), ["kovář, 1850 > kolář, 1850"]);
  } finally {
    w.cleanup();
  }
});
