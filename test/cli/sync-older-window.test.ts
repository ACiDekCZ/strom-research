// An older window of the Strom app over what a newer one sent (spec 1222): the send a copy names (_STROM_SINCE) is the
// tree's, not the window's. A window that never loaded the newer value sends its old one: asked about, both values said,
// never written over in silence. A window with today's data changes what it likes, unasked; an unchanged tree changes
// nothing. And what such windows delete: what a window added and deletes at once goes, a question waits until it is
// answered whichever window sends, the witnesses of a couple with no marriage are said as long as it holds. Made-up names only.

import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { World, hasGit } from "../helpers.ts";
import { Tree } from "../../src/core/tree.ts";
import { exportGedcom } from "../../src/gedcom/export.ts";
import { lineMarks, lineNames } from "../../src/core/lineages.ts";
import { receiveTree, receivedAll } from "../../src/core/sync.ts";
import type { Conflict, Family, Person } from "../../src/core/model.ts";

const opts = { skip: !hasGit, timeout: 180_000 };
const PERSON = { tty: true };
const FROM_APP = { env: { STROM_FOR_APP: "1" } };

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
const occu = (w: World) => facts(person(w, "P0001"), "OCCU").map((e) => e.value);
const to = (t: string, value: string, was = "tkadlec") => inRecord(t, "P0001", (r) => r.replace(`\n1 OCCU ${was}`, `\n1 OCCU ${value}`));
const other = (t: string) => inRecord(t, "P0006", (r) => r.replace("\n1 REFN P0006", "\n1 DEAT\n2 DATE 1901\n1 REFN P0006"));

for (const how of ["unsure", "none"] as const)
  test(`an older window sends the old occupation over the newer one (_STROM_BASE ${how}): asked, both values said, its other edit written`, opts, async () => {
    const w = await setUp();
    try {
      const text = given(w);
      const a = await send(w, to(text, "kovář"));
      assert.deepEqual(occu(w), ["kovář"], JSON.stringify(a.changes));
      // window B: never loaded it, the tree's last send is A's
      let b = since(other(text), a.intake);
      if (how === "unsure") b = base(b, "unsure");
      const r = await send(w, b);
      assert.deepEqual(occu(w), ["kovář"], JSON.stringify(r.changes));
      assert.equal(facts(person(w, "P0006"), "DEAT").length, 1, "the window's own edit is written");
      const [x, ...more] = waits(w);
      assert.equal(more.length, 0);
      assert.equal(r.conflicts[0].id, x!.id);
      assert.equal(r.conflicts[0].older, true);
      assert.equal(r.conflicts[0].take, true);
      assert.match(r.conflicts[0].sides.user, /tkadlec/u);
      assert.match(r.conflicts[0].sides.research, /kovář/u);
      // sent again: the same question, said, never another
      const r2 = await send(w, since(inRecord(b, "P0005", (y) => y.replace("\n1 REFN P0005", "\n1 OCCU mlynář\n1 REFN P0005")), r.intake));
      assert.deepEqual(occu(w), ["kovář"]);
      assert.deepEqual(waits(w).map((y) => y.id), [x!.id]);
      assert.deepEqual(r2.waiting, [x!.id]);
      await w.ok(["conflict", "resolve", x!.id, "--take", "user", "--reasoning", "tak to bylo"], PERSON);
      assert.deepEqual(occu(w), ["tkadlec"]);
      await w.ok(["conflict", "resolve", x!.id, "--take", "research", "--reasoning", "přece ne", "--reason", "novější platí"], PERSON);
      assert.deepEqual(occu(w), ["kovář"]);
      // answered: the same old window asks no more
      const r3 = await send(w, since(inRecord(b, "P0005", (y) => y.replace("\n1 REFN P0005", "\n1 OCCU kolář\n1 REFN P0005")), r2.intake));
      assert.deepEqual(occu(w), ["kovář"], JSON.stringify(r3.changes));
      assert.deepEqual(waits(w), []);
      assert.equal((await w.run(["check"])).code, 0);
    } finally {
      w.cleanup();
    }
  });

