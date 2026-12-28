// What the person saw in the Strom app and changed there holds at once (B091): a value of a record is kept beside it with
// its source and the send can be taken back; a question comes only where the research wrote another value since, which the
// app never loaded. An agent's sync and an app that says nothing of what it was given go on as before. Made-up names only.

import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { World, hasGit } from "../helpers.ts";
import { Tree } from "../../src/core/tree.ts";
import { exportGedcom } from "../../src/gedcom/export.ts";
import { receivedAll, receiveTree } from "../../src/core/sync.ts";
import type { Conflict, Event, Family, Person, Source } from "../../src/core/model.ts";

const opts = { skip: !hasGit, timeout: 180_000 };
const PERSON = { tty: true };
const AGENT = { env: { CLAUDECODE: "1" } };
const FROM_APP = { env: { STROM_FOR_APP: "1" } };

const open = (w: World) => Tree.open(w.cwd, w.env);
const head = (w: World) => execFileSync("git", ["rev-parse", "HEAD"], { cwd: w.cwd, encoding: "utf8" }).trim();
const person = (w: World, id: string) => open(w).get<Person>(id)!;
const family = (w: World, id: string) => open(w).get<Family>(id)!;
const all = (r: Person | Family, kind: string) => r.events.filter((e) => e.kind === kind);
const facts = (r: Person | Family, kind: string) => all(r, kind).filter((e) => !e.retracted);
const waits = (w: World) => open(w).list<Conflict>("conflict").filter((x) => x.state === "open" && !x.retracted);
const kids = (w: World, id: string) => family(w, id).children.map((c) => c.person);
const values = (e: Event | undefined) => [e?.date, e?.place, e?.value];

/**
 * Josef (P1: his name and his birth of S1, an occupation of S1 with its words), Anna (P2), their son Karel (P3) in a family a
 * record gives (F1: its marriage of S1); Tomáš and Eva (P4, P5) with Vít (P6): F2, by the person's own hand, of no record.
 */
async function setUp(): Promise<World> {
  const w = new World();
  await w.ready("setUp", async () => {
    await w.withTree("Lhotákovi");
    await w.ok(["lang", "cs"]);
    await w.ok(["source", "add", "Narození Josefa Lhotáka 1812", "--kind", "birth", "--transcript", "Josef, syn Jana Lhotáka."]); // S0001
    await w.ok(["person", "add", "Josef /Lhoták/", "--sex", "M", "--cite", "S1"], AGENT);
    await w.ok(["event", "add", "P1", "BIRT", "--date", "3 MAR 1812", "--place", "Lhota", "--cite", "S1"], AGENT); // E0001
    await w.ok(["event", "add", "P1", "OCCU", "--date", "1850", "--value", "Převzal úřad rychtáře.", "--cite", "S1"], AGENT); // E0002
    await w.ok(["person", "add", "Anna /Lhotecká/", "--sex", "F"], AGENT);
    await w.ok(["person", "add", "Karel /Lhoták/", "--sex", "M"], AGENT);
    await w.ok(["family", "add", "--partner", "P1", "--partner", "P2", "--child", "P3"], AGENT);
    await w.ok(["event", "add", "F1", "MARR", "--date", "1835", "--place", "Lhota", "--cite", "S1"], AGENT); // E0003
    for (const [n, s] of [["Tomáš /Lhotský/", "M"], ["Eva /Lhotská/", "F"], ["Vít /Lhotský/", "M"]] as const) await w.ok(["person", "add", n, "--sex", s], PERSON); // P0004–P0006
    await w.ok(["family", "add", "--partner", "P4", "--partner", "P5", "--child", "P6"], PERSON);
  });
  return w;
}

