// A person's family tree, extended for going on with the research (spec 163 U2): beside the cut, each family off the
// tree an open hypothesis would join to someone of the cut, whole, with the trace of that join alone — the Strom app's
// rule (group A); the families no hypothesis joins to the cut (B), the partners' other side (D) and the rest stay out.

import { test, after } from "node:test";
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { World, hasGit } from "../helpers.ts";
import { fixedClock } from "../fixed-clock.ts";
import { validateGedcom } from "../../src/gedcom/validate.ts";

const opts = { skip: !hasGit };
const clock = fixedClock();
after(() => clock.stop());

/**
 * Žofie (P1, living) of the research; her father Karel (P2, living), mother Marta (P3), grandfather Václav (P4);
 * Václav's second wife Eva (P5) and her father Ivo (P6, the partners' other side). Off the tree: Matouš, Anna and
 * Ludmila (P7–P9), maybe Václav's parents and sister (H0001); Ondřej (P10, living) and his father Jiří (P11), maybe
 * Karel's brother (H0002); Tomáš (P12), maybe Ivo's brother (H0003: joined to someone outside the cut); Oto (P13)
 * whom no hypothesis joins.
 */
async function world(): Promise<World> {
  const w = new World();
  await w.ready("world", async () => {
    Object.assign(w.env, clock.env);
    await w.withTree("Lhotákovi");
    await w.ok(["research", "new", "Předci Žofie", "--new-person", "Žofie /Lhotáková/", "--sex", "F", "--born", "1990"]);
    await w.ok(["person", "add", "Karel /Lhoták/", "--sex", "M", "--born", "1955"]);
    await w.ok(["person", "add", "Marta /Hrubá/", "--sex", "F", "--born", "1958", "--died", "2010"]);
    await w.ok(["person", "add", "Václav /Lhoták/", "--sex", "M", "--born", "1920", "--died", "1990"]);
    await w.ok(["person", "add", "Eva /Malá/", "--sex", "F", "--born", "1925", "--died", "1999"]);
    await w.ok(["person", "add", "Ivo /Malý/", "--sex", "M", "--born", "1895", "--died", "1960"]);
    await w.ok(["family", "add", "--partner", "P2", "--partner", "P3", "--child", "P1"]);
    await w.ok(["family", "add", "--partner", "P4", "--child", "P2"]);
    await w.ok(["family", "add", "--partner", "P4", "--partner", "P5"]);
    await w.ok(["family", "add", "--partner", "P6", "--child", "P5"]);
    await w.ok(["person", "add", "Matouš /Lhoták/", "--sex", "M", "--born", "1890", "--died", "1950"]);
    await w.ok(["person", "add", "Anna /Tichá/", "--sex", "F", "--born", "1893", "--died", "1960"]);
    await w.ok(["person", "add", "Ludmila /Lhotáková/", "--sex", "F", "--born", "1922", "--died", "2001"]);
    await w.ok(["family", "add", "--partner", "P7", "--partner", "P8", "--child", "P9"]);
    await w.ok(["person", "add", "Ondřej /Lhoták/", "--sex", "M", "--born", "1950"]);
    await w.ok(["person", "add", "Jiří /Lhoták/", "--sex", "M", "--born", "1921", "--died", "1980"]);
    await w.ok(["family", "add", "--partner", "P11", "--child", "P10"]);
    await w.ok(["person", "add", "Tomáš /Malý/", "--sex", "M", "--born", "1897", "--died", "1970"]);
    await w.ok(["person", "add", "Oto /Lhota/", "--sex", "M", "--born", "1880", "--died", "1940"]);
    await w.ok(["hypothesis", "add", "Byl Matouš Lhoták otcem Václava?", "--about", "P4", "--about", "P7", "--variant", "A: ano, a dědem Karla Lhotáka (P0002)", "--variant", "B: ne"]);
    await w.ok(["hypothesis", "add", "Je Ondřej bratrancem Karla?", "--about", "P2", "--about", "P10", "--variant", "A: ano", "--variant", "B: ne"]);
    await w.ok(["hypothesis", "add", "Byl Tomáš bratrem Iva?", "--about", "P6", "--about", "P12", "--variant", "A: ano", "--variant", "B: ne"]);
  });
  return w;
}

