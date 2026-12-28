// What the user puts back in the Strom app after sending it away, and what they take off a record's birth (the check of
// 1.46.0-beta.1 with the app's 3.41): a note, a line of one, a name taken off, sent, back by the app's undo (or typed
// again) and sent is the research's again; someone removed comes back with their family; a question of a deletion put
// back closes itself; a third value beside an open question never hides the second. And the other way round: a window
// that does not know of the deletion puts nothing back, a fact in the app's own words is no note of the user's.
// Made-up names only.

import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { World, hasGit } from "../helpers.ts";
import { Tree } from "../../src/core/tree.ts";
import { exportGedcom } from "../../src/gedcom/export.ts";
import { STROM_APP_BETA_URL } from "../../src/core/stromapp.ts";
import { receiveTree, receivedAll } from "../../src/core/sync.ts";
import { noteWhole, type Conflict, type Family, type Person, type Place } from "../../src/core/model.ts";

const opts = { skip: !hasGit, timeout: 180_000 };
const PERSON = { tty: true };
const FROM_APP = { env: { STROM_FOR_APP: "1" } };
/** An agent's sync of the file: a record's fact changed there is asked about (the person's own send writes it, B091). */
const ASKS = { env: { CLAUDECODE: "1" } };

const open = (w: World) => Tree.open(w.cwd, w.env);
const head = (w: World) => execFileSync("git", ["rev-parse", "HEAD"], { cwd: w.cwd, encoding: "utf8" }).trim();
const person = (w: World, id: string) => open(w).get<Person>(id)!;
const family = (w: World, id: string) => open(w).get<Family>(id)!;
const facts = (r: Person | Family, kind: string) => r.events.filter((e) => e.kind === kind && !e.retracted);
const waits = (w: World) => open(w).list<Conflict>("conflict").filter((x) => x.state === "open" && !x.retracted);

/**
 * Josef (P1: a birth of S1, an occupation of no record, a second name of S1, a second name of none) and Anna (P2: a death
 * of no record, its age and cause), married (F1, no record) with Karel (P3: a christening of S3 with a godfather) and
 * Marie (P4: nothing of a record); Jan (P5: nothing); Marie's marriage with Petr (F2, P6: no record, no child); Tomáš and Eva (P7, P8) with Vít (P9, F3: no record).
 */
async function setUp(): Promise<World> {
  const w = new World();
  await w.ready("setUp", async () => {
    await w.withTree("Lhotákovi");
    await w.ok(["lang", "cs"]);
    await w.ok(["source", "add", "Narození Josefa Lhotáka 1812", "--kind", "birth", "--transcript", "Josef, syn Jana Lhotáka."]); // S0001
    await w.ok(["source", "add", "Křest Karla Lhotáka 1840", "--kind", "baptism", "--transcript", "Karel, syn Josefa Lhotáka."]); // S0002
    await w.ok(["person", "add", "Josef /Lhoták/", "--sex", "M"], PERSON);
    await w.ok(["event", "add", "P1", "BIRT", "--date", "1812", "--place", "Lhota", "--cite", "S1"], PERSON); // E0001
    await w.ok(["event", "add", "P1", "OCCU", "--value", "tkadlec", "--date", "1850"], PERSON); // E0002
    await w.ok(["name", "add", "P1", "Joseph /Lhottak/", "--cite", "S1"], PERSON);
    await w.ok(["person", "add", "Anna /Lhotecká/", "--sex", "F"], PERSON);
    await w.ok(["event", "add", "P2", "DEAT", "--date", "1870", "--place", "Lhota", "--age", "55", "--cause", "souchotiny"], PERSON); // E0003
    await w.ok(["person", "add", "Karel /Lhoták/", "--sex", "M"], PERSON);
    await w.ok(["event", "add", "P3", "CHR", "--date", "1840", "--place", "Lhota", "--cite", "S2", "--with", "godparent:Matěj Lhotský"], PERSON); // E0004
    await w.ok(["person", "add", "Marie /Lhotáková/", "--sex", "F"], PERSON);
    await w.ok(["person", "add", "Jan /Lhoták/", "--sex", "M"], PERSON);
    await w.ok(["person", "add", "Petr /Lhotský/", "--sex", "M"], PERSON);
    await w.ok(["family", "add", "--partner", "P1", "--partner", "P2", "--child", "P3", "--child", "P4"], PERSON);
    await w.ok(["event", "add", "F1", "MARR", "--date", "1835", "--place", "Lhota", "--with", "witness:Václav Lhotský"], PERSON); // E0005
    await w.ok(["family", "add", "--partner", "P6", "--partner", "P4"], PERSON);
    await w.ok(["event", "add", "F2", "MARR", "--date", "1865", "--place", "Lhota"], PERSON); // E0006
    for (const [n, s] of [["Tomáš /Lhotský/", "M"], ["Eva /Lhotská/", "F"], ["Vít /Lhotský/", "M"]] as const) await w.ok(["person", "add", n, "--sex", s], PERSON); // P0007–P0009
    await w.ok(["family", "add", "--partner", "P7", "--partner", "P8", "--child", "P9"], PERSON);
  });
  return w;
}