/** The research as the app is given it, in one tree of the app. */
const given = (w: World) => exportGedcom(open(w), { for: "strom", head: head(w), verify: new Map() }).text.replace(/^1 SOUR STROM_RESEARCH\n(?:2 .*\n)*/mu, "1 SOUR STROM\n2 VERS 3.41.0\n").replace(/^(1 _STROM_HEAD .*\r?\n)/mu, "$11 _STROM_APP_TREE treeA\n");
let sent = 0;
async function send(w: World, text: string, as: { env: Record<string, string> } = FROM_APP): Promise<any> {
  const r = receiveTree(w.cwd, w.env, text.replace(/^(1 _STROM_APP_TREE .*\r?\n)/mu, `$11 _STROM_SENT s${++sent}\n`), { plan: false });
  const out = await w.ok(["sync", r.file, "--apply", "--json"], as);
  return { ...out.json, intake: r.intake };
}
/** The copy as it is after that send: the further edits stand on it. */
const since = (text: string, intake: string) => text.replace(/^1 _STROM_SINCE .*\r?\n/mu, "").replace(/^(1 _STROM_APP_TREE .*\r?\n)/mu, `$11 _STROM_SINCE ${intake}\n`);
/** A record of a file by its number. */
const record = (t: string, refn: string) => t.split(/\n(?=0 )/u).find((r) => r.startsWith(`0 @${refn}@ `)) ?? "";
/** A record by its number, edited. */
const inRecord = (t: string, refn: string, edit: (r: string) => string) => {
  const out = t.split(/\n(?=0 )/u).map((r) => (r.startsWith(`0 @${refn}@ `) ? edit(r) : r)).join("\n");
  assert.ok(out !== t, `an edit of ${refn}`);
  return out;
};
/** A child given other parents in the app: out of the one family, into the other. */
const moved = (t: string, child: string, from: string, to: string) =>
  inRecord(inRecord(inRecord(t, from, (r) => r.replace(`\n1 CHIL @${child}@`, "")), to, (r) => `${r.trimEnd()}\n1 CHIL @${child}@`), child, (r) => r.replace(`1 FAMC @${from}@`, `1 FAMC @${to}@`));
const birth = (t: string, date: string, was = "3 MAR 1812") => inRecord(t, "P0001", (r) => r.replace(`2 DATE ${was}`, `2 DATE ${date}`));
const undone = async (w: World, r: any) => w.ok(["sync", "undo", r.input, "--reason", "zpět"], PERSON);

async function on(run: (w: World) => Promise<void>): Promise<void> {
  const w = await setUp();
  try {
    await run(w);
  } finally {
    w.cleanup();
  }
}

test("a record's date changed in the app: written at once, the record's kept with its source, taken back as it was", opts, () =>
  on(async (w) => {
    const r = await send(w, birth(given(w), "4 MAR 1812"));
    assert.deepEqual(waits(w), [], JSON.stringify(r.changes));
    assert.deepEqual(facts(person(w, "P0001"), "BIRT").map(values), [["4 MAR 1812", "Lhota", undefined]]);
    const was = all(person(w, "P0001"), "BIRT").find((e) => e.retracted)!;
    assert.deepEqual([was.id, ...values(was), was.citations.map((c) => c.source)], ["E0001", "3 MAR 1812", "Lhota", undefined, ["S0001"]]);
    const now = facts(person(w, "P0001"), "BIRT")[0]!;
    assert.deepEqual(now.origin, { by: "user" });
    assert.ok(!now.citations.some((c) => c.source === "S0001"), "the record does not say the person's date");
    await undone(w, r);
    assert.deepEqual(facts(person(w, "P0001"), "BIRT").map((e) => [e.id, e.date]), [["E0001", "3 MAR 1812"]]);
  }));

test("a record's fact changed in the app keeps what the app has no field for: an education's value, a cause, a note, a divorce's ages", opts, () =>
  on(async (w) => {
    await w.ok(["event", "add", "P1", "EDUC", "--date", "1820", "--value", "obecná škola", "--note", "Dle matriky.", "--cite", "S1"], AGENT); // E0004
    await w.ok(["event", "add", "P1", "EDUC", "--date", "1825", "--value", "reálka", "--cite", "S1"], AGENT); // E0005
    await w.ok(["event", "add", "F1", "DIV", "--date", "1840", "--cite", "S1", "--age", "P1:28"], AGENT); // E0006
    const t = given(w);
    let changed = inRecord(t, "P0001", (r) => r.replace("2 DATE 1820", "2 DATE 1821").replace("2 DATE 1825", "2 DATE 1826").replace(/\n[23] (?:NOTE|CONT) reálka/u, ""));
    changed = inRecord(changed, "F0001", (r) => r.replace("2 DATE 1840", "2 DATE 1841"));
    const r = await send(w, changed);
    assert.deepEqual(waits(w).map((x) => x.title), [], JSON.stringify(r.changes));
    const [first, second] = ["1821", "1826"].map((d) => facts(person(w, "P0001"), "EDUC").find((e) => e.date === d));
    assert.equal(first?.value, "obecná škola");
    assert.match(first?.note ?? "", /^Dle matriky\.$/mu);
    assert.doesNotMatch(first?.note ?? "", /obecná škola/u, "the value once, not a line of the note too");
    assert.equal(second?.value, undefined, "the value taken off in the app is off");
    const div = facts(family(w, "F0001"), "DIV");
    assert.deepEqual(div.map((e) => [e.date, e.ages]), [["1841", { P0001: "28y" }]]);
    await undone(w, r);
    assert.deepEqual(facts(person(w, "P0001"), "EDUC").map((e) => [e.date, e.value, e.note]), [["1820", "obecná škola", "Dle matriky."], ["1825", "reálka", undefined]]);
  }));

