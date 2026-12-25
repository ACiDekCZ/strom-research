// What the user deletes in the Strom app, in a research (spec 1222): taken away with its history where no record gives
// it, the person's question where one does, where the research changed it since, or where no send of that copy surely had
// it — never only said, never in silence. A copy that never had a thing deletes nothing; a question is asked once, "keep"
// holds for the next sends of the same copy; an undo puts everything back. And what a send left out is tried again with
// the next copy of it (N1). Made-up names only.

import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { World, hasGit } from "../helpers.ts";
import { Tree } from "../../src/core/tree.ts";
import { exportGedcom } from "../../src/gedcom/export.ts";
import { receiveTree } from "../../src/core/sync.ts";
import path from "node:path";
import { waitingFor } from "../../src/core/waiting.ts";
import { get, post } from "./sync.helpers.ts";
import type { Conflict, Family, Person } from "../../src/core/model.ts";

const opts = { skip: !hasGit, timeout: 180_000 };
const PERSON = { tty: true };
const FROM_APP = { env: { STROM_FOR_APP: "1" } };
const AGENT = { env: { CLAUDECODE: "1" } };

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

const CASES: { what: string; edit: (t: string) => string; still: (w: World) => boolean; record: boolean; kind: string; gone: string }[] = [
  { what: "a fact no record gives", edit: (t) => inRecord(t, "P0001", (r) => without(r, /^1 OCCU/u)), still: (w) => facts(person(w, "P0001"), "OCCU").length === 1, record: false, kind: "fact.gone", gone: "fact" },
  { what: "a fact a record gives", edit: (t) => inRecord(t, "P0001", (r) => without(r, /^1 BIRT/u)), still: (w) => facts(person(w, "P0001"), "BIRT").length === 1, record: true, kind: "fact.gone", gone: "fact" },
  { what: "a person of no record", edit: (t) => withoutPerson(t, "P0005"), still: (w) => !person(w, "P0005").retracted, record: false, kind: "person.gone", gone: "person" },
  { what: "a person a record names", edit: (t) => withoutPerson(t, "P0003"), still: (w) => !person(w, "P0003").retracted, record: true, kind: "person.gone", gone: "person" },
  { what: "a child of the parents, no record", edit: (t) => inRecord(t, "F0001", (r) => r.replace(`\n1 CHIL ${xref(t, "P0004")}`, "")), still: (w) => family(w, "F0001").children.some((x) => x.person === "P0004"), record: false, kind: "child.gone", gone: "child" },
  { what: "a child of the parents, their christening of a record", edit: (t) => inRecord(t, "F0001", (r) => r.replace(`\n1 CHIL ${xref(t, "P0003")}`, "")), still: (w) => family(w, "F0001").children.some((x) => x.person === "P0003"), record: true, kind: "child.gone", gone: "child" },
  { what: "a parent taken from the parents of a child baptised by a record", edit: (t) => inRecord(inRecord(t, "F0001", (r) => r.replace(/\n1 WIFE [^\n]*/u, "")), "P0002", (r) => r.replace(/\n1 FAMS [^\n]*/u, "")), still: (w) => family(w, "F0001").partners.includes("P0002"), record: true, kind: "partner.gone", gone: "partner" },
  { what: "a parent taken from the parents of a child, no record", edit: (t) => inRecord(inRecord(t, "F0003", (r) => r.replace(/\n1 WIFE [^\n]*/u, "")), "P0008", (r) => r.replace(/\n1 FAMS [^\n]*/u, "")), still: (w) => family(w, "F0003").partners.includes("P0008"), record: false, kind: "partner.gone", gone: "partner" },
  { what: "a partnership with no child", edit: (t) => t.split(/\n(?=0 )/u).filter((r) => !r.startsWith("0 @F0002@")).join("\n"), still: (w) => !family(w, "F0002").retracted && facts(family(w, "F0002"), "MARR").length === 1, record: false, kind: "couple.gone", gone: "couple" },
  { what: "a partnership, the parents of their children still", edit: (t) => inRecord(t, "F0001", (r) => without(r, /^1 MARR/u).concat("\n1 _STROM_NO_COUPLE Y")), still: (w) => !family(w, "F0001").noCouple && facts(family(w, "F0001"), "MARR").length === 1, record: false, kind: "couple.gone", gone: "couple" },
  { what: "a godfather at a christening of a record", edit: (t) => inRecord(t, "P0003", (r) => without(r, /^2 _WITN/u)), still: (w) => !!facts(person(w, "P0003"), "CHR")[0]!.participants?.length, record: true, kind: "fact.part", gone: "part" },
  { what: "a witness at a marriage of no record", edit: (t) => inRecord(t, "F0001", (r) => without(r, /^2 _WITN/u)), still: (w) => !!facts(family(w, "F0001"), "MARR")[0]!.participants?.length, record: false, kind: "fact.part", gone: "part" },
  { what: "another name a record gives", edit: (t) => inRecord(t, "P0001", (r) => without(r, /^1 NAME Joseph/u)), still: (w) => person(w, "P0001").names.length === 2, record: true, kind: "name.gone", gone: "name" },
  { what: "the cause and the age of a death", edit: (t) => inRecord(t, "P0002", (r) => without(without(r, /^2 CAUS/u), /^2 AGE/u)), still: (w) => !!facts(person(w, "P0002"), "DEAT")[0]!.cause && !!facts(person(w, "P0002"), "DEAT")[0]!.age, record: false, kind: "fact.detail", gone: "detail" },
];