/** A name of a lineage given by hand and a bound of it, as the app says them. */
const APP = "3.42.0-beta.11";
const named = (t: string, name?: string, founder = false) =>
  inRecord(
    t.replace(/^(1 SOUR STROM\r?\n2 VERS ).*$/mu, `$1${APP}`).replace(/^1 _STROM_LINE(?:S|_NAMES) Y\r?\n/gmu, "").replace(/^(1 _STROM_APP_TREE .*\r?\n)/mu, "$11 _STROM_LINES Y\n1 _STROM_LINE_NAMES Y\n"),
    "P0001",
    (r) => `${r.replace(/\n1 _STROM_LINE(?:_NAME)? .*/gu, "").replace("\n1 REFN P0001", `${founder ? "\n1 _STROM_LINE FOUNDER" : ""}${name ? `\n1 _STROM_LINE_NAME ${name}` : ""}\n1 REFN P0001`)}\n1 NOTE vzkaz ${++sent}`,
  );
const lineage = (w: World) => [lineNames(open(w)).get("P0001"), lineMarks(open(w)).get("P0001")];

test("a lineage's name and bound given, sent, then taken off in the same window: taken off (spec 207)", opts, async () => {
  const w = await setUp();
  w.env.STROM_APP_URL = "https://beta.stromapp.info/run/";
  try {
    const text = given(w);
    const a = await send(w, named(text, "Lhotákovi z Lhoty", true));
    assert.deepEqual(lineage(w), ["Lhotákovi z Lhoty", "FOUNDER"], JSON.stringify(a.changes));
    const b = await send(w, base(since(named(text, "Lhotákovi z mlýna", true), a.intake), a.intake));
    assert.deepEqual(lineage(w), ["Lhotákovi z mlýna", "FOUNDER"], JSON.stringify(b.changes));
    const c = await send(w, base(since(named(text), b.intake), b.intake));
    assert.deepEqual(lineage(w), [undefined, undefined], JSON.stringify(c.changes));
    assert.deepEqual(waits(w), []);
  } finally {
    w.cleanup();
  }
});

test("an older window without the newer name of a lineage: asked, both said, the name never lost; decided either way (spec 207)", opts, async () => {
  const w = await setUp();
  w.env.STROM_APP_URL = "https://beta.stromapp.info/run/";
  try {
    const text = given(w);
    const a = await send(w, named(text, "Lhotákovi z Lhoty"));
    const r = await send(w, base(since(named(text), a.intake), "unsure"));
    assert.equal(lineage(w)[0], "Lhotákovi z Lhoty", JSON.stringify(r.changes));
    const asked = r.conflicts.filter((c: any) => /Lhotákovi z Lhoty/u.test(c.sides?.research ?? ""));
    assert.equal(asked.length, 1, JSON.stringify(r.conflicts));
    const [x] = asked;
    await w.ok(["conflict", "resolve", x!.id, "--take", "user", "--reasoning", "název být nemá"], PERSON);
    assert.equal(lineage(w)[0], undefined);
    await w.ok(["conflict", "resolve", x!.id, "--take", "research", "--reasoning", "přece ano", "--reason", "novější platí"], PERSON);
    assert.equal(lineage(w)[0], "Lhotákovi z Lhoty");
    assert.equal((await w.run(["check"])).code, 0);
  } finally {
    w.cleanup();
  }
});

test("an app from before the names, updated with the tree still open: a name another device gave is no taking off (spec 207)", opts, async () => {
  const w = await setUp();
  w.env.STROM_APP_URL = "https://beta.stromapp.info/run/";
  try {
    await send(w, named(given(w), "Lhotákovi z Lhoty"));
    const text = given(w, "treeB");
    const old = await send(w, other(text));
    assert.equal(lineage(w)[0], "Lhotákovi z Lhoty");
    const r = await send(w, base(since(named(text), old.intake), old.intake));
    assert.equal(lineage(w)[0], "Lhotákovi z Lhoty", JSON.stringify(r.changes));
  } finally {
    w.cleanup();
  }
});

test("a window with today's data changes and sets back unasked; an unchanged tree changes nothing", opts, async () => {
  const w = await setUp();
  try {
    const text = given(w);
    const a = await send(w, to(text, "kovář"));
    const now = since(to(text, "kovář"), a.intake);
    for (const t of [now, base(now, a.intake)]) {
      const r = await send(w, t);
      assert.deepEqual([r.changes, waits(w)], [[], []]);
    }
    // another window that loaded A's value (its file carries it) edits another thing of the same person
    const r1 = await send(w, inRecord(now, "P0001", (r) => r.replace("\n1 REFN P0001", "\n1 RELI katolík\n1 REFN P0001")));
    assert.deepEqual([occu(w), waits(w)], [["kovář"], []], JSON.stringify(r1.changes));
    // the same window's further edit of the very value
    const c = since(to(text, "mlynář"), a.intake);
    const r2 = await send(w, c);
    assert.deepEqual([occu(w), waits(w)], [["mlynář"], []], JSON.stringify(r2.changes));
    // set back on purpose, the window says what it has loaded
    const r3 = await send(w, base(since(text, r2.intake), r2.intake));
    assert.deepEqual([occu(w), waits(w)], [["tkadlec"], []], JSON.stringify(r3.changes));
  } finally {
    w.cleanup();
  }
});