test("the same copy sent again by an app that numbers no fact: nothing written, the record's source not put to the person's date", opts, () =>
  on(async (w) => {
    const t = given(w).replace(/^2 _STROM_EID .*\r?\n(?:3 .*\r?\n)*/gmu, "");
    const changed = inRecord(t, "P0001", (r) => r.replace("2 DATE 3 MAR 1812", "2 DATE 5 MAR 1812"));
    assert.notEqual(changed, t);
    await send(w, changed);
    const now = () => facts(person(w, "P0001"), "BIRT").map((e) => [e.date, e.citations.some((c) => c.source === "S0001")]);
    assert.deepEqual(now(), [["5 MAR 1812", false]]);
    const again = await send(w, changed);
    assert.deepEqual([again.changes, now()], [[], [["5 MAR 1812", false]]]);
  }));

test("a record's fact changed in the app, then deleted there: its deletion is asked about as ever, an edit before it lets nothing through", opts, () =>
  on(async (w) => {
    const t = given(w);
    const day = inRecord(t, "P0001", (r) => r.replace("2 DATE 3 MAR 1812", "2 DATE 5 MAR 1812"));
    const first = await send(w, day);
    assert.deepEqual(waits(w), []);
    const none = inRecord(t, "P0001", (r) => r.replace(/\n1 BIRT(?:\n[2-9].*)*/u, ""));
    await send(w, since(none, first.intake));
    assert.deepEqual(waits(w).map((x) => x.gone?.what), ["fact"]);
    assert.deepEqual(facts(person(w, "P0001"), "BIRT").map((e) => e.date), ["5 MAR 1812"], "it stays till the person decides");
    await w.ok(["conflict", "resolve", waits(w)[0]!.id, "--take", "user", "--reasoning", "úvaha"], PERSON);
    assert.deepEqual(facts(person(w, "P0001"), "BIRT"), []);
    const kept = all(person(w, "P0001"), "BIRT").find((e) => e.id === "E0001");
    assert.deepEqual([kept?.date, kept?.citations.map((c) => c.source)], ["3 MAR 1812", ["S0001"]], "what the record says is kept aside");
  }));

test("a place taken off, an event's words changed and taken off, a name, a sex: what was seen holds", opts, () =>
  on(async (w) => {
    let t = given(w);
    t = inRecord(t, "P0001", (r) => r.replace(/\n2 PLAC Lhota/u, "").replace("1 NAME Josef /Lhoták/", "1 NAME Jozef /Lhoták/").replace("Převzal úřad rychtáře.", "Předal úřad rychtáře."));
    t = inRecord(t, "P0003", (r) => r.replace("1 SEX M", "1 SEX F"));
    const r = await send(w, t);
    assert.deepEqual(waits(w).map((x) => x.title), [], JSON.stringify(r.changes));
    const p = person(w, "P0001");
    assert.deepEqual(facts(p, "BIRT").map(values), [["3 MAR 1812", undefined, undefined]]);
    assert.deepEqual(facts(p, "OCCU").map((e) => e.value), ["Předal úřad rychtáře."]);
    assert.equal(p.names[0]!.given, "Jozef");
    assert.ok(p.names.some((n) => n.given === "Josef" && n.citations?.some((c) => c.source === "S0001")), "the record's name stays beside it");
    assert.equal(person(w, "P0003").sex, "F");
    await undone(w, r);
    const back = person(w, "P0001");
    assert.deepEqual([facts(back, "BIRT").map((e) => e.place), facts(back, "OCCU").map((e) => e.value), back.names.map((n) => n.given), person(w, "P0003").sex], [["Lhota"], ["Převzal úřad rychtáře."], ["Josef"], "M"]);
  }));