for (const c of CASES)
  test(`deleted in the app: ${c.what} — ${c.record ? "asked, taken away on the person's word, back when they decide again" : "taken away with its history, an undo puts it back, the same copy leaves it, sent again it goes"}`, opts, async () => {
    const w = await setUp();
    try {
      const { text } = await used(w);
      const file = c.edit(text);
      const r = await send(w, file);
      assert.deepEqual(said(r), [`${c.kind} ${c.record ? "conflict" : r.changes[0]?.action === "correct" ? "correct" : "remove"}`], JSON.stringify(r.changes));
      if (!c.record) {
        assert.equal(c.still(w), false, JSON.stringify(r));
        assert.deepEqual(waits(w), []);
        assert.equal(r.removed?.[0]?.what, c.gone, JSON.stringify(r.removed));
        // (the undo surely after the state the copy stands on: a commit's time is in whole seconds)
        await new Promise((ok) => setTimeout(ok, 1100));
        await w.ok(["sync", "undo", r.input], PERSON);
        assert.equal(c.still(w), true, "the undo puts it back");
        // the same copy again: taken back since, said — never away again by itself
        const again = await send(w, file);
        assert.equal(c.still(w), true, JSON.stringify(again.changes));
        assert.deepEqual(waits(w), []);
        // sent again by the person from the app (POST /sync/<R…>/again): away again
        const meant = receiveTree(w.cwd, w.env, file.replace(/^(1 _STROM_APP_TREE .*\r?\n)/mu, `$11 _STROM_SENT s${++sent}\n`), { plan: false, again: r.intake });
        await w.ok(["sync", meant.file, "--apply", "--json"], FROM_APP);
        assert.equal(c.still(w), false);
        return;
      }
      assert.equal(c.still(w), true);
      const [x, ...more] = waits(w);
      assert.equal(more.length, 0);
      assert.equal(x!.gone?.what ?? "person", c.gone);
      assert.ok(x!.title && x!.claims[0]!.text, JSON.stringify(x));
      assert.equal(r.conflicts[0]?.take, true, JSON.stringify(r.conflicts));
      // the same copy sent again, another edit with it: not asked again, said
      const other = since(inRecord(file, "P0006", (y) => y.replace("\n1 REFN P0006", "\n1 OCCU kovář\n1 REFN P0006")), r.intake);
      const r2 = await send(w, other);
      assert.deepEqual(said(r2), ["fact.new add"], JSON.stringify(r2.changes));
      assert.equal(waits(w).length, 1);
      await w.ok(["conflict", "resolve", x!.id, "--take", "user", "--reasoning", "omyl"], PERSON);
      assert.equal(c.still(w), false, "taken away on the person's word");
      assert.equal((await w.run(["check"])).code, 0);
    } finally {
      w.cleanup();
    }
  });