/** The research as the app is given it, in one tree of the app. */
const given = (w: World, tree = "treeA") => exportGedcom(open(w), { for: "strom", head: head(w), verify: new Map() }).text.replace("1 SOUR STROM_RESEARCH", "1 SOUR STROM").replace(/^(1 _STROM_HEAD .*\r?\n)/mu, `$11 _STROM_APP_TREE ${tree}\n`);
let sent = 0;
/** A send of the app through its inbox, written as the bridge writes it (or by an agent). */
async function send(w: World, text: string, as: { env: Record<string, string> } = FROM_APP): Promise<any> {
  const marked = text.replace(/^(1 _STROM_APP_TREE .*\r?\n)/mu, `$11 _STROM_SENT s${++sent}\n`);
  const r = receiveTree(w.cwd, w.env, marked, { plan: false });
  const out = await w.ok(["sync", r.file, "--apply", "--json"], as);
  return { ...out.json, intake: r.intake };
}
/** The copy as it is after that send: the user's further edits stand on it. */
const since = (text: string, intake: string) => text.replace(/^1 _STROM_SINCE .*\r?\n/mu, "").replace(/^(1 _STROM_APP_TREE .*\r?\n)/mu, `$11 _STROM_SINCE ${intake}\n`);
/** The record of a person or a family by its REFN, edited. */
const inRecord = (t: string, refn: string, edit: (r: string) => string) => {
  const out = t.split(/\n(?=0 )/u).map((r) => (r.startsWith(`0 @${refn}@ `) ? edit(r) : r)).join("\n");
  assert.ok(out !== t, `an edit of ${refn}`);
  return out;
};
/** A block of a record (its line and what is under it) out. */
const without = (r: string, line: RegExp) => {
  const lines = r.split("\n");
  const i = lines.findIndex((l) => line.test(l));
  assert.ok(i >= 0, `${line} in ${r}`);
  const level = Number(lines[i]![0]);
  let j = i + 1;
  while (j < lines.length && Number(lines[j]![0]) > level) j++;
  return [...lines.slice(0, i), ...lines.slice(j)].join("\n");
};
const xref = (t: string, id: string) => (assert.ok(t.includes(`\n0 @${id}@ `)), `@${id}@`);
/** Someone deleted in the app: their record and every line that names them. */
const withoutPerson = (t: string, id: string) => {
  const x = xref(t, id);
  return t.split(/\n(?=0 )/u).filter((r) => !r.startsWith(`0 ${x} `)).join("\n").split("\n").filter((l) => !new RegExp(`^1 (HUSB|WIFE|CHIL) ${x}$`, "u").test(l)).join("\n");
};
/** The app loaded the research and sent one edit (Jan's occupation): from then on strom knows what this copy has. */
async function used(w: World): Promise<{ text: string; intake: string }> {
  const text = inRecord(given(w), "P0005", (r) => r.replace("\n1 REFN P0005", "\n1 OCCU mlynář\n1 REFN P0005"));
  const r = await send(w, text);
  assert.equal(r.changes.length, 1, JSON.stringify(r.changes));
  return { text: since(text, r.intake), intake: r.intake };
}
const said = (r: any) => (r.changes as any[]).map((c) => `${c.kind} ${c.action}`);
/** What the window's data hold, said by a newer app (_STROM_BASE). */
const base = (text: string, b: string) => text.replace(/^1 _STROM_BASE .*\r?\n/mu, "").replace(/^(1 _STROM_APP_TREE .*\r?\n)/mu, `$11 _STROM_BASE ${b}\n`);

const notes = (r: Person | Family) => r.notes.map((n) => noteWhole(n));
/** The copy after its send, the window saying it stands on it (the app from 3.41). */
const on = (text: string, intake: string) => base(since(text, intake), intake);
const add = (t: string, refn: string, lines: string) => inRecord(t, refn, (r) => r.replace(`\n1 REFN ${refn}`, `\n${lines}\n1 REFN ${refn}`));