test("the research changed the value since, the app never loaded it: asked, nothing written over", opts, () =>
  on(async (w) => {
    const t = given(w);
    await w.ok(["event", "edit", "E1", "--date", "5 MAR 1812", "--reason", "druhé čtení"], AGENT);
    const r = await send(w, birth(t, "4 MAR 1812"));
    assert.deepEqual(facts(person(w, "P0001"), "BIRT").map((e) => e.date), ["5 MAR 1812"], JSON.stringify(r.changes));
    assert.deepEqual(waits(w).map((x) => x.edit?.event), ["E0001"]);
  }));

test("parents: of a record and of the person's own hand, given others in the app — the child goes there, nobody is removed", opts, () =>
  on(async (w) => {
    const t = given(w);
    const r = await send(w, moved(t, "P0003", "F0001", "F0002"));
    assert.deepEqual(waits(w).map((x) => x.title), [], JSON.stringify(r.changes));
    assert.deepEqual([kids(w, "F0001"), kids(w, "F0002")], [[], ["P0006", "P0003"]]);
    assert.ok(!family(w, "F0001").retracted && facts(family(w, "F0001"), "MARR").length === 1, "the couple and its record stay");
    for (const id of ["P0001", "P0002", "P0003"]) assert.ok(!person(w, id).retracted);
    await undone(w, r);
    assert.deepEqual([kids(w, "F0001"), kids(w, "F0002")], [["P0003"], ["P0006"]]);
    const own = await send(w, moved(given(w), "P0006", "F0002", "F0001"));
    assert.deepEqual(waits(w).map((x) => x.title), [], JSON.stringify(own.changes));
    assert.deepEqual([kids(w, "F0001"), kids(w, "F0002")], [["P0003", "P0006"], []]);
  }));

test("parents the app never loaded: asked", opts, () =>
  on(async (w) => {
    const t = given(w);
    await w.ok(["person", "add", "Ota /Lhotský/", "--sex", "M"], AGENT); // P0007
    await w.ok(["person", "add", "Ida /Lhotská/", "--sex", "F"], AGENT); // P0008
    await w.ok(["family", "edit", "F1", "--remove", "P3", "--reason", "jiní rodiče"], AGENT);
    await w.ok(["family", "add", "--partner", "P7", "--partner", "P8", "--child", "P3", "--cite", "S1"], AGENT); // F0003
    const r = await send(w, moved(t, "P0003", "F0001", "F0002"));
    assert.deepEqual(kids(w, "F0003"), ["P0003"], JSON.stringify(r.changes));
    assert.deepEqual(waits(w).map((x) => x.parents?.partners), [["P0004", "P0005"]]);
  }));

test("two sends one after another: the second edit of the same copy holds, an old question of it answered by it", opts, () =>
  on(async (w) => {
    const t = given(w);
    const a = await send(w, birth(t, "4 MAR 1812"));
    const b = await send(w, birth(since(birth(t, "4 MAR 1812"), a.intake), "6 MAR 1812", "4 MAR 1812"));
    assert.deepEqual(waits(w), [], JSON.stringify(b.changes));
    assert.deepEqual(facts(person(w, "P0001"), "BIRT").map((e) => e.date), ["6 MAR 1812"]);
    // the same copy again: nothing new
    const c = await send(w, since(birth(t, "6 MAR 1812"), b.intake));
    assert.deepEqual([c.changes.filter((x: any) => x.action !== "report"), waits(w)], [[], []]);
  }));

test("a question from before is answered by what is changed again in the app", opts, () =>
  on(async (w) => {
    const t = given(w);
    await w.ok(["event", "edit", "E1", "--date", "5 MAR 1812", "--reason", "druhé čtení"], AGENT);
    await send(w, birth(t, "4 MAR 1812"));
    const [x] = waits(w);
    const r = await send(w, birth(given(w), "7 MAR 1812", "5 MAR 1812"));
    assert.deepEqual(waits(w), [], JSON.stringify(r.changes));
    assert.deepEqual(facts(person(w, "P0001"), "BIRT").map((e) => e.date), ["7 MAR 1812"]);
    await undone(w, r);
    assert.deepEqual(waits(w).map((y) => y.id), [x!.id]);
  }));