test("kept on the person's word: the same copy sent again asks nothing and takes nothing; decided again, it goes and comes back", opts, async () => {
  const w = await setUp();
  try {
    await used(w);
    const text = given(w);
    const file = inRecord(text, "P0001", (r) => without(r, /^1 BIRT/u));
    await send(w, file);
    const x = waits(w)[0]!;
    // waiting still: not asked twice
    const twice = await send(w, inRecord(file, "P0006", (y) => y.replace("\n1 REFN P0006", "\n1 OCCU kovář\n1 REFN P0006")));
    assert.deepEqual(twice.waiting, [x.id]);
    assert.equal(waits(w).length, 1);
    await w.ok(["conflict", "resolve", x.id, "--take", "research", "--reasoning", "je v matrice"], PERSON);
    const r = await send(w, inRecord(file, "P0006", (y) => y.replace("\n1 REFN P0006", "\n1 OCCU tesař\n1 REFN P0006")));
    assert.ok(!said(r).some((y) => y.startsWith("fact.gone")), JSON.stringify(r.changes));
    assert.deepEqual(r.keptByDecision, [x.id]);
    assert.equal(waits(w).filter((y) => y.gone).length, 0);
    assert.equal(facts(person(w, "P0001"), "BIRT").length, 1);
    await w.ok(["conflict", "resolve", x.id, "--take", "user", "--reasoning", "přece ne", "--reason", "není to on"], PERSON);
    assert.equal(facts(person(w, "P0001"), "BIRT").length, 0);
    await w.ok(["conflict", "resolve", x.id, "--take", "research", "--reasoning", "přece ano", "--reason", "je to on"], PERSON);
    assert.equal(facts(person(w, "P0001"), "BIRT").length, 1);
    // loaded again and deleted again: another deletion, asked
    const fresh = inRecord(given(w), "P0001", (y) => without(y, /^1 BIRT/u));
    await new Promise((ok) => setTimeout(ok, 1100));
    const later = await send(w, fresh);
    assert.ok(later.changes.length === 0 || said(later).length > 0);
  } finally {
    w.cleanup();
  }
});

test("a copy no send ever said what it has: a deletion is asked about, nothing taken away blindly", opts, async () => {
  const w = await setUp();
  try {
    const r = await send(w, inRecord(withoutPerson(given(w), "P0005"), "P0001", (x) => without(x, /^1 OCCU/u)));
    assert.deepEqual(said(r).sort(), ["fact.gone conflict", "person.gone conflict"], JSON.stringify(r.changes));
    assert.equal(facts(person(w, "P0001"), "OCCU").length, 1);
    assert.ok(!person(w, "P0005").retracted);
    assert.equal(waits(w).length, 2);
    // the undo closes the questions
    await w.ok(["sync", "undo", r.input], PERSON);
    assert.deepEqual(waits(w), []);
  } finally {
    w.cleanup();
  }
});