const LONG = "Vyučil se ve Lhotě.\nRoku 1850 koupil chalupu.\nZemřel jako vdovec.";
/** Notes (P2 one, P1 three lines, F1 one), a story (P3), an e-mail (P5), a place's position; everything the app may take off. */
async function withWords(): Promise<{ w: World; text: string; intake: string }> {
  const w = await setUp();
  await w.ok(["note", "add", "P2", "Pocházela z mlýna pod Lhotou."], PERSON);
  await w.ok(["note", "add", "P1", LONG], PERSON);
  await w.ok(["name", "add", "P1", "Jozef /Lhoták/"], PERSON);
  await w.ok(["note", "add", "F1", "Žili na výměnku."], PERSON);
  let t = add(add(given(w), "P0003", "1 _STORY\n2 TYPE vypraveni\n2 TEXT Karel byl tkadlec."), "P0005", "1 EMAIL jan@@example.org");
  t = t.replace(/\n2 PLAC Lhota(?=\r?\n)/gu, "\n2 PLAC Lhota\n3 MAP\n4 LATI N49.5\n4 LONG E15.25").replace(/^(1 _STROM_APP_TREE .*\r?\n)/mu, "$11 _STROM_FIELDS contact,titles,source.fields,citation.main,media.date,houses,place.map\n");
  const r = await send(w, t);
  return { w, text: on(t, r.intake), intake: r.intake };
}

const lhota = (w: World) => open(w).list<Place>("place").find((p) => p.names[0]!.name === "Lhota")!;
const WORDS: { what: string; off: (t: string) => string; there: (w: World) => unknown }[] = [
  { what: "a note", off: (t) => inRecord(t, "P0002", (r) => without(r, /^1 NOTE Pocházela/u)), there: (w) => notes(person(w, "P0002")) },
  { what: "a line of a longer note", off: (t) => inRecord(t, "P0001", (r) => without(r, /^2 CONT Roku 1850/u)), there: (w) => notes(person(w, "P0001")) },
  { what: "the first line of a longer note", off: (t) => inRecord(t, "P0001", (r) => r.replace("1 NOTE Vyučil se ve Lhotě.\n2 CONT Roku", "1 NOTE Roku")), there: (w) => notes(person(w, "P0001")) },
  { what: "a couple's note", off: (t) => inRecord(t, "F0001", (r) => without(r, /^1 NOTE Žili/u)), there: (w) => notes(family(w, "F0001")) },
  { what: "another name", off: (t) => inRecord(t, "P0001", (r) => without(r, /^1 NAME Jozef/u)), there: (w) => person(w, "P0001").names.map((n) => `${n.given} ${n.surname}`) },
  { what: "a story", off: (t) => inRecord(t, "P0003", (r) => without(r, /^1 _STORY/u)), there: (w) => person(w, "P0003").story?.text },
  { what: "an e-mail", off: (t) => inRecord(t, "P0005", (r) => without(r, /^1 EMAIL/u)), there: (w) => person(w, "P0005").contact?.emails },
  { what: "the position of a place", off: (t) => t.replace(/\n3 MAP\n4 LATI [^\n]*\n4 LONG [^\n]*/gu, ""), there: (w) => lhota(w).coords && [lhota(w).coords!.lat, lhota(w).coords!.lon] },
];
for (const c of WORDS)
  test(`taken off, sent, put back and sent: ${c.what} is the research's again`, opts, async () => {
    const { w, text } = await withWords();
    try {
      const was = c.there(w);
      assert.ok(was);
      const gone = await send(w, c.off(text));
      assert.notDeepEqual(c.there(w), was, JSON.stringify(gone.changes));
      const back = await send(w, on(text, gone.intake));
      assert.deepEqual(c.there(w), was, JSON.stringify(back.changes));
      // and nothing more
      const again = await send(w, on(text, back.intake));
      assert.deepEqual([again.changes, waits(w)], [[], []]);
      // the undo of the second send takes it off again
      await w.ok(["sync", "undo", back.input ?? receivedAll(w.cwd).find((r) => r.intake === back.intake)!.input!], PERSON);
      assert.notDeepEqual(c.there(w), was);
      assert.equal((await w.run(["check"])).code, 0);
    } finally {
      w.cleanup();
    }
  });

test("typed again the same after the app loaded the research without it: the note is the research's again", opts, async () => {
  const { w, text } = await withWords();
  try {
    await send(w, WORDS[0]!.off(text));
    assert.deepEqual(notes(person(w, "P0002")), []);
    const r = await send(w, add(given(w), "P0002", "1 NOTE Pocházela z mlýna pod Lhotou."));
    assert.deepEqual(notes(person(w, "P0002")), ["Pocházela z mlýna pod Lhotou."], JSON.stringify(r.changes));
  } finally {
    w.cleanup();
  }
});