test("an app that says nothing of what it was given, and an agent's sync: as before, a record's value is asked about", opts, async () => {
  await on(async (w) => {
    const r = await send(w, birth(given(w), "4 MAR 1812").replace(/^1 _STROM_HEAD .*\n/mu, ""));
    assert.deepEqual(facts(person(w, "P0001"), "BIRT").map((e) => e.date), ["3 MAR 1812"], JSON.stringify(r.changes));
  });
  await on(async (w) => {
    await send(w, birth(given(w), "4 MAR 1812"), AGENT);
    assert.deepEqual(facts(person(w, "P0001"), "BIRT").map((e) => e.date), ["3 MAR 1812"]);
    assert.equal(waits(w).length, 1);
  });
});

test("a tree sent as it was given: no change, no question", opts, () =>
  on(async (w) => {
    const before = head(w);
    const r = await send(w, given(w));
    assert.deepEqual([r.changes.filter((c: any) => c.action !== "report"), waits(w)], [[], []]);
    assert.equal(execFileSync("git", ["diff", "--name-only", before, "HEAD", "--", "data/persons", "data/families", "data/conflicts"], { cwd: w.cwd, encoding: "utf8" }), "");
  }));

test("a send, then an agent's work on other facts, then the same copy again: nothing said of the agent's", opts, () =>
  on(async (w) => {
    const t = birth(given(w), "4 MAR 1812");
    await send(w, t);
    await w.ok(["event", "edit", "E2", "--value", "Rychtář.", "--reason", "druhé čtení"], AGENT);
    await w.ok(["event", "edit", "E3", "--date", "1836", "--reason", "druhé čtení"], AGENT);
    const r = await send(w, t);
    assert.deepEqual([r.changes, waits(w)], [[], []]);
    assert.deepEqual([facts(person(w, "P0001"), "OCCU").map((e) => e.value), facts(family(w, "F0001"), "MARR").map((e) => e.date)], [["Rychtář."], ["1836"]]);
  }));

test("a copy sent again with a question open already: no change of it counted as written", opts, () =>
  on(async (w) => {
    const t = birth(given(w), "4 MAR 1812");
    await w.ok(["event", "edit", "E1", "--date", "5 MAR 1812", "--reason", "druhé čtení"], AGENT);
    const a = await send(w, t);
    assert.equal(receivedAll(w.cwd).find((x) => x.intake === a.intake)!.changes, 1);
    const b = await send(w, t);
    assert.equal(waits(w).length, 1);
    assert.deepEqual([b.applied, receivedAll(w.cwd).find((x) => x.intake === b.intake)!.changes], [[], 0]);
  }));

test("a record says more of the user's fact: a place filled in without a question; one the user took off is only proposed", opts, () =>
  on(async (w) => {
    await w.ok(["event", "add", "F2", "MARR", "--date", "23 DEC 1863"], PERSON); // E0004
    await w.ok(["event", "edit", "E4", "--place", "Lhota", "--cite", "S1", "--reason", "matrika"], AGENT);
    const [m] = facts(family(w, "F0002"), "MARR");
    assert.deepEqual([values(m), m!.citations.some((c) => c.source === "S0001"), m!.origin, waits(w)], [["23 DEC 1863", "Lhota", undefined], true, { by: "user" }, []]);
    // another day than theirs: proposed as ever
    await w.ok(["event", "edit", "E4", "--date", "24 DEC 1863", "--cite", "S1", "--reason", "matrika"], AGENT);
    assert.deepEqual([facts(family(w, "F0002"), "MARR").map((e) => e.date), waits(w).length], [["23 DEC 1863"], 1]);
    await w.ok(["event", "edit", "E4", "--place", "", "--reason", "jinde"], PERSON);
    await w.ok(["event", "edit", "E4", "--place", "Lhota", "--cite", "S1", "--reason", "matrika"], AGENT);
    assert.deepEqual([facts(family(w, "F0002"), "MARR").map((e) => e.place), waits(w).length], [[undefined], 2]);
  }));

test("a place the user took off in the app: an agent does not fill it in again", opts, () =>
  on(async (w) => {
    await send(w, inRecord(given(w), "P0001", (r) => r.replace(/\n2 PLAC Lhota/u, "")));
    const [b] = facts(person(w, "P0001"), "BIRT");
    await w.ok(["event", "edit", b!.id, "--place", "Lhota", "--cite", "S1", "--reason", "matrika"], AGENT);
    assert.deepEqual([facts(person(w, "P0001"), "BIRT").map((e) => e.place), waits(w).length], [[undefined], 1]);
  }));