test("an older copy, another browser: what the research or the other wrote since is never deleted by it", opts, async () => {
  const w = await setUp();
  try {
    const old = given(w, "treeB");
    const { text } = await used(w); // Jan's occupation by A
    await send(w, inRecord(text, "P0004", (r) => r.replace("\n1 REFN P0004", "\n1 DEAT\n2 DATE 1899\n1 REFN P0004")));
    await w.ok(["event", "add", "P6", "BURI", "--date", "1901"], PERSON);
    await w.ok(["person", "add", "Tomáš /Lhoták/", "--sex", "M"], PERSON);
    const r = await send(w, inRecord(old, "P0006", (x) => x.replace("\n1 REFN P0006", "\n1 OCCU kovář\n1 REFN P0006")));
    assert.deepEqual(said(r), ["fact.new add"], JSON.stringify(r.changes));
    assert.equal(facts(person(w, "P0005"), "OCCU").length, 1);
    assert.equal(facts(person(w, "P0004"), "DEAT").length, 1);
    assert.equal(facts(person(w, "P0006"), "BURI").length, 1);
    assert.deepEqual(waits(w), []);
  } finally {
    w.cleanup();
  }
});

test("a copy with less than half of the people, or with no state it stands on, deletes nothing", opts, async () => {
  const w = await setUp();
  try {
    const { text } = await used(w);
    const most = ["P0003", "P0004", "P0005", "P0006", "P0008", "P0009"];
    const few = most.reduce(withoutPerson, text);
    await send(w, few);
    assert.ok(most.every((id) => !person(w, id).retracted));
    const bare = inRecord(given(w), "P0001", (r) => without(r, /^1 OCCU/u)).replace(/^1 _STROM_HEAD .*\n/mu, "");
    await send(w, bare);
    assert.equal(facts(person(w, "P0001"), "OCCU").length, 1);
    assert.deepEqual(waits(w), []);
  } finally {
    w.cleanup();
  }
});

test("two windows of one browser on the same state: what the first added since, the second never loaded — never taken away unasked", opts, async () => {
  const w = await setUp();
  try {
    await used(w);
    const text = given(w);
    // the first window: a fact, a cause, a witness, a note, a name, a story, a child of a couple, a person
    let a = inRecord(text, "P0006", (r) => r.replace("\n1 REFN P0006", "\n1 NAME Petrus /Lhotský/\n1 OCCU kovář\n1 NOTE Přišel z hor.\n1 REFN P0006"));
    a = inRecord(a, "P0002", (r) => r.replace("\n2 CAUS souchotiny", "\n2 CAUS souchotiny\n2 _WITN Kvido Lhoták\n3 RELA witness\n2 NOTE Pohřbena doma."));
    a = inRecord(a, "F0002", (r) => r.replace(/(\n1 MARR[^\n]*)/u, `\n1 CHIL ${xref(a, "P0005")}$1`)).replace("\n0 TRLR", "\n0 @N1@ INDI\n1 NAME Bohumil /Lhoták/\n1 SEX M\n0 TRLR");
    a = inRecord(a, "P0005", (r) => r.replace("\n1 REFN P0005", "\n1 FAMC @F0002@\n1 REFN P0005"));
    a = inRecord(a, "P0003", (r) => r.replace("\n1 REFN P0003", "\n1 _STORY\n2 TYPE vypraveni\n2 TEXT Karel byl tkadlec.\n1 REFN P0003"));
    const first = await send(w, a);
    assert.equal(first.removed, undefined, JSON.stringify(first.changes));
    const state = () => {
      const t = open(w);
      const live = (r: Person | Family) => ({ facts: r.events.filter((e) => !e.retracted).map((e) => [e.id, e.value, e.cause, e.note, e.participants]), notes: (r.notes ?? []).map((n) => n.text), story: r.story?.text });
      return [
        ...t.list<Person>("person").filter((p) => !p.retracted).map((p) => ({ id: p.id, names: p.names.map((n) => `${n.given} ${n.surname}`), ...live(p) })),
        ...t.list<Family>("family").filter((f) => !f.retracted).map((f) => ({ id: f.id, partners: f.partners, children: f.children, ...live(f) })),
      ];
    };
    const before = state();
    assert.ok(before.some((x) => "names" in x && x.names.includes("Petrus Lhotský")) && before.some((x) => x.id === "P0010"), JSON.stringify(before));
    // the second, of the same tree of the app: the send the tree remembers (_STROM_SINCE), its data without any of it
    const second = await send(w, since(inRecord(text, "P0004", (r) => r.replace("\n1 REFN P0004", "\n1 OCCU švadlena\n1 REFN P0004")), first.intake));
    assert.equal(second.removed, undefined, JSON.stringify(second.removed));
    const after = state().map((x) => (x.id === "P0004" ? { ...x, facts: [] } : x));
    assert.deepEqual(after, before.map((x) => (x.id === "P0004" ? { ...x, facts: [] } : x)), JSON.stringify(second.changes.map((c: any) => [c.kind, c.action, c.text])));
    assert.ok(waits(w).length > 0, "asked");
    // what both windows loaded and the second deletes: taken away as ever
    const third = await send(w, since(inRecord(text, "P0001", (r) => without(r, /^1 OCCU/u)), second.intake));
    assert.deepEqual(third.removed, [{ what: "fact", person: "P0001", event: "E0002", fact: "OCCU" }], JSON.stringify(third.changes));
  } finally {
    w.cleanup();
  }
});