for (const how of ["what it holds said", "not sure", "nothing said"] as const)
  test(`a window that never knew of the deletion brings no note, no line and no person back (${how})`, opts, async () => {
    const { w, text, intake } = await withWords();
    try {
      let gone = WORDS[1]!.off(WORDS[0]!.off(text));
      gone = withoutPerson(gone, "P0005");
      const r = await send(w, gone);
      assert.ok(person(w, "P0005").retracted, JSON.stringify(r.changes));
      const was = [notes(person(w, "P0001")), notes(person(w, "P0002"))];
      const old = how === "nothing said" ? since(text, r.intake).replace(/^1 _STROM_BASE .*\r?\n/mu, "") : base(since(text, r.intake), how === "not sure" ? "unsure" : intake);
      const late = await send(w, add(old, "P0004", "1 OCCU švadlena"));
      assert.deepEqual([notes(person(w, "P0001")), notes(person(w, "P0002"))], was, JSON.stringify(late.changes));
      assert.ok(person(w, "P0005").retracted, JSON.stringify(late.changes));
      assert.equal(facts(person(w, "P0004"), "OCCU").length, 1);
      const why = receivedAll(w.cwd).find((x) => x.intake === late.intake)!.notWritten!.find((x) => x.code === "person.removed")!;
      assert.equal(why.params?.window, how === "what it holds said" ? "other" : "unknown", JSON.stringify(why));
    } finally {
      w.cleanup();
    }
  });

/** A fact the app has no field for, as each language of the app writes it into the person's note. */
const RETIRED = ["Retirement: before 29 June 1952 · Lhota", "Odchod na odpočinek: před 29. 6. 1952 · Lhota", "Ruhestand: vor 29.6.1952 · Lhota", "Przejście na emeryturę: przed 29 czerwca 1952 · Lhota"];
test("a fact the app has no field for comes as a line of its note: no note of the user's; one word or a day more is", opts, async () => {
  const w = await setUp();
  try {
    await w.ok(["event", "add", "P5", "RETI", "--date", "BEF 29 JUN 1952", "--place", "Lhota"], PERSON);
    await w.ok(["note", "add", "P5", "Vychodil měšťanku."], PERSON);
    const text = given(w);
    const shown = (line: string) => {
      const r = inRecord(text, "P0005", (x) => without(without(x, /^1 RETI/u), /^1 NOTE/u));
      return add(r, "P0005", `1 NOTE Vychodil měšťanku.\n2 CONT ${line}`);
    };
    for (const line of RETIRED) {
      const r = await send(w, add(shown(line), "P0004", `1 OCCU švadlena ${RETIRED.indexOf(line)}`));
      assert.deepEqual(said(r).filter((x) => !x.startsWith("fact.")), [], JSON.stringify(r.changes));
      assert.deepEqual(notes(person(w, "P0005")), ["Vychodil měšťanku."]);
      assert.equal(facts(person(w, "P0005"), "RETI").length, 1);
    }
    for (const line of ["Odchod na odpočinek: před 28. 6. 1952 · Lhota", "Odchod na odpočinek: před 29. 6. 1952 · Lhota, z pily", "Odchod na odpočinek: po 29. 6. 1952 · Lhota"]) {
      const w2 = await send(w, shown(line));
      assert.ok(notes(person(w, "P0005")).join("\n").includes(line.includes("z pily") ? "z pily" : line), JSON.stringify(w2.changes));
    }
  } finally {
    w.cleanup();
  }
});

test("someone removed, sent, put back by the app's undo and sent: back with their facts and family, what was edited with it too", opts, async () => {
  const { w, text } = await withWords();
  try {
    for (const id of ["P0009", "P0005"]) assert.ok(!person(w, id).retracted);
    const kids = () => family(w, "F0003").children.map((c) => c.person);
    const gone = await send(w, withoutPerson(withoutPerson(text, "P0009"), "P0005"));
    assert.ok(person(w, "P0009").retracted && person(w, "P0005").retracted, JSON.stringify(gone.changes));
    const edited = add(text, "P0009", "1 OCCU kovář");
    const back = await send(w, on(edited, gone.intake));
    assert.ok(!person(w, "P0009").retracted && !person(w, "P0005").retracted, JSON.stringify(back.changes));
    assert.deepEqual(said(back).sort(), ["fact.new add", "person.back add", "person.back add"].sort(), JSON.stringify(back.changes));
    assert.deepEqual([kids(), facts(person(w, "P0009"), "OCCU").length, facts(person(w, "P0005"), "OCCU").length], [["P0009"], 1, 0]);
    assert.deepEqual((await send(w, on(edited, back.intake))).changes, []);
    assert.match(given(w), /\n0 @P0009@ INDI/u);
    await w.ok(["sync", "undo", receivedAll(w.cwd).find((r) => r.intake === back.intake)!.input!], PERSON);
    assert.ok(person(w, "P0009").retracted && person(w, "P0005").retracted);
    assert.equal((await w.run(["check"])).code, 0);
  } finally {
    w.cleanup();
  }
});