test("the research has the place of the day the user gives a fact without one: the more detailed one stays, nothing asked", opts, () =>
  on(async (w) => {
    const t = given(w);
    await w.ok(["event", "add", "P6", "BIRT", "--date", "1 MAY 1860", "--place", "Lhota", "--cite", "S1"], AGENT);
    const r = await send(w, inRecord(t, "P0006", (x) => `${x.trimEnd()}\n1 BIRT\n2 DATE 1 MAY 1860`));
    assert.deepEqual([waits(w), facts(person(w, "P0006"), "BIRT").map(values)], [[], [["1 MAY 1860", "Lhota", undefined]]], JSON.stringify(r.changes));
  }));

test("a child the user gave other parents in the app: an agent does not take it back", opts, () =>
  on(async (w) => {
    await send(w, moved(given(w), "P0003", "F0001", "F0002"));
    const r = await w.run(["family", "edit", "F2", "--remove", "P3", "--reason", "matrika"], AGENT);
    assert.notEqual(r.code, 0);
    assert.match(r.err, /the user gave P0003 the parents of F0002/u);
    assert.deepEqual(kids(w, "F0002"), ["P0006", "P0003"]);
    await w.ok(["family", "edit", "F2", "--remove", "P3", "--reason", "omyl"], PERSON);
    assert.deepEqual(kids(w, "F0002"), ["P0006"]);
  }));

test("the research wrote another birth, burial, wedding beside the one the app has, the person changed that one: asked, nothing withdrawn", opts, () =>
  on(async (w) => {
    await w.ok(["event", "add", "P1", "BAPM", "--date", "4 MAR 1812", "--place", "Lhota", "--cite", "S1"], AGENT); // E0004
    await w.ok(["event", "add", "P1", "DEAT", "--date", "1870", "--place", "Lhota", "--cite", "S1"], AGENT); // E0005
    await w.ok(["event", "add", "P1", "BURI", "--date", "1871", "--place", "Lhota", "--cite", "S1"], AGENT); // E0006
    const t = given(w);
    await w.ok(["event", "add", "P1", "BIRT", "--date", "27 MAR 1812", "--place", "Lhota", "--cite", "S1"], AGENT); // E0007
    await w.ok(["event", "add", "P1", "BAPM", "--date", "28 MAR 1812", "--place", "Lhota", "--cite", "S1"], AGENT); // E0008
    await w.ok(["event", "add", "P1", "DEAT", "--date", "1872", "--place", "Lhota", "--cite", "S1"], AGENT); // E0009
    await w.ok(["event", "add", "P1", "OCCU", "--date", "1855", "--value", "mlynář", "--cite", "S1"], AGENT); // E0010
    await w.ok(["event", "add", "F1", "MARR", "--date", "1836", "--place", "Lhota", "--cite", "S1"], AGENT); // E0011
    const edits: [string, string, string][] = [["P0001", "3 MAR 1812", "20 MAR 1812"], ["P0001", "4 MAR 1812", "21 MAR 1812"], ["P0001", "1870", "1869"], ["P0001", "1871", "1868"], ["P0001", "1850", "1851"], ["F0001", "1835", "1834"]];
    const r = await send(w, edits.reduce((x, [id, was, date]) => inRecord(x, id, (y) => y.replace(`2 DATE ${was}\n`, `2 DATE ${date}\n`)), t));
    assert.deepEqual(waits(w).map((x) => x.edit?.event).sort(), ["E0001", "E0003", "E0004", "E0005"], JSON.stringify(r.changes));
    const dates = (o: Person | Family, kind: string) => facts(o as Person, kind).map((e) => e.date).sort();
    assert.deepEqual(dates(person(w, "P0001"), "BIRT"), ["27 MAR 1812", "3 MAR 1812"]);
    assert.deepEqual(dates(family(w, "F0001"), "MARR"), ["1835", "1836"]);
    assert.deepEqual(dates(person(w, "P0001"), "BURI"), ["1868"], "nothing beside it: the person's date holds");
    assert.deepEqual(dates(person(w, "P0001"), "OCCU"), ["1851", "1855"], "of occupations there are many: a new one asks nothing");
  }));