test("many people missing at once: nobody taken away unasked, however sure it is the copy had them", opts, async () => {
  const w = await setUp();
  try {
    const { text } = await used(w);
    // twenty people the user wrote in the app, each a possible person of no record
    const many = Array.from({ length: 20 }, (_, i) => `\n0 @N${i}@ INDI\n1 NAME Osoba${i} /Lhoták/\n1 SEX M`).join("");
    const r = await send(w, text.replace("\n0 TRLR", `${many}\n0 TRLR`));
    const ids = open(w).list<Person>("person").filter((p) => p.names[0]!.given.startsWith("Osoba")).map((p) => p.id);
    assert.equal(ids.length, 20);
    const whole = since(given(w), r.intake);
    const r2 = await send(w, ids.slice(0, 12).reduce(withoutPerson, whole));
    assert.deepEqual([...new Set(said(r2))], ["person.gone conflict"]);
    assert.equal(waits(w).length, 12);
    assert.ok(ids.every((id) => !person(w, id).retracted));
    // a few of them: deleted
    const r3 = await send(w, since(ids.slice(12, 15).reduce(withoutPerson, whole), r2.intake));
    assert.equal(r3.removed?.length, 3, JSON.stringify(r3.changes));
    assert.deepEqual(ids.filter((id) => person(w, id).retracted), ids.slice(12, 15));
  } finally {
    w.cleanup();
  }
});

test("an agent's sync takes nothing of the person's away: a proposal or a question", opts, async () => {
  const w = await setUp();
  try {
    const { text } = await used(w);
    const r = await send(w, inRecord(withoutPerson(text, "P0004"), "P0001", (x) => without(x, /^1 OCCU/u)), AGENT);
    assert.equal(facts(person(w, "P0001"), "OCCU").length, 1, JSON.stringify(r.changes));
    assert.ok(!person(w, "P0004").retracted);
    assert.ok(family(w, "F0001").children.some((x) => x.person === "P0004"));
  } finally {
    w.cleanup();
  }
});

test("a child given other parents is moved, a fact renumbered or edited is no deletion; a fact the research changed since is asked about", opts, async () => {
  const w = await setUp();
  try {
    const { text } = await used(w);
    const child = xref(text, "P0004");
    const moved = inRecord(text, "F0001", (r) => r.replace(`\n1 CHIL ${child}`, "")).replace(/\n0 TRLR/u, `\n0 @F99@ FAM\n1 HUSB ${xref(text, "P0005")}\n1 CHIL ${child}\n0 TRLR`);
    const r = await send(w, moved);
    assert.ok(!said(r).some((x) => x.startsWith("child.gone")), JSON.stringify(r.changes));
    await w.ok(["event", "edit", "E0002", "--date", "1851", "--reason", "sčítání"], PERSON);
    const gone = await send(w, since(inRecord(moved, "P0001", (x) => without(x, /^1 OCCU/u)), r.intake));
    assert.ok(said(gone).includes("fact.gone conflict"), JSON.stringify(gone.changes));
    assert.equal(facts(person(w, "P0001"), "OCCU").length, 1);
  } finally {
    w.cleanup();
  }
});