for (const c of [
  { what: "the date", off: (r: string) => without(r, /^2 DATE 1812/u) },
  { what: "the place", off: (r: string) => without(r, /^2 PLAC Lhota/u) },
  { what: "the date and the place at once", off: (r: string) => without(without(r, /^2 DATE 1812/u), /^2 PLAC Lhota/u) },
])
  test(`taken off a birth a record gives: ${c.what} — asked about, put back the question closes`, opts, async () => {
    const { w, text } = await withWords();
    try {
      const r = await send(w, inRecord(text, "P0001", c.off), ASKS);
      assert.equal(waits(w).length, 1, JSON.stringify(r.changes));
      assert.equal(facts(person(w, "P0001"), "BIRT")[0]!.date, "1812");
      const back = await send(w, on(text, r.intake));
      assert.deepEqual(waits(w).map((x) => x.title), [], JSON.stringify(back.changes));
      assert.deepEqual((await send(w, on(text, back.intake))).changes, []);
    } finally {
      w.cleanup();
    }
  });

for (const c of [
  { what: "a child a record gives", off: (t: string) => inRecord(t, "F0001", (r) => without(r, /^1 CHIL @P0003@/u)) },
  { what: "a whole birth a record gives", off: (t: string) => inRecord(t, "P0001", (r) => without(r, /^1 BIRT/u)) },
  { what: "a name a record gives", off: (t: string) => inRecord(t, "P0001", (r) => without(r, /^1 NAME Joseph/u)) },
  { what: "someone a record gives", off: (t: string) => withoutPerson(t, "P0003") },
])
  test(`a deletion asked about, put back by the same window: the question closes itself, an older window leaves it — ${c.what}`, opts, async () => {
    const { w, text, intake } = await withWords();
    try {
      const r = await send(w, c.off(text));
      assert.equal(waits(w).length, 1, JSON.stringify(r.changes));
      const id = waits(w)[0]!.id;
      await send(w, base(add(since(text, r.intake), "P0004", "1 OCCU švadlena"), intake));
      assert.deepEqual(waits(w).map((x) => x.id), [id]);
      const back = await send(w, on(text, r.intake));
      assert.deepEqual(waits(w), [], JSON.stringify(back.changes));
      assert.ok(said(back).includes("deletion.back correct"));
      await w.ok(["sync", "undo", receivedAll(w.cwd).find((x) => x.intake === back.intake)!.input!], PERSON);
      assert.deepEqual(waits(w).map((x) => x.id), [id]);
      assert.equal((await w.run(["check"])).code, 0);
    } finally {
      w.cleanup();
    }
  });

test("both parents of a child taken off, sent, put back one after the other, each sent: no question of the child or of the parents stays; an older window leaves them", opts, async () => {
  const { w, text, intake } = await withWords();
  try {
    const none = inRecord(text, "F0001", (r) => without(r, /^1 CHIL @P0003@/u));
    const r = await send(w, none);
    assert.deepEqual(waits(w).map((x) => x.fact), ["CHIL"], JSON.stringify(waits(w)));
    // the app's undo gives the father back first: the child of him alone
    const one = none.replace(/\n(?=0 TRLR)/u, "\n0 @X9@ FAM\n1 HUSB @P0001@\n1 CHIL @P0003@\n");
    const half = await send(w, on(one, r.intake));
    const asked = waits(w).find((x) => x.fact === "FAMC");
    assert.ok(asked, JSON.stringify(half.changes));
    // a window that never had it so says nothing of it
    await send(w, base(add(since(text, half.intake), "P0004", "1 OCCU švadlena"), intake));
    assert.ok(waits(w).some((x) => x.id === asked.id));
    const back = await send(w, on(text, half.intake));
    assert.deepEqual(waits(w).map((x) => x.title), [], JSON.stringify(back.changes));
    assert.deepEqual(family(w, "F0001").children.map((c) => c.person), ["P0003", "P0004"]);
    assert.deepEqual((await send(w, on(text, back.intake))).changes, []);
    await w.ok(["sync", "undo", receivedAll(w.cwd).find((x) => x.intake === back.intake)!.input!], PERSON);
    assert.ok(waits(w).some((x) => x.id === asked.id));
    assert.equal((await w.run(["check"])).code, 0);
  } finally {
    w.cleanup();
  }
});