test("the person's answer beside another the research wrote is what the app shows after a load; the others stay (N6)", opts, () =>
  on(async (w) => {
    await w.ok(["event", "add", "P1", "DEAT", "--date", "1870", "--place", "Lhota", "--cite", "S1"], AGENT); // E0004
    const t = given(w);
    await w.ok(["event", "add", "P1", "BIRT", "--date", "27 MAR 1812", "--place", "Lhota", "--cite", "S1"], AGENT); // E0005
    await w.ok(["event", "add", "P1", "DEAT", "--date", "1872", "--place", "Lhota", "--cite", "S1"], AGENT); // E0006
    await w.ok(["event", "add", "F1", "MARR", "--date", "1836", "--place", "Lhota", "--cite", "S1"], AGENT); // E0007
    const edits: [string, string, string][] = [["P0001", "3 MAR 1812", "20 MAR 1812"], ["P0001", "1870", "1869"], ["F0001", "1835", "1834"]];
    await send(w, edits.reduce((x, [id, was, date]) => inRecord(x, id, (y) => y.replace(`2 DATE ${was}\n`, `2 DATE ${date}\n`)), t));
    const asked = waits(w);
    assert.deepEqual(asked.map((x) => x.edit?.event).sort(), ["E0001", "E0003", "E0004"]);
    for (const x of asked) await w.ok(["conflict", "resolve", x.id, "--take", "user", "--reasoning", "úvaha"], PERSON);
    /** The dates of a kind in the order the app reads them: the first is the one it shows. */
    const shown = (id: string, kind: string) => [...record(given(w), id).matchAll(new RegExp(`^1 ${kind}.*\n(?:[2-9] (?!DATE).*\n)*2 DATE (.+)$`, "gmu"))].map((m) => m[1]);
    assert.deepEqual([shown("P0001", "BIRT"), shown("P0001", "DEAT"), shown("F0001", "MARR")], [["20 MAR 1812", "27 MAR 1812"], ["1869", "1872"], ["1834", "1836"]]);
    assert.deepEqual((await send(w, given(w))).changes, [], "loaded and sent again: nothing");
  }));

test("a record's birth changed in the app beside another it had: the person's is the one shown; the other one changed is no first (N6)", opts, () =>
  on(async (w) => {
    await w.ok(["event", "add", "P1", "BIRT", "--date", "27 MAR 1812", "--place", "Lhota", "--cite", "S1"], AGENT); // E0004
    const first = () => /^1 BIRT.*\n(?:[2-9] (?!DATE).*\n)*2 DATE (.+)$/mu.exec(record(given(w), "P0001"))?.[1];
    const other = await send(w, birth(given(w), "28 MAR 1812", "27 MAR 1812"));
    assert.deepEqual([waits(w).length, first()], [0, "3 MAR 1812"]);
    await undone(w, other);
    const r = await send(w, birth(given(w), "20 MAR 1812"));
    assert.deepEqual([waits(w).length, first()], [0, "20 MAR 1812"]);
    // a better supported one written since: the person's still; changed again and taken back: theirs before it again
    await w.ok(["event", "add", "P1", "BIRT", "--date", "29 MAR 1812", "--place", "Lhota", "--status", "proven", "--cite", "S1", "--information", "primary"], AGENT);
    assert.equal(first(), "20 MAR 1812");
    const later = await send(w, birth(given(w), "21 MAR 1812", "20 MAR 1812"));
    assert.equal(first(), "21 MAR 1812");
    await undone(w, later);
    assert.equal(first(), "20 MAR 1812");
    await undone(w, r);
    assert.notEqual(first(), "20 MAR 1812");
  }));

