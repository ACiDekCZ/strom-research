// The trace of a research in a family tree extended for going on with it (spec 163 U2): the Strom app's gift (its own
// SOUR, test/fixtures/app-gift, made by the app's code on a made-up family) or another program's file carrying it —
// the open hypotheses that would join a family off the tree come in as open hypotheses about the people they came in
// as; the family off the tree an island of the research. A join to a living person the file protects (a note alone,
// no mark): the family an island all the same, its hypothesis about it alone, no error.

import { test, after } from "node:test";
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { World, hasGit } from "../helpers.ts";
import { fixedClock } from "../fixed-clock.ts";

const opts = { skip: !hasGit };
const clock = fixedClock();
after(() => clock.stop());
const FIXTURES = path.join(import.meta.dirname, "..", "fixtures", "app-gift");

async function intake(w: World, file: string) {
  const to = path.join(w.dir, path.basename(file));
  fs.copyFileSync(file, to);
  const r = await w.ok(["intake", to, "--json"]);
  return { r, input: r.json.inputs[0] };
}

/** The people of the research by name: "Given Surname" → P…. */
async function peopleByName(w: World): Promise<Record<string, string>> {
  const j = (await w.ok(["person", "list", "--json"])).json;
  return Object.fromEntries(((j.people ?? j.persons) as { id: string; name: string }[]).map((p) => [p.name.replace(/\s*\/\s*/g, " ").replace(/\s+/g, " ").trim(), p.id]));
}

const hypothesis = async (w: World, id: string) => (await w.ok(["hypothesis", "show", id, "--json"])).json.hypothesis;

test("the app's gift, the living shown: its hypotheses as open hypotheses about the people, the families off the tree islands", opts, async () => {
  const w = new World();
  Object.assign(w.env, clock.env);
  try {
    await w.withTree("Lhota");
    const { input } = await intake(w, path.join(FIXTURES, "gift-extended-full.ged"));
    assert.deepEqual(input.hypotheses, ["H0001", "H0002"]);
    const who = await peopleByName(w);
    assert.equal(Object.keys(who).length, 11);
    const h1 = await hypothesis(w, "H0001");
    assert.equal(h1.question, "Byl Matouš Lhoták otcem Václava?");
    assert.equal(h1.state, "open");
    assert.deepEqual(h1.variants.map((v: { label: string; claim: string }) => `${v.label}: ${v.claim}`), ["A: Matouš je otcem Václava", "B: Matouš je jeho strýc"]);
    assert.deepEqual([...h1.subject].sort(), [who["Václav Lhoták"], who["Matouš Lhoták"], who["Anna Tichá"], who["Ludmila Lhotáková"]].sort());
    const note = h1.notes.map((n: { text: string }) => n.text).join("\n");
    assert.match(note, /gift-extended-full\.ged.*H0001/);
    assert.match(note, /Dům Lhotáků stál v Lhotě\./);
    // Karel shown: the family's hypothesis joined to him by his number in the file (its question not in the file: the
    // app writes a note of the question at an edge's person only — said by the join)
    const h2 = await hypothesis(w, "H0002");
    assert.equal(h2.question, "Napojení rodiny mimo strom na Karel Lhoták (hypotéza H0002 souboru)");
    assert.ok(h2.subject.includes(who["Karel Lhoták"]));
    assert.ok(h2.subject.includes(who["Jiří Lhoták"]));

    // of the research of Žofie: Matouš's family an island the hypothesis would join to Václav
    await w.ok(["research", "new", "Předci Žofie", "--person", who["Žofie Lhotáková"]!]);
    const island = (await w.ok(["edge", who["Matouš Lhoták"]!, "--json"])).json.edges[0].island;
    assert.equal(island.people, 3);
    assert.deepEqual(island.hypotheses, [{ id: "H0001", joins: [who["Václav Lhoták"]] }]);
  } finally {
    w.cleanup();
  }
});