test("the main citation taken off by a window that did not have it from the research, put back: the question closes", opts, async () => {
  const { w, text } = await withWords();
  const APP = { env: { STROM_FOR_APP: "1", STROM_APP_VERSION: "99.0.0", STROM_APP_URL: STROM_APP_BETA_URL } };
  const app = (t: string) => t.replace(/^1 SOUR STROM\r?\n(?:2 .*\r?\n)*/mu, "1 SOUR STROM\n2 VERS 99.0.0\n");
  try {
    const first = await send(w, add(app(text), "P0004", "1 OCCU švadlena"), APP);
    const main = inRecord(add(app(text), "P0004", "1 OCCU švadlena"), "P0001", (r) => r.replace(/(\n1 BIRT[^]*?\n2 SOUR @S0001@)/u, "$1\n3 _STROM_MAIN Y"));
    // a send of another window set it: this one's file has it, the state it stands on does not
    const a = await send(w, on(main, first.intake), APP);
    const cited = () => facts(person(w, "P0001"), "BIRT")[0]!.citations.some((c) => c.main);
    assert.ok(cited(), JSON.stringify(a.changes));
    const off = await send(w, base(since(add(app(text), "P0004", "1 OCCU švadlena"), a.intake), first.intake), APP);
    assert.deepEqual(waits(w).map((x) => x.gone?.what), ["main"], JSON.stringify(off.changes));
    const back = await send(w, on(main, off.intake), APP);
    assert.deepEqual([waits(w).map((x) => x.title), cited()], [[], true], JSON.stringify(back.changes));
    assert.deepEqual((await send(w, on(main, back.intake), APP)).changes, []);
  } finally {
    w.cleanup();
  }
});

test("two windows give a record's birth two other years: both are asked about; the same window's next edit replaces its own", opts, async () => {
  const { w, text, intake } = await withWords();
  try {
    const year = (y: string) => inRecord(text, "P0001", (r) => r.replace("2 DATE 1812", `2 DATE ${y}`));
    const values = () => waits(w).map((x) => x.claims[1]!.value.match(/18\d\d/u)?.[0]).sort();
    const a = await send(w, year("1813"), ASKS);
    assert.deepEqual(values(), ["1813"], JSON.stringify(a.changes));
    const b = await send(w, base(since(year("1814"), a.intake), intake), ASKS);
    assert.deepEqual(values(), ["1813", "1814"], JSON.stringify(b.changes));
    const c = await send(w, on(year("1815"), b.intake), ASKS);
    assert.deepEqual(values(), ["1813", "1815"], JSON.stringify(c.changes));
    await send(w, on(year("1815"), c.intake), ASKS);
    assert.deepEqual(values(), ["1813", "1815"]);
    assert.equal((await w.run(["check"])).code, 0);
  } finally {
    w.cleanup();
  }
});

test("the second year from a window that sent something else after the first was asked about: it never had the first, both are asked about", opts, async () => {
  const { w, text, intake } = await withWords();
  try {
    const year = (t: string, y: string) => inRecord(t, "P0001", (r) => r.replace("2 DATE 1812", `2 DATE ${y}`));
    const values = () => waits(w).map((x) => x.claims[1]!.value.match(/18\d\d/u)?.[0]).sort();
    const a = await send(w, year(text, "1813"), ASKS);
    const more = add(text, "P0004", "1 OCCU švadlena");
    const b = await send(w, base(since(more, a.intake), intake));
    assert.deepEqual(values(), ["1813"], JSON.stringify(b.changes));
    const c = await send(w, on(year(more, "1814"), b.intake), ASKS);
    assert.deepEqual(values(), ["1813", "1814"], JSON.stringify(c.changes));
  } finally {
    w.cleanup();
  }
});

test("the date and the place taken off a record's birth while another deletion of that person waits: asked about too", opts, async () => {
  const { w, text } = await withWords();
  try {
    const name = inRecord(text, "P0001", (r) => without(r, /^1 NAME Joseph/u));
    const a = await send(w, name);
    assert.equal(waits(w).length, 1, JSON.stringify(a.changes));
    const both = inRecord(on(name, a.intake), "P0001", (r) => without(without(r, /^2 DATE 1812/u), /^2 PLAC Lhota/u));
    const b = await send(w, both);
    assert.deepEqual(waits(w).map((x) => x.fact).sort(), ["BIRT", "NAME"], JSON.stringify(b.changes));
    // the same again asks nothing more
    await send(w, on(both, b.intake));
    assert.equal(waits(w).length, 2);
    // after a load, its deletion kept in the app: still the one question
    await send(w, inRecord(given(w), "P0001", (r) => without(without(r, /^2 DATE 1812/u), /^2 PLAC Lhota/u)));
    assert.equal(waits(w).length, 2);
  } finally {
    w.cleanup();
  }
});

