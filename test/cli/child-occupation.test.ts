// A form's column of occupations of a child (D15a, 1211): "v domácnosti" (at home) of a six-year-old on a home
// certificate is no occupation — strom event add refuses it as an OCCU when the person is certainly under 15 at the
// record's date (the words stay in the transcript); an adult's "at home" and an age not known are written as given.
// strom fixes child-occupations withdraws those written before, on the person's word alone, and puts them back. Made-up
// names only (Lhoták, Lhota).

import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { World, hasGit } from "../helpers.ts";
import { childAgeAt, notAnOccupation } from "../../src/core/childoccupation.ts";
import type { Person } from "../../src/core/model.ts";

const opts = { skip: !hasGit, timeout: 180_000 };
const AGENT = { CLAUDECODE: "1" };

const commits = (w: World) => Number(execFileSync("git", ["-C", w.cwd, "rev-list", "--count", "HEAD"], { encoding: "utf8" }).trim());

test("what a column of occupations says of no occupation: whole words, folded, any language of the list, decomposed input too; an occupation never", () => {
  for (const v of ["v domácnosti", "V DOMÁCNOSTI", "v dom.", "Dítě", "bez povolání", "žák obecné školy", "školou povinná", "at home", "Scholar", "im Haushalt", "Schülerin", "w domu", "uczeń", "v domácnosti".normalize("NFD"), "Žák".normalize("NFD")])
    assert.ok(notAnOccupation(v), v);
  for (const v of ["rolník", "domkář", "školník", "dítěnka", "Haushälterin", "služka v domácnosti", "учень", "家事", "", undefined])
    assert.ok(!notAnOccupation(v), String(v));
});

test("a child's age at a date: only where certainly under 15, read as loosely as each date is written", () => {
  const p = (born: string) => ({ events: [{ id: "E1", kind: "BIRT", date: born, citations: [] }] }) as unknown as Person;
  assert.equal(childAgeAt(p("12 MAR 1942"), "5 MAY 1948"), 6);
  assert.equal(childAgeAt(p("1942"), "1948"), 6);
  assert.equal(childAgeAt(p("1934"), "1948"), 14, "13 or 14: under 15 either way");
  assert.equal(childAgeAt(p("1933"), "1948"), undefined, "maybe 14, maybe 15: not certain");
  assert.equal(childAgeAt(p("1900"), "1948"), undefined, "an adult");
  assert.equal(childAgeAt({ events: [] } as unknown as Person, "1948"), undefined, "no birth: not known");
  assert.equal(childAgeAt(p("1942"), undefined), undefined, "no date: not known");
});

/** Jan Lhoták born 1942 (P1) and his mother Marie born 1910 (P2), both on a home certificate of 1948 (S1). */
async function world(): Promise<World> {
  const w = new World();
  await w.ready("world", async () => {
    await w.withTree("Lhotákovi");
    await w.ok(["research", "new", "Lhotákovi z Lhoty", "--new-person", "Jan /Lhoták/", "--sex", "M", "--born", "12 MAR 1942"]); // P1
    await w.ok(["person", "add", "Marie /Lhotáková/", "--sex", "F", "--born", "1910"]); // P2
    await w.ok(["person", "add", "Josef /Lhoták/", "--sex", "M"]); // P3, birth not known
    await w.ok(["source", "add", "Domovský list Lhota 1948", "--kind", "certificate", "--date", "5 MAY 1948", "--information", "primary",
      "--transcript", "Jan Lhoták, nar. 12. 3. 1942, povolání: v domácnosti. Marie Lhotáková, nar. 1910, povolání: v domácnosti."]); // S1
  });
  return w;
}

test("strom event add OCCU: a child's column refused (nothing written, the transcript said), an adult's and an unknown age written; its edit to such a value refused too", opts, async () => {
  const w = await world();
  try {
    const before = commits(w);
    for (const value of ["v domácnosti", "V DOMÁCNOSTI".normalize("NFD"), "žák"]) {
      const r = await w.run(["event", "add", "P1", "OCCU", "--value", value, "--cite", "S1", "--json"], { env: AGENT });
      assert.notEqual(r.code, 0, value);
      assert.equal(r.json.code, "event.child-occupation", value);
      assert.match(r.json.message, /P0001 is 6 at 5 MAY 1948/u);
      assert.match(r.json.hint, /transcript/u);
    }
    // its own date too, with no record
    assert.equal((await w.run(["event", "add", "P1", "OCCU", "--value", "dítě", "--date", "1950", "--json"], { env: AGENT })).json.code, "event.child-occupation");
    assert.equal(commits(w), before, "nothing written");
    assert.equal((await w.ok(["person", "show", "P1", "--json"])).json.person.events.filter((e: { kind: string }) => e.kind === "OCCU").length, 0);
    // the adult mother: written as given; the father's age not known: written
    await w.ok(["event", "add", "P2", "OCCU", "--value", "v domácnosti", "--cite", "S1"], { env: AGENT });
    await w.ok(["event", "add", "P3", "OCCU", "--value", "v domácnosti", "--cite", "S1"], { env: AGENT });
    // a real occupation of the child, a later one: written
    await w.ok(["event", "add", "P1", "OCCU", "--value", "zámečník", "--date", "1960"], { env: AGENT });
    const later = (await w.ok(["person", "show", "P1", "--json"])).json.person.events.find((e: { kind: string }) => e.kind === "OCCU");
    // its value made a child's column: refused (the date of 1948 it would be of)
    await w.ok(["event", "edit", later.id, "--date", "1948", "--reason", "zápis"], { env: AGENT });
    const edit = await w.run(["event", "edit", later.id, "--value", "v domácnosti", "--reason", "zápis", "--json"], { env: AGENT });
    assert.equal(edit.json.code, "event.child-occupation");
  } finally {
    w.cleanup();
  }
});