/** The INDI records of a file by their REFN (P…). */
function records(text: string): Map<string, string> {
  const out = new Map<string, string>();
  for (const rec of text.split(/\n(?=0 )/)) {
    const refn = /\n1 REFN (P\d+)/.exec(rec)?.[1];
    if (rec.startsWith("0 @") && / INDI\b/.test(rec.split("\n")[0]!) && refn) out.set(refn, rec);
  }
  return out;
}

const people = (text: string) => (text.match(/^0 @[^@]+@ INDI/gm) ?? []).length;

test("--extended: the families an open hypothesis joins to the cut, whole, with the trace of the join; the rest stays out", opts, async () => {
  const w = await world();
  try {
    const plain = path.join(w.dir, "plain.ged");
    const r0 = await w.ok(["export", "gedcom", "--person", "P1", "--for", "strom", "--living", "full", "--out", plain, "--json"]);
    const before = fs.readFileSync(plain, "utf8");
    // without it: the cut of today, nothing of the research
    assert.equal(r0.json.person.extended, undefined);
    assert.doesNotMatch(before, /Matouš|Ondřej|Tomáš|Oto|_STROM_EDGE|_STROM_ISLAND|H0001/);
    assert.equal(people(before), 5, "Žofie, Karel, Marta, Václav, Eva");

    const file = path.join(w.dir, "extended.ged");
    const r = await w.ok(["export", "gedcom", "--person", "P1", "--extended", "--for", "strom", "--living", "full", "--out", file, "--json"]);
    const text = fs.readFileSync(file, "utf8");
    assert.deepEqual(r.json.person.extended, { families: 2, people: 5 });
    assert.equal(people(text), 10);
    assert.deepEqual(validateGedcom(text).filter((f) => f.level === "error"), []);
    const rec = records(text);
    // group A whole (Matouš's family; Ondřej with his father); B (Oto) and the partners' other side (Ivo's Tomáš) not
    for (const id of ["P0007", "P0008", "P0009", "P0010", "P0011"]) assert.ok(rec.has(id), id);
    for (const id of ["P0006", "P0012", "P0013"]) assert.ok(!rec.has(id), id);
    // the person of the cut: the hypothesis as a note, the marks of its edge
    const vaclav = rec.get("P0004")!;
    assert.match(vaclav, /1 NOTE Hypotéza výzkumu H0001 \(otevřená\) – Byl Matouš Lhoták otcem Václava\?\n2 CONT Verze: A – ano, a dědem Karla Lhotáka \(P0002\); B – ne\n2 CONT Možné napojení: Matouš Lhoták\n/);
    assert.match(vaclav, /\n1 _STROM_EDGE parents\n2 _SCOPE \w+\n2 _HYPO H0001\n3 _JOIN P0007\n/);
    // the family's people: to whom and by which hypothesis, as a note and the island's marks
    // (the variant names Karel by his number in its words alone: no join — the app's rule, the hypothesis's fields)
    assert.match(rec.get("P0007")!, /1 NOTE Rodina mimo strom \(výzkum\): možné napojení na Václav Lhoták, hypotéza H0001\n1 _STROM_ISLAND 3\n2 _HYPO H0001\n3 _JOIN P0004\n1 /);
    assert.match(rec.get("P0009")!, /_STROM_ISLAND 3\n2 _HYPO H0001\n3 _JOIN P0004\n1 /);
    assert.doesNotMatch(text, /možné napojení na Karel Lhoták, hypotéza H0001/);
    assert.match(rec.get("P0011")!, /možné napojení na Karel Lhoták, hypotéza H0002\n1 _STROM_ISLAND 2\n2 _HYPO H0002\n3 _JOIN P0002\n/);
    assert.match(rec.get("P0002")!, /1 NOTE Hypotéza výzkumu H0002 \(otevřená\) – Je Ondřej bratrancem Karla\?/);
    // only the trace of the joins: no other work of the research, the file tied to none of it
    assert.doesNotMatch(text, /H0003|_STROM_HYPO|_STROM_TASK|_STROM_TREE|_HELD|_TEST/);

    // the file for any program: the notes alone
    const std = path.join(w.dir, "standard.ged");
    await w.ok(["export", "gedcom", "--person", "P1", "--extended", "--for", "standard", "--living", "full", "--out", std]);
    const plainText = fs.readFileSync(std, "utf8");
    assert.match(plainText, /1 NOTE Rodina mimo strom \(výzkum\): možné napojení na Václav Lhoták, hypotéza H0001/);
    assert.doesNotMatch(plainText, /_STROM_/);
    assert.deepEqual(validateGedcom(plainText, { strict: true }).filter((f) => f.level === "error"), []);

    // said where a person runs it
    const said = await w.ok(["export", "gedcom", "--person", "P1", "--extended", "--living", "full", "--out", path.join(w.dir, "said.ged")]);
    assert.match(said.out, /rozšířený pro výzkum: 2 rodiny mimo strom \(5 osob\)/);
    // --extended goes with --person
    const alone = await w.run(["export", "gedcom", "--extended", "--json"]);
    assert.notEqual(alone.code, 0);
    assert.match(alone.out + alone.err, /--extended goes with --person/);
  } finally {
    w.cleanup();
  }
});

