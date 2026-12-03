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
import { Tree } from "../../src/core/tree.ts";
import { planTrace, readTrace } from "../../src/core/importtrace.ts";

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

/** The notes of the research's people that are a note of the trace (an anchor's or a family's): "P…: text". */
async function traceNotes(w: World): Promise<string[]> {
  const out: string[] = [];
  for (const id of Object.values(await peopleByName(w))) {
    const p = (await w.ok(["person", "show", id, "--json"])).json.person;
    for (const n of p.notes as { text: string }[]) if (/Hypotéza výzkumu H\d+|Research hypothesis H\d+|Rodina mimo strom \(výzkum\)/u.test(n.text)) out.push(`${id}: ${n.text}`);
  }
  return out;
}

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
    // the notes the hypotheses came from are theirs, not the people's (where they came from: the hypothesis's note)
    assert.deepEqual(await traceNotes(w), []);
    assert.match(h2.notes.map((n: { text: string }) => n.text).join("\n"), /gift-extended-initials\.ged.*H0002/);

    // the same file again: nothing doubled, no note of the trace on anybody
    await intake(w, path.join(FIXTURES, "gift-extended-initials.ged"));
    assert.equal((await w.ok(["hypothesis", "list", "--json"])).json.hypotheses.length, 2);
    assert.deepEqual(await traceNotes(w), []);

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

/** Whole characters as people see them: the boundaries of a text's graphemes. */
const graphemes = (s: string) => [...new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(s)].map((g) => g.segment);