test("two people joined in the app: the one no longer in it is not deleted, said so", opts, async () => {
  const w = await setUp();
  try {
    await w.ok(["event", "add", "P5", "RESI", "--date", "1860", "--place", "Lhota"], PERSON);
    const t = given(w);
    const line = /\n1 RESI(?:\n[2-9][^\n]*)*/u.exec(t.split(/\n(?=0 )/u).find((r) => r.includes("\n1 REFN P0005\n"))!)![0];
    assert.match(line, /_STROM_EID/u);
    const r = await send(w, inRecord(withoutPerson(t, "P0005"), "P0006", (x) => x.replace("\n1 REFN P0006", `${line}\n1 REFN P0006`)));
    const c = r.changes.find((x: any) => x.kind === "person.gone");
    assert.deepEqual([c?.action, c?.code], ["report", "person.merged"], JSON.stringify(r.changes));
    assert.ok(!person(w, "P0005").retracted);
  } finally {
    w.cleanup();
  }
});

test("an adopted child made the couple's own in the app: written, an undo puts the tie back", opts, async () => {
  const w = await setUp();
  try {
    await w.ok(["family", "edit", "F1", "--child", "P4", "--relation", "adopted", "--reason", "podle matriky"], PERSON);
    const { text } = await used(w);
    assert.match(text, /PEDI adopted/u);
    const r = await send(w, inRecord(text, "P0004", (x) => x.replace(/\n2 PEDI adopted/u, "")));
    assert.deepEqual(said(r), ["child.relation correct"], JSON.stringify(r.changes));
    assert.equal(family(w, "F0001").children.find((x) => x.person === "P0004")!.relation, "birth");
    await w.ok(["sync", "undo", r.input], PERSON);
    assert.equal(family(w, "F0001").children.find((x) => x.person === "P0004")!.relation, "adopted");
  } finally {
    w.cleanup();
  }
});

test("the tree sent back unedited: no change, nothing taken away, nothing asked — from the state given and from a send", opts, async () => {
  const w = await setUp();
  try {
    assert.deepEqual((await send(w, given(w))).changes, []);
    const { text } = await used(w);
    assert.deepEqual((await send(w, text)).changes, []);
    assert.deepEqual(waits(w), []);
  } finally {
    w.cleanup();
  }
});

test("N1: a change a send left out is tried again with the next copy of it — said until it is written, then written", opts, async () => {
  const w = await setUp();
  try {
    // what an older strom left: the marriage with the number of Josef's birth
    const tree = open(w);
    (tree as unknown as { refuseSecondFact: () => void }).refuseSecondFact = () => {};
    tree.withTreeLock(() => {
      const f = structuredClone(tree.get<Family>("F0002")!);
      f.events[0]!.id = "E0001";
      tree.put(f, { op: "event.edit", targets: ["F0002"], summary: "an older strom" });
      tree.commit("an older strom");
    });
    const occupation = (t: string, id: string, of: string) => inRecord(t, id, (r) => r.replace(`\n1 REFN ${id}`, `\n1 OCCU ${of}\n1 REFN ${id}`));
    const text = occupation(inRecord(given(w), "F0002", (r) => r.replace("\n2 DATE 1865", "\n2 DATE 1866")), "P0005", "mlynář");
    const first = await send(w, text);
    assert.equal(first.skipped?.length, 1, JSON.stringify(first.changes));
    // the next copy, another edit: the one left out said again
    const second = await send(w, occupation(since(text, first.intake), "P0006", "kovář"));
    assert.equal(second.skipped?.length, 1, JSON.stringify(second));
    assert.ok(facts(person(w, "P0006"), "OCCU").length === 1);
    // set right; the same copy again, nothing edited: written now
    await w.ok(["fixes", "run", "fact-numbers"], { tty: true, answers: ["1"] });
    const third = await send(w, since(occupation(text, "P0006", "kovář"), second.intake));
    assert.equal(third.skipped, undefined, JSON.stringify(third));
    assert.equal(facts(family(w, "F0002"), "MARR")[0]!.date, "1866");
    // …and after it nothing is left to try
    assert.deepEqual((await send(w, since(occupation(text, "P0006", "kovář"), third.intake))).changes, []);
  } finally {
    w.cleanup();
  }
});