test("--extended protects the living as the rest of the file: never pointed at, named as the file names them", opts, async () => {
  const w = await world();
  try {
    const file = path.join(w.dir, "initials.ged");
    await w.ok(["export", "gedcom", "--person", "P1", "--extended", "--for", "strom", "--out", file]);
    const text = fs.readFileSync(file, "utf8");
    assert.deepEqual(validateGedcom(text).filter((f) => f.level === "error"), []);
    // Karel and Ondřej living: no note or mark of theirs, never named in another's, never pointed at (their numbers
    // stay only as the file's own links of the families, as in any protected file)
    assert.doesNotMatch(text, /Karl|Karel|Ondřej|_JOIN P0002|_JOIN P0010|\(P0002\)/);
    assert.match(text, /\n1 NOTE Rodina mimo strom \(výzkum\): možné napojení na Václav Lhoták, hypotéza H0001\n1 _STROM_ISLAND 3\n2 _HYPO H0001\n3 _JOIN P0004\n1 /);
    assert.doesNotMatch(text, /K\. L\., hypotéza H0001/);
    assert.doesNotMatch(text, /H0002 \(otevřená\)/);
    // Václav's hypothesis: Karel by his initials, in the text of a variant too, his number after them gone with its brackets
    assert.match(text, /2 CONT Verze: A – ano, a dědem K\. L\.; B – ne\n/);
    // Jiří, of a family joined to living Karel: by his initials, no mark pointing at him
    const jiri = /0 @[^@]+@ INDI\n1 NAME Jiří[\s\S]*?(?=\n0 )/.exec(text)![0];
    assert.match(jiri, /1 NOTE Rodina mimo strom \(výzkum\): možné napojení na K\. L\., hypotéza H0002/);
    assert.doesNotMatch(jiri, /_STROM_ISLAND/);

    // omit: the living left out; said as left out
    const omit = path.join(w.dir, "omit.ged");
    const r = await w.ok(["export", "gedcom", "--person", "P1", "--extended", "--for", "standard", "--living", "omit", "--out", omit, "--json"]);
    const o = fs.readFileSync(omit, "utf8");
    assert.doesNotMatch(o, /Karl|Karel|Ondřej|Žofie|P0002|P0010/);
    assert.match(o, /možné napojení na žijící osoba \(vynechána\), hypotéza H0002/);
    assert.match(o, /A – ano, a dědem žijící osoba \(vynechána\); B – ne/);
    assert.equal(r.json.person.extended.people, 4, "Ondřej left out");
  } finally {
    w.cleanup();
  }
});