/** A text cut at its end: a beginning of `whole` ending on a boundary of its characters, then "…". */
function cutOf(text: string, whole: string, max: number) {
  assert.ok([...text].length <= max, `${[...text].length} > ${max}`);
  assert.doesNotMatch(text, /�|[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/u);
  assert.ok(text.endsWith("…"));
  const head = text.slice(0, -1);
  assert.ok(whole.startsWith(head));
  // never half of a character: the beginning is whole graphemes of the whole text
  const all = graphemes(whole);
  assert.equal(all.slice(0, graphemes(head).length).join(""), head);
}

test("a question and a claim longer than a hypothesis holds: cut on whole characters, whole in its note; the people taken all the same", opts, async () => {
  const w = new World();
  Object.assign(w.env, clock.env);
  try {
    await w.withTree("Lhota");
    // a family emoji (five code points joined) across the question's limit (300) and a claim's (500); a decomposed
    // letter at the claim's
    const start = "Byl Matouš Lhoták otcem Václava? ";
    const question = `${start}${"x".repeat(296 - [...start].length)}👨‍👩‍👧 žluťoučký kůň 🐎 ${"dlouhý text s diakritikou 🧬📜 ".repeat(15)}konec 🏁`;
    const claimA = `Matouš je otcem Václava ${"y".repeat(498 - [..."Matouš je otcem Václava "].length)}${"é"}🌳 ${"velmi dlouhá varianta 👍 ".repeat(5)}`;
    assert.ok([...question].length > 700);
    // the file splits its long lines (CONC) anywhere, inside an emoji too
    const split = (tag: string, text: string) => {
      const cp = [...text];
      const parts: string[] = [];
      for (let i = 0; i < cp.length; i += 120) parts.push(cp.slice(i, i + 120).join(""));
      return [`${tag} ${parts[0]}`, ...parts.slice(1).map((p) => `2 CONC ${p}`)];
    };
    const ged = [
      "0 HEAD", "1 SOUR OTHER", "1 GEDC", "2 VERS 5.5.1", "1 CHAR UTF-8",
      "0 @I1@ INDI", "1 NAME Václav /Lhoták/", "1 SEX M", "1 REFN P0004",
      ...split("1 NOTE", `Hypotéza výzkumu H0001 (otevřená) – ${question}`),
      ...split("2 CONT", `Verze: A – ${claimA}; B – Matouš je jeho strýc`),
      "2 CONT Možné napojení: Matouš Lhoták",
      "1 _STROM_EDGE parents", "2 _SCOPE in", "2 _HYPO H0001", "3 _JOIN P0101",
      "0 @I2@ INDI", "1 NAME Matouš /Lhoták/", "1 SEX M", "1 REFN P0101",
      "1 NOTE Rodina mimo strom (výzkum): možné napojení na Václav Lhoták, hypotéza H0001",
      "1 _STROM_ISLAND 1", "2 _HYPO H0001", "3 _JOIN P0004",
      "0 TRLR",
    ].join("\n");
    const file = path.join(w.dir, "dlouha.ged");
    fs.writeFileSync(file, ged + "\n");
    const r = await w.ok(["intake", file, "--json"]);
    const input = r.json.inputs[0];
    assert.deepEqual(input.hypotheses, ["H0001"]);
    assert.equal(input.hypothesesSkipped, undefined);
    assert.equal(Object.keys(await peopleByName(w)).length, 2);
    const h = await hypothesis(w, "H0001");
    cutOf(h.question, question.normalize("NFC"), 300);
    cutOf(h.variants[0].claim, claimA.normalize("NFC"), 500);
    assert.equal(h.variants[1].claim, "Matouš je jeho strýc");
    // nothing lost: the whole question and claim in the hypothesis's note
    const note = h.notes.map((n: { text: string }) => n.text.replace(/^\(\d+\/\d+\) /u, "")).join("");
    assert.ok(note.includes(question.normalize("NFC").slice(0, 200)));
    assert.ok(note.replace(/\s+/gu, "").includes(question.normalize("NFC").replace(/\s+/gu, "")));
    assert.ok(note.replace(/\s+/gu, "").includes(claimA.normalize("NFC").replace(/\s+/gu, "")));
    assert.deepEqual(await traceNotes(w), []);
  } finally {
    w.cleanup();
  }
});

test("a note that is not the trace alone stays the person's; a hypothesis that cannot be one is skipped, its note kept", opts, async () => {
  const w = new World();
  Object.assign(w.env, clock.env);
  try {
    await w.withTree("Lhota");
    const ged = [
      "0 HEAD", "1 SOUR OTHER", "1 GEDC", "2 VERS 5.5.1", "1 CHAR UTF-8",
      "0 @I1@ INDI", "1 NAME Václav /Lhoták/", "1 SEX M", "1 REFN P0004",
      "1 NOTE Hypotéza výzkumu H0001 (otevřená) – Byl Matouš otcem Václava?",
      "1 _STROM_EDGE parents", "2 _SCOPE in", "2 _HYPO H0001", "3 _JOIN P0101",
      "0 @I2@ INDI", "1 NAME Matouš /Lhoták/", "1 SEX M", "1 REFN P0101",
      // words of its own beside the trace's line: the person's note
      "1 NOTE Mlynář v Lhotě.", "2 CONT Rodina mimo strom (výzkum): možné napojení na Václav Lhoták, hypotéza H0001",
      "0 TRLR",
    ].join("\n");
    const file = path.join(w.dir, "smisena.ged");
    fs.writeFileSync(file, ged + "\n");
    const input = (await w.ok(["intake", file, "--json"])).json.inputs[0];
    assert.deepEqual(input.hypotheses, ["H0001"]);
    const who = await peopleByName(w);
    assert.deepEqual(await traceNotes(w), [`${who["Matouš Lhoták"]}: Mlynář v Lhotě.\nRodina mimo strom (výzkum): možné napojení na Václav Lhoták, hypotéza H0001`]);

    // one no hypothesis can be even cut (a claim of nothing): skipped, its notes stay the people's, the rest taken
    const tree = Tree.open(w.cwd, w.env);
    const { parseGedcomText } = await import("../../src/gedcom/parse.ts");
    const { records } = parseGedcomText(ged);
    const trace = readTrace(records.filter((x) => x.tag === "INDI"), (n) => n.value);
    assert.equal(trace.notes.size, 1, "the anchor's note alone is the trace alone");
    trace.hypotheses.get("H0001")!.variants = [{ label: "A", claim: "" }, { label: "B", claim: "ne" }];
    // (about Václav alone: not the hypothesis the research has already)
    const plan = planTrace(tree, trace, { person: () => "P0001", numbered: () => undefined }, "x.ged");
    assert.deepEqual(plan.make, []);
    assert.equal(plan.taken.has("H0001"), false);
    assert.deepEqual(plan.skipped.map((s) => s.id), ["H0001"]);
    assert.match(plan.skipped[0]!.why, /claim/);
  } finally {
    w.cleanup();
  }
});