test("an app that does not say what its window holds: a value changed, sent and set back with no other edit is the user's own, unasked", opts, async () => {
  const w = await setUp();
  try {
    const text = given(w);
    const a = await send(w, to(text, "kovář"));
    const r = await send(w, since(text, a.intake));
    assert.deepEqual([occu(w), waits(w), r.conflicts ?? []], [["tkadlec"], [], []], JSON.stringify(r.changes));
    // the same file of a window that says it is not sure: asked
    const c = await send(w, since(to(text, "kovář"), r.intake));
    assert.deepEqual(occu(w), ["kovář"]);
    await send(w, base(since(text, c.intake), "unsure"));
    assert.deepEqual([occu(w), waits(w).length], [["kovář"], 1]);
  } finally {
    w.cleanup();
  }
});

test("an older window edits the place of a fact whose date a newer one changed: asked, the newer date never lost", opts, async () => {
  const w = await setUp();
  try {
    const text = given(w);
    const edit = (d: string, p: string) => inRecord(text, "P0002", (r) => r.replace("2 DATE 1870", `2 DATE ${d}`).replace("2 PLAC Lhota", `2 PLAC ${p}`));
    const a = await send(w, edit("1871", "Lhota"));
    assert.equal(facts(person(w, "P0002"), "DEAT")[0]!.date, "1871", JSON.stringify(a.changes));
    const r = await send(w, base(since(edit("1870", "Lhotka"), a.intake), "unsure"));
    assert.equal(facts(person(w, "P0002"), "DEAT")[0]!.date, "1871", JSON.stringify(r.changes));
    assert.equal(waits(w).length, 1);
  } finally {
    w.cleanup();
  }
});

const OLDER: { what: string; id: string; edit: (r: string) => string; now: (w: World) => string }[] = [
  { what: "the name", id: "P0005", edit: (r) => r.replace("1 NAME Jan /Lhoták/", "1 NAME Johann /Lhoták/").replace(/\n2 GIVN Jan/u, "\n2 GIVN Johann"), now: (w) => person(w, "P0005").names[0]!.given },
  { what: "the sex", id: "P0005", edit: (r) => r.replace("1 SEX M", "1 SEX F"), now: (w) => person(w, "P0005").sex },
  { what: "the cause of a death", id: "P0002", edit: (r) => r.replace("2 CAUS souchotiny", "2 CAUS zápal plic"), now: (w) => facts(person(w, "P0002"), "DEAT")[0]!.cause ?? "" },
  { what: "a fact taken off", id: "P0001", edit: (r) => without(r, /^1 OCCU/u), now: (w) => String(occu(w).length) },
];
for (const c of OLDER)
  test(`an older window sets back ${c.what}: asked, either side taken and back`, opts, async () => {
    const w = await setUp();
    try {
      await w.ok(["note", "add", "P4", "Bydlela ve mlýně."], PERSON);
      const text = given(w);
      const old = c.now(w);
      // (sent once before, so that a deletion of the newer window goes unasked)
      const u = await send(w, inRecord(text, "P0006", (r) => r.replace("\n1 REFN P0006", "\n1 OCCU kovář\n1 REFN P0006")));
      const mine = inRecord(text, "P0006", (r) => r.replace("\n1 REFN P0006", "\n1 OCCU kovář\n1 REFN P0006"));
      const a = await send(w, base(since(inRecord(mine, c.id, c.edit), u.intake), u.intake));
      const newer = c.now(w);
      assert.notEqual(newer, old, JSON.stringify(a.changes));
      const r = await send(w, base(since(mine, a.intake), u.intake));
      assert.equal(c.now(w), newer, JSON.stringify(r.changes));
      const [x, ...more] = waits(w);
      assert.ok(x && !more.length, JSON.stringify([r.changes, waits(w)]));
      assert.equal(r.conflicts[0].older, true);
      assert.equal(r.conflicts[0].take, true);
      await w.ok(["conflict", "resolve", x.id, "--take", "user", "--reasoning", "tak"], PERSON);
      assert.equal(c.now(w), old);
      await w.ok(["conflict", "resolve", x.id, "--take", "research", "--reasoning", "ne", "--reason", "novější platí"], PERSON);
      assert.equal(c.now(w), newer);
      assert.equal((await w.run(["check"])).code, 0);
    } finally {
      w.cleanup();
    }
  });