// ── a couple deleted in the app and put back (the check of 1.46.0, N1) ───────

/** The partnership deleted in the app, the parents of their children still: nothing of a couple, the app's mark. */
const noCouple = (t: string, refn: string) => inRecord(t, refn, (r) => r.replace(/\n1 (?:MARR|DIV|_STAT)[^\n]*(?:\n[2-9] [^\n]*)*/gu, "").concat("\n1 _STROM_NO_COUPLE Y"));
const withoutFamily = (t: string, refn: string) => t.split(/\n(?=0 )/u).filter((r) => !r.startsWith(`0 @${refn}@`)).join("\n");
const inputOf = (w: World, intake: string) => receivedAll(w.cwd).find((r) => r.intake === intake)!.input!;
/** The couple as the research has it: its mark, its withdrawal, its facts whole. */
const couple = (w: World, id: string) => {
  const f = family(w, id);
  return { noCouple: f.noCouple, retracted: !!f.retracted, partners: f.partners, children: f.children, events: f.events };
};
/** The weddings of F1 and F2 cite a family tree somebody gave (no record: a deletion takes them unasked). */
async function married(): Promise<{ w: World; text: string; intake: string }> {
  const w = await setUp();
  await w.ok(["source", "add", "Rodokmen od tety Lhotské", "--kind", "family-tree", "--transcript", "Josef a Anna, svatba 1835."]); // S0003
  await w.ok(["cite", "E5", "S3"], PERSON);
  await w.ok(["cite", "E6", "S3"], PERSON);
  const { text, intake } = await used(w);
  return { w, text: on(text, intake), intake };
}

for (const c of [
  { what: "with a wedding and children", id: "F0001", off: noCouple },
  { what: "with children, nothing of its own", id: "F0003", off: noCouple },
  { what: "with a wedding, no child", id: "F0002", off: withoutFamily },
])
  test(`a couple ${c.what}: deleted, sent, put back and sent — the same couple with its facts and their sources; the undo of that send takes it away again`, opts, async () => {
    const { w, text } = await married();
    try {
      const was = couple(w, c.id);
      const count = open(w).list<Family>("family").length;
      const gone = await send(w, c.off(text, c.id));
      assert.deepEqual(said(gone), ["couple.gone remove"], JSON.stringify(gone.changes));
      const away = couple(w, c.id);
      assert.ok(away.noCouple || away.retracted);
      const back = await send(w, on(text, gone.intake));
      assert.deepEqual(said(back), ["couple.back add"], JSON.stringify(back.changes));
      assert.deepEqual(couple(w, c.id), was);
      assert.equal(open(w).list<Family>("family").length, count);
      assert.doesNotMatch(given(w), /_STROM_NO_COUPLE/u);
      // the same tree again: nothing — from that send, and loaded anew
      assert.deepEqual((await send(w, on(text, back.intake))).changes, []);
      assert.deepEqual((await send(w, given(w))).changes, []);
      assert.deepEqual(waits(w), []);
      await w.ok(["sync", "undo", inputOf(w, back.intake)], PERSON);
      assert.deepEqual(couple(w, c.id), away);
      assert.equal((await w.run(["check"])).code, 0);
    } finally {
      w.cleanup();
    }
  });

test("a couple put back with an edit of its wedding: the same wedding edited; without the wedding: a couple, the wedding stays withdrawn", opts, async () => {
  const { w, text } = await married();
  try {
    const gone = await send(w, noCouple(text, "F0001"));
    const edited = inRecord(text, "F0001", (r) => r.replace("2 DATE 1835", "2 DATE 1836"));
    const back = await send(w, on(edited, gone.intake));
    assert.deepEqual(facts(family(w, "F0001"), "MARR").map((e) => [e.id, e.date]), [["E0005", "1836"]], JSON.stringify(back.changes));
    const off = await send(w, noCouple(on(edited, back.intake), "F0001"));
    assert.ok(family(w, "F0001").noCouple, JSON.stringify(off.changes));
    const bare = await send(w, on(inRecord(edited, "F0001", (r) => without(r, /^1 MARR/u)), off.intake));
    assert.deepEqual(said(bare), ["couple.back add"], JSON.stringify(bare.changes));
    assert.deepEqual([family(w, "F0001").noCouple, facts(family(w, "F0001"), "MARR")], [undefined, []]);
  } finally {
    w.cleanup();
  }
});