test("the app's gift, the living protected: a family joined to a living person by a note alone comes in as an island, no error", opts, async () => {
  const w = new World();
  Object.assign(w.env, clock.env);
  try {
    await w.withTree("Lhota");
    const { input } = await intake(w, path.join(FIXTURES, "gift-extended-initials.ged"));
    assert.deepEqual(input.problems ?? [], []);
    const who = await peopleByName(w);
    assert.equal(Object.keys(who).length, 11);
    const h1 = await hypothesis(w, "H0001");
    assert.ok(h1.subject.includes(who["Václav Lhoták"]));
    // Karel (living) as the file names him; the hypothesis about the family alone
    const h2 = await hypothesis(w, "H0002");
    assert.equal(h2.question, "Napojení rodiny mimo strom na K. L. (hypotéza H0002 souboru)");
    assert.deepEqual([...h2.subject].sort(), [who["Jiří Lhoták"], who["Zdeňka Lhotáková"], who["Ondřej Lhoták"]].sort());
    assert.deepEqual(h2.variants.map((v: { label: string }) => v.label), ["A", "B"]);
    // the people keep the file's note
    const jiri = (await w.ok(["person", "show", who["Jiří Lhoták"]!, "--json"])).json.person;
    assert.match(jiri.notes.map((n: { text: string }) => n.text).join("\n"), /možné napojení na K\. L\., hypotéza H0002/);

    await w.ok(["research", "new", "Předci Žofie", "--person", who["Žofie Lhotáková"]!]);
    const island = (await w.ok(["edge", who["Jiří Lhoták"]!, "--json"])).json.edges[0].island;
    assert.equal(island.people, 3);
  } finally {
    w.cleanup();
  }
});

test("another program's file carrying the trace: in another language, decomposed, a non-Latin script; its marks not reported as not taken", opts, async () => {
  const w = new World();
  Object.assign(w.env, clock.env);
  try {
    await w.withTree("Lhota");
    const nfd = (s: string) => s.normalize("NFD");
    const ged = [
      "0 HEAD", "1 SOUR OTHER", "1 GEDC", "2 VERS 5.5.1", "1 CHAR UTF-8",
      "0 @I1@ INDI", `1 NAME ${nfd("Václav /Lhoták/")}`, "1 SEX M", "1 REFN P0004",
      `1 NOTE ${nfd("Forschungshypothese H0007 (offen) – Был ли Матвей отцом Вацлава?")}`,
      `2 CONT ${nfd("Versionen: A – Матвей отец; B – Матвей дядя")}`,
      "2 CONT Mögliche Verbindung: Матвей Лготак",
      "1 _STROM_EDGE parents", "2 _SCOPE in", "2 _HYPO H0007", "3 _JOIN P0101", "4 _VAR A",
      "0 @I2@ INDI", "1 NAME Матвей /Лготак/", "1 SEX M", "1 REFN P0101",
      `1 NOTE ${nfd("Familie außerhalb des Stammbaums (Forschung): mögliche Verbindung zu Václav Lhoták, Hypothese H0007")}`,
      "1 _STROM_ISLAND 1", "2 _HYPO H0007", "3 _JOIN P0004", "3 _VAR A",
      "0 TRLR",
    ].join("\n");
    const file = path.join(w.dir, "andere.ged");
    fs.writeFileSync(file, ged + "\n");
    const r = await w.ok(["intake", file, "--json"]);
    const input = r.json.inputs[0];
    assert.deepEqual(input.hypotheses, ["H0001"]);
    assert.equal(input.notTaken?.tags?._STROM_EDGE, undefined);
    assert.equal(input.notTaken?.tags?._STROM_ISLAND, undefined);
    const h = await hypothesis(w, "H0001");
    assert.equal(h.question, "Был ли Матвей отцом Вацлава?");
    assert.deepEqual(h.variants.map((v: { label: string; claim: string }) => `${v.label}: ${v.claim}`), ["A: Матвей отец", "B: Матвей дядя"]);
    assert.deepEqual([...h.subject].sort(), ["P0001", "P0002"]);
    // said where a person runs it (in the research's language: Czech here)
    const said = await w.ok(["intake", path.join(FIXTURES, "gift-extended-full.ged")]);
    assert.match(said.out, /\n {2}Otevřené hypotézy výzkumu, které nesl, převzaty: H0002, H0003\n/);
  } finally {
    w.cleanup();
  }
});