test("--extended: a living person's name in the case forms that soften its consonant is none in a hypothesis either (B078)", opts, async () => {
  const w = await world();
  try {
    await w.ok(["person", "add", "Jitka /Lhotáková/", "--sex", "F", "--born", "1961"]);
    await w.ok(["family", "add", "--partner", "P4", "--child", "P14"]);
    await w.ok(["hypothesis", "add", "Psala Ludmila Jitce Lhotákové?", "--about", "P4", "--about", "P9", "--variant", "A: ano, Jitčin dopis to říká", "--variant", "B: ne"]);
    const file = path.join(w.dir, "soft.ged");
    await w.ok(["export", "gedcom", "--person", "P1", "--extended", "--for", "standard", "--out", file]);
    const text = fs.readFileSync(file, "utf8");
    assert.match(text, /Psala Ludmila J\. L\.\?/);
    assert.match(text, /A – ano, … dopis to říká/);
    assert.doesNotMatch(text, /Jit[kcč]/);
  } finally {
    w.cleanup();
  }
});

test("--extended joins by the hypothesis's fields alone: a person named by number in its words only brings no family", opts, async () => {
  const w = await world();
  try {
    // about Václav alone; Oto (P13, off the tree, no hypothesis joins him) named by his number in the question and a
    // variant only — the Strom app takes no join from words (spec 163 K1.5), nor does the extended cut
    await w.ok(["hypothesis", "add", "Byl Oto Lhota (P0013) strýcem Václava?", "--about", "P4", "--variant", "A: ano, Oto (P0013) je jeho strýc", "--variant", "B: ne"]);
    const file = path.join(w.dir, "words.ged");
    const r = await w.ok(["export", "gedcom", "--person", "P1", "--extended", "--for", "strom", "--living", "full", "--out", file, "--json"]);
    const text = fs.readFileSync(file, "utf8");
    assert.deepEqual(r.json.person.extended, { families: 2, people: 5 });
    assert.ok(!records(text).has("P0013"), "Oto stays out");
    assert.doesNotMatch(text, /H0004|_JOIN P0013/);
    // the tree's edge reads the words as before (the rule changed for the extended cut alone)
    const isle = (await w.ok(["edge", "P13", "--json"])).json.edges[0].island;
    assert.deepEqual(isle.hypotheses.map((h: { id: string }) => h.id), ["H0004"]);
  } finally {
    w.cleanup();
  }
});

test("--extended: the living in a hypothesis by the rules of every text of a protected file: a list under one surname, small letters, a partner's surname, another language, a nickname", opts, async () => {
  const w = await world();
  try {
    // living people of the cut and outside it; none of their given names is borne by anybody dead
    await w.ok(["person", "add", "Prokop /Lhoták/", "--sex", "M", "--born", "1962"]);
    await w.ok(["person", "add", "Kateřina /Kvrdlišová/", "--sex", "F", "--born", "1964"]);
    await w.ok(["family", "add", "--partner", "P14", "--partner", "P15"]);
    await w.ok(["family", "add", "--partner", "P4", "--child", "P14"]);
    await w.ok(["hypothesis", "add", "Psali prokop lhoták a Kateřina Lhotáková Ludmile?", "--about", "P4", "--about", "P9",
      "--variant", "A: ano, Prokop a Kateřina Lhotákovi to říkají", "--variant", "B: ne, Procopius Lhoták ji neznal, P. Lhoták (P0014) ano", "--variant", "C: Václav Lhoták a Jiří Lhoták ano"]);
    const file = path.join(w.dir, "rules.ged");
    await w.ok(["export", "gedcom", "--person", "P1", "--extended", "--for", "standard", "--out", file]);
    const text = fs.readFileSync(file, "utf8").replace(/\n\d CONC /g, "");
    assert.doesNotMatch(text, /prokop|kate[rř]in|procopi/iu);
    assert.doesNotMatch(text, /\d (?:NOTE|CONT) .*P0014/u, "nor their number in a text");
    assert.match(text, /H0004 \(otevřená\) – Psali P\. L\. a K\. K\. Ludmile\?\n2 CONT Verze: A – ano, P\. L\. a K\. K\. to říkají; B – ne, P\. L\. ji neznal, P\. L\. ano; C/);
    assert.match(text, /C – Václav Lhoták a Jiří Lhoták ano/, "the dead stay");
  } finally {
    w.cleanup();
  }
});