test("a couple put back whose partner the research withdrew since: the couple does not come back", opts, async () => {
  const { w, text } = await married();
  try {
    const gone = await send(w, noCouple(text, "F0001"));
    await w.ok(["person", "retract", "P2", "--reason", "nikdy nežila"], PERSON);
    const was = couple(w, "F0001");
    const back = await send(w, on(text, gone.intake));
    assert.ok(!said(back).some((x) => x.startsWith("couple.back")), JSON.stringify(back.changes));
    assert.deepEqual([couple(w, "F0001").noCouple, family(w, "F0001").events.find((e) => e.id === "E0005")], [was.noCouple, was.events.find((e) => e.id === "E0005")]);
  } finally {
    w.cleanup();
  }
});

for (const how of ["what it holds said", "not sure", "nothing said"] as const)
  test(`a window that has the couple from before its deletion puts none back (${how})`, opts, async () => {
    const { w, text, intake } = await married();
    try {
      const gone = await send(w, withoutFamily(noCouple(noCouple(text, "F0001"), "F0003"), "F0002"));
      const was = ["F0001", "F0002", "F0003"].map((id) => couple(w, id));
      assert.ok(was.every((f) => f.noCouple || f.retracted), JSON.stringify(gone.changes));
      const old = how === "nothing said" ? since(text, gone.intake).replace(/^1 _STROM_BASE .*\r?\n/mu, "") : base(since(text, gone.intake), how === "not sure" ? "unsure" : intake);
      const late = await send(w, add(old, "P0004", "1 OCCU švadlena"));
      assert.ok(!said(late).some((x) => x.startsWith("couple.back")), JSON.stringify(late.changes));
      assert.deepEqual([couple(w, "F0001"), couple(w, "F0003")], [was[0], was[2]], JSON.stringify(late.changes));
      assert.equal(facts(person(w, "P0004"), "OCCU").length, 1);
    } finally {
      w.cleanup();
    }
  });

test("parents who are no couple in the state the app loaded: unedited no change; made a couple there, a couple — an app that does not know the mark changes nothing", opts, async () => {
  const { w, text } = await married();
  const by = (t: string, v: string) => t.replace(/^1 SOUR STROM\r?\n(?:2 [^\n]*\n)*/mu, `1 SOUR STROM\n2 VERS ${v}\n`);
  try {
    const before = given(w, "treeB");
    await send(w, noCouple(text, "F0001"));
    // the tree as it was loaded before: the couple it has is no edit
    const early = await send(w, by(add(before, "P0004", "1 OCCU švadlena"), "3.41.0"));
    assert.deepEqual(said(early), ["fact.new add"], JSON.stringify(early.changes));
    assert.ok(family(w, "F0001").noCouple);
    // loaded now, with the mark
    const now = exportGedcom(open(w), { for: "strom", head: head(w), verify: new Map(), noCouple: true }).text.replace("1 SOUR STROM_RESEARCH", "1 SOUR STROM").replace(/^(1 _STROM_HEAD .*\r?\n)/mu, "$11 _STROM_APP_TREE treeC\n");
    assert.match(now, /\n1 _STROM_NO_COUPLE Y/u);
    assert.deepEqual((await send(w, by(now, "3.41.0"))).changes, []);
    const two = now.replace(/\n1 _STROM_NO_COUPLE Y/gu, "");
    assert.deepEqual((await send(w, by(two, "3.8.0"))).changes, []);
    assert.ok(family(w, "F0001").noCouple);
    const made = await send(w, by(two, "3.41.0"));
    assert.deepEqual(said(made), ["couple.back add"], JSON.stringify(made.changes));
    assert.equal(family(w, "F0001").noCouple, undefined);
  } finally {
    w.cleanup();
  }
});

for (const c of [
  { what: "a partner of a couple with a wedding", id: "F0001", off: (t: string) => inRecord(t, "F0001", (r) => without(without(r, /^1 WIFE/u), /^1 MARR/u)) },
  { what: "a partner, the wedding kept", id: "F0001", off: (t: string) => inRecord(t, "F0001", (r) => without(r, /^1 WIFE/u)) },
  { what: "a partner of parents with nothing of their own", id: "F0003", off: (t: string) => inRecord(t, "F0003", (r) => without(r, /^1 HUSB/u)) },
  { what: "a child", id: "F0001", off: (t: string) => inRecord(t, "F0001", (r) => without(r, /^1 CHIL @P0004@/u)) },
])
  test(`taken from a family, sent, put back and sent: ${c.what}`, opts, async () => {
    const { w, text } = await married();
    try {
      const was = couple(w, c.id);
      const gone = await send(w, c.off(text));
      const back = await send(w, on(text, gone.intake));
      assert.deepEqual(couple(w, c.id), was, JSON.stringify([gone.changes, back.changes]));
      assert.deepEqual(waits(w), []);
      assert.deepEqual((await send(w, on(text, back.intake))).changes, []);
    } finally {
      w.cleanup();
    }
  });