test("added, sent and deleted at once by the same window: taken off again, or asked about — never only said", opts, async () => {
  const w = await setUp();
  try {
    const { text, intake } = await used(w);
    const added = inRecord(text, "P0006", (r) => r.replace("\n1 REFN P0006", "\n1 OCCU kovář\n1 REFN P0006"));
    const a = await send(w, added);
    assert.equal(facts(person(w, "P0006"), "OCCU").length, 1);
    void intake;
    const r = await send(w, since(text, a.intake));
    assert.ok(!r.notWritten?.some((x: any) => x.code === "gone"), JSON.stringify(r.notWritten));
    assert.ok(facts(person(w, "P0006"), "OCCU").length === 0 || waits(w).length === 1, JSON.stringify(r.changes));
    // …surely where the window says its data are of its last send
    const a2 = await send(w, since(inRecord(text, "P0004", (y) => y.replace("\n1 REFN P0004", "\n1 OCCU služka\n1 REFN P0004")), r.intake));
    const n = waits(w).length;
    const r2 = await send(w, base(since(text, a2.intake), a2.intake));
    assert.equal(facts(person(w, "P0004"), "OCCU").length, 0, JSON.stringify(r2.changes));
    assert.equal(waits(w).length, n);
  } finally {
    w.cleanup();
  }
});

const ASKED: { what: string; edit: (t: string) => string }[] = [
  { what: "a birth of a record", edit: (t) => inRecord(t, "P0001", (r) => without(r, /^1 BIRT/u)) },
  { what: "the note", edit: (t) => inRecord(t, "P0004", (r) => without(r, /^1 NOTE/u)) },
];
for (const c of ASKED)
  test(`a deletion one window asked about, sent by another: the question stands and both are told of it — ${c.what}`, opts, async () => {
    const w = await setUp();
    try {
      const text = given(w);
      const asB = given(w, "treeB");
      const withNote = async (t: string) => inRecord(t, "P0004", (r) => r.replace("\n1 REFN P0004", "\n1 NOTE Bydlela ve mlýně.\n1 REFN P0004"));
      // another window wrote the note: this one, that never loaded it, is asked
      const a = await send(w, await withNote(text));
      const one = await send(w, since(c.edit(await withNote(text)).replace("\n1 REFN P0005", "\n1 OCCU mlynář\n1 REFN P0005"), a.intake));
      const [x, ...more] = waits(w);
      assert.ok(x && !more.length, JSON.stringify([one.changes, one.notWritten]));
      void asB;
      const fresh = given(w, "treeB");
      const u = await send(w, inRecord(fresh, "P0003", (r) => r.replace("\n1 REFN P0003", "\n1 OCCU tesař\n1 REFN P0003")));
      const two = await send(w, since(c.edit(inRecord(fresh, "P0003", (r) => r.replace("\n1 REFN P0003", "\n1 OCCU tesař\n1 REFN P0003"))), u.intake));
      assert.deepEqual(waits(w).map((y) => y.id), [x.id], JSON.stringify(two.changes));
      assert.deepEqual(two.waiting, [x.id]);
      assert.equal(person(w, "P0004").notes.length, 1);
      assert.equal(facts(person(w, "P0001"), "BIRT").length, 1);
    } finally {
      w.cleanup();
    }
  });

test("the witnesses of a couple with no marriage are said on every send while it holds", opts, async () => {
  const w = await setUp();
  try {
    const text = given(w);
    const file = inRecord(text, "F0003", (r) => `${r.trimEnd()}\n1 _STROM_WITNESSES Y\n2 _WITN Matěj Lhotský`);
    const r = await send(w, file);
    const codes = (x: any) => (receivedAll(w.cwd).find((y) => y.intake === x.intake)?.notWritten ?? []).map((y) => y.code);
    assert.ok(codes(r).includes("witness.noMarriage"), JSON.stringify(r));
    const r2 = await send(w, since(file, r.intake));
    assert.ok(codes(r2).includes("witness.noMarriage"), JSON.stringify(r2));
  } finally {
    w.cleanup();
  }
});