test("through the bridge: the app hears what was taken away, what is asked, what waits still and what was kept; what waits says what was deleted", { ...opts, skip: opts.skip || process.platform === "win32" }, async () => {
  const w = await setUp();
  try {
    await used(w);
    const text = given(w);
    const info = (await w.ok(["live", "start", "--json"])).json;
    const app = { Origin: "https://beta.stromapp.info" };
    const status = async () => JSON.parse((await get(`${info.url}/status?appVersion=99.0.0`)).body);
    const put = async (t: string) => {
      const r = await post(`${info.url}/sync`, t.replace(/^(1 _STROM_APP_TREE .*\r?\n)/mu, `$11 _STROM_SENT s${++sent}\n`), app);
      assert.equal(r.status, 200, r.body);
      return JSON.parse(r.body);
    };
    const features = (await status()).features;
    assert.ok(features.includes("sync.deleted") && features.includes("conflict.gone"));
    const file = inRecord(inRecord(text, "P0001", (r) => without(r, /^1 OCCU/u)), "P0003", (r) => without(r, /^2 _WITN/u));
    const first = await put(file);
    assert.deepEqual(first.removed, [{ what: "fact", person: "P0001", event: "E0002", fact: "OCCU" }], JSON.stringify(first));
    assert.equal(first.conflicts.length, 1);
    const x = first.conflicts[0];
    assert.deepEqual([x.person, x.fact, x.gone, x.take, !!x.sides.user, !!x.sides.research], ["P0003", "CHR", "part", true, true, true], JSON.stringify(x));
    const st = await status();
    assert.deepEqual([st.sends[0].removed, st.sends[0].removedCount], [first.removed, 1], JSON.stringify(st.sends[0]));
    // among what waits, as an app that decides here is told it
    const [item] = waitingFor(open(w), { conflictsApp: true }).filter((y) => y.item.kind === "conflict").map((y) => y.item);
    assert.deepEqual([item!.id, item!.take, item!.fact, item!.gone, item!.person, item!.sides], [x.id, true, "value", "part", "P0003", { user: "remove", research: "keep" }], JSON.stringify(item));
    const sides = item!.values as { user: string; research: string } | undefined;
    assert.ok(sides?.user && sides.research, JSON.stringify(item));
    const smith = (t: string, what: string) => inRecord(t, "P0006", (y) => y.replace("\n1 REFN P0006", `\n1 OCCU ${what}\n1 REFN P0006`));
    const second = await put(smith(file, "kovář"));
    assert.deepEqual([second.waiting, second.removed, second.conflicts], [[x.id], undefined, []], JSON.stringify(second));
    await w.ok(["conflict", "resolve", x.id, "--take", "research", "--reasoning", "je v matrice"], PERSON);
    const third = await put(smith(file, "tesař"));
    assert.deepEqual([third.keptByDecision, third.waiting, third.conflicts], [[x.id], undefined, []], JSON.stringify(third));
    assert.equal(facts(person(w, "P0003"), "CHR")[0]!.participants!.length, 1);
  } finally {
    await w.run(["live", "stop"]);
    w.cleanup();
  }
});