test("strom fixes child-occupations: found (the child's, never the adult's), the person's own left with why; nothing without the person; withdrawn, idempotent, undone exactly; never in an archive", opts, async () => {
  const w = await world();
  try {
    // written before the rule could know: the child's birth was not known yet
    await w.ok(["person", "add", "Anna /Lhotáková/", "--sex", "F"]); // P4
    await w.ok(["event", "add", "P4", "OCCU", "--value", "v domácnosti", "--cite", "S1"], { env: AGENT });
    await w.ok(["event", "add", "P4", "BIRT", "--date", "1944"], { env: AGENT });
    await w.ok(["event", "add", "P2", "OCCU", "--value", "v domácnosti", "--cite", "S1"], { env: AGENT });
    // the person's own value at their terminal: theirs, left
    await w.ok(["person", "add", "Eva /Lhotáková/", "--sex", "F", "--born", "1945"], { tty: true }); // P5
    await w.ok(["event", "add", "P5", "OCCU", "--value", "dítě", "--date", "1948"], { tty: true });
    const occu = async (id: string) => (await w.ok(["person", "show", id, "--json"])).json.person.events.find((e: { kind: string }) => e.kind === "OCCU");
    const was = await occu("P4");

    const j = await w.ok(["fixes", "show", "child-occupations", "--json"]);
    assert.equal(j.json.remedy, "rewrite");
    assert.equal(j.json.paid, false);
    assert.equal(j.json.state, "pending");
    assert.deepEqual(j.json.items.map((i: { owner: string }) => i.owner), ["P0004"], "the child alone, never the adult mother");
    assert.deepEqual([j.json.items[0].age, j.json.items[0].sources], [4, ["S0001"]]);
    assert.deepEqual(j.json.left.map((l: { owner: string; why: string }) => [l.owner, l.why]), [["P0005", "user"]]);
    assert.match((await w.ok(["fixes", "show", "child-occupations", "--lang", "en"])).out, /P0004 · E\d+: "v domácnosti" at 4 — withdrawn, the words kept in the transcript of S0001/u);
    assert.match((await w.ok(["fixes", "show", "child-occupations", "--lang", "cs"])).out, /„v domácnosti“ ve věku 4 – staženo/u);
    // never without the person
    for (const env of [AGENT, { STROM_NONINTERACTIVE: "1" }] as Record<string, string>[])
      assert.equal((await w.run(["fixes", "run", "child-occupations"], { env })).code, 4, JSON.stringify(env));
    assert.notEqual((await w.run(["fixes", "run", "child-occupations", "--yes"], { tty: true, answers: ["1"] })).code, 0);
    assert.deepEqual(await occu("P4"), was);

    const n0 = commits(w);
    const r = await w.ok(["fixes", "run", "child-occupations", "--lang", "en"], { tty: true, answers: ["1"] });
    assert.match(r.out, /Withdrawn: 1 occupation in 1 record\./u);
    assert.equal(commits(w), n0 + 1, "one commit");
    const fixed = await occu("P4");
    assert.equal(fixed.status, "retracted");
    assert.match(fixed.retracted.reason, /S0001/u);
    assert.equal((await occu("P2")).status !== "retracted", true, "the adult's stays");
    assert.equal((await w.run(["verify", "--json"])).code, 0, "sealed");
    const again = await w.ok(["fixes", "show", "child-occupations", "--json"]);
    assert.deepEqual(again.json.items, [], "idempotent");
    assert.equal(again.json.state, "fixed");

    const n1 = commits(w);
    const u = await w.ok(["fixes", "undo", "child-occupations", "--lang", "en"], { tty: true });
    assert.match(u.out, /Put back as they were: 1 occupation/u);
    assert.equal(commits(w), n1 + 1);
    const back = await occu("P4");
    assert.deepEqual({ ...back, updated: undefined }, { ...was, updated: undefined }, "back exactly");

    // an archive: never offered (an agent's work)
    await w.ok(["mode", "archive"], { tty: true, answers: ["y"] });
    assert.equal((await w.ok(["fixes", "--json"])).json.checks.find((c: { id: string }) => c.id === "child-occupations"), undefined);
  } finally {
    w.cleanup();
  }
});