const bare = (t: string, id: string, ...places: string[]) => inRecord(t, id, (r) => places.reduce((y, l) => y.replace(`\n2 PLAC ${l}`, ""), r));
/** A part of a fact only missing in the file: what the app sends, and the facts asked about (none: `then` says what holds). */
const MISSING: [string, (t: string) => string, string[], ((w: World, r: any) => void)?][] = [
  ["of an app that does not say its version: asked", (t) => bare(t, "P0001", "Lhota").replace("\n2 VERS 3.41.0", ""), ["E0001"]],
  ["of an app from before it wrote all of a fact: asked", (t) => bare(t, "P0001", "Lhota").replace("\n2 VERS 3.41.0", "\n2 VERS 3.40.0"), ["E0001"]],
  ["from every fact of its kind: asked", (t) => bare(t, "P0003", "Lhota", "Dolní Lhota"), ["E0004", "E0005"]],
  ["its words in the note of the same fact: no change", (t) => inRecord(t, "P0001", (r) => r.replace("1 OCCU Převzal úřad rychtáře.", "1 OCCU\n2 NOTE Převzal úřad rychtáře.")), [], (_w, r) => assert.deepEqual(r.changes, [])],
  [
    "from one of two facts of the kind: taken off",
    (t) => bare(t, "P0003", "Dolní Lhota"),
    [],
    (w, r) => assert.deepEqual(facts(person(w, "P0003"), "RESI").map((e) => [e.date, e.place]).sort(), [["1851", "Lhota"], ["1861", undefined]], JSON.stringify(r.changes)),
  ],
];
for (const [what, edit, asks, then] of MISSING)
  test(`a part of a fact only missing in the file, ${what}`, opts, () =>
    on(async (w) => {
      await w.ok(["event", "add", "P3", "RESI", "--date", "1851", "--place", "Lhota", "--cite", "S1"], AGENT); // E0004
      await w.ok(["event", "add", "P3", "RESI", "--date", "1861", "--place", "Dolní Lhota", "--cite", "S1"], AGENT); // E0005
      const was = ["P0001", "P0003"].map((id) => JSON.stringify(person(w, id).events));
      const r = await send(w, edit(given(w)));
      assert.deepEqual(waits(w).map((x) => x.edit?.event).sort(), asks, JSON.stringify(r.changes));
      if (then) then(w, r);
      else assert.deepEqual(["P0001", "P0003"].map((id) => JSON.stringify(person(w, id).events)), was, "every fact as it was");
    }));

test("an event of its own on the day and at the place of another fact: there as it is, its edit in the app no second event", opts, () =>
  on(async (w) => {
    await w.ok(["event", "add", "P1", "RESI", "--date", "2 MAY 1840", "--place", "Lhota", "--cite", "S1"], AGENT); // E0004
    await w.ok(["event", "add", "P1", "EVEN", "--label", "Požár", "--date", "2 MAY 1840", "--place", "Lhota", "--cite", "S1", "--with", "witness:Vít Lhotský"], AGENT); // E0005
    const t = given(w);
    const own = () => facts(person(w, "P0001"), "EVEN").map((e) => [e.label, e.date, e.place, e.participants?.map((p) => p.name)]);
    const home = () => facts(person(w, "P0001"), "RESI").map((e) => [e.id, e.date, e.participants]);
    const same = await send(w, t);
    assert.deepEqual([same.changes, own(), home()], [[], [["Požár", "2 MAY 1840", "Lhota", ["Vít Lhotský"]]], [["E0004", "2 MAY 1840", undefined]]]);
    const r = await send(w, inRecord(given(w), "P0001", (x) => x.replace(/(\n1 EVEN(?:\n[2-9] .*)*?\n2 DATE )2 MAY 1840/u, "$13 MAY 1840")));
    assert.deepEqual(waits(w).map((x) => x.title), [], JSON.stringify(r.changes));
    assert.deepEqual([own(), home()], [[["Požár", "3 MAY 1840", "Lhota", ["Vít Lhotský"]]], [["E0004", "2 MAY 1840", undefined]]]);
    assert.deepEqual((await send(w, given(w))).changes, []);
  }));

test("a long reading of a record's source from the app: kept whole beside the research's, in as many notes as it takes, taken back whole", opts, () =>
  on(async (w) => {
    const words = Array.from({ length: 180 }, (_, i) => `slovo${i}`);
    const notes = () => open(w).get<Source>("S0001")!.notes.map((n) => n.text);
    const was = notes();
    const t = given(w);
    const r = await send(w, inRecord(t, "S0001", (x) => x.replace("Josef, syn Jana Lhotáka.", words.slice(0, 30).join(" ") + words.slice(30).map((v, i) => (i % 20 ? ` ${v}` : `\n2 CONT ${v}`)).join(""))));
    assert.deepEqual(r.skipped ?? [], [], JSON.stringify(r));
    const said = notes().slice(was.length);
    assert.ok(said.length > 1 && said.every((n) => n.length <= 500), JSON.stringify(said.map((n) => n.length)));
    assert.deepEqual(said.join(" ").match(/slovo\d+/gu), words);
    await undone(w, r);
    assert.deepEqual(notes(), was);
  }));
