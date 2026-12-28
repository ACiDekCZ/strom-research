// One thing changed in the Strom app and sent back: the plan has that one change and nothing else (B091). The app writes
// a fact in a shape of its own — an event of words and no name (`1 EVEN words`) comes back as its name (`2 TYPE words`) —
// and that was read as its words taken off: every such event of the tree put aside by a send of anything. Here a made-up
// research of every kind of fact in every shape (test/all-facts.ts) goes there and back: through the sources of the app
// itself where they are (test/JEN-MAC.md), and through the shape it writes, made by hand, everywhere.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { allFacts, givenTo, headOf, open, type AllFacts } from "../all-facts.ts";
import { hasGit, type World } from "../helpers.ts";
import { appModule, appSrc } from "../strom-app-src.ts";
import { planSync, readGedcom, receiveTree } from "../../src/core/sync.ts";
import type { Conflict, Event, Family, Person } from "../../src/core/model.ts";

const opts = { skip: !hasGit, timeout: 600_000 };
const VALUE = "Zdědil grunt po otci.";

/** What a plan says, in words short enough to compare: the change, how it is taken, whose fact. */
const plan = (a: AllFacts, text: string): string[] =>
  planSync(open(a.w), readGedcom(text, "cs"), "conflict", { sent: true }).changes.map((c) => [c.kind, c.action, a.what.get(c.was?.id ?? "") ?? c.name ?? ""].join(" · "));
const idOf = (a: AllFacts, as: string): string => [...a.what].find(([, v]) => v === as)![0];
const ownerOf = (a: AllFacts, id: string) => [...open(a.w).list<Person>("person"), ...open(a.w).list<Family>("family")].find((o) => o.events.some((e) => e.id === id))!;
/** The facts of the owner of one now, the withdrawn left out. */
const now = (a: AllFacts, id: string) => ownerOf(a, id).events.filter((e) => !e.retracted).map((e) => [e.kind, e.label, e.value, e.date, e.place]);
async function send(w: World, text: string): Promise<{ input: string }> {
  const r = receiveTree(w.cwd, w.env, text, { plan: false });
  const out = await w.ok(["sync", r.file, "--apply", "--json"], { env: { STROM_FOR_APP: "1" } });
  return out.json as { input: string };
}
const waits = (w: World) => open(w).list<Conflict>("conflict").filter((c) => c.state === "open" && !c.retracted).map((c) => c.title);

/** The file as the app writes the shapes, by hand: its head, an event of words alone with them as its name. */
const byHand = (w: World): string =>
  givenTo(w)
    .replace(/^1 SOUR STROM_RESEARCH\n(?:2 .*\n)*/mu, "1 SOUR STROM\n2 VERS 3.41.0\n")
    .replace(/^(1 _STROM_HEAD .*\n)/mu, "$11 _STROM_APP_TREE treeA\n")
    .replace(/^1 EVEN (.+)\n(?!2 CON[CT])/gmu, "1 EVEN\n2 TYPE $1\n");
/** One fact of the file by its number, edited. */
const inFact = (text: string, id: string, edit: (fact: string) => string): string => {
  const out = text.split(/\n(?=[01] )/u).map((r) => (r.includes(`\n2 _STROM_EID ${id}`) ? edit(r) : r)).join("\n");
  assert.notEqual(out, text, `an edit of ${id}`);
  return out;
};

test("by hand: the app's shape of every kind of fact changes nothing; one edit is one change, what the app was not given stays", opts, async () => {
  const a = await allFacts();
  try {
    const t = byHand(a.w);
    assert.match(t, new RegExp(`\\n1 EVEN\\n2 TYPE ${VALUE}\\n`, "u"));
    assert.deepEqual(plan(a, t), []);
    // without the numbers of the facts: by their words
    assert.deepEqual(plan(a, t.replace(/^2 _STROM_EID .*\n(?:3 .*\n)*/gmu, "")).filter((x) => x.includes("EVEN")), []);
    for (const as of ["EVEN value-at", "EVEN both-at", "MILI value-at", "OCCU value-at"]) {
      const id = idOf(a, as);
      const edited = inFact(t, id, (f) => f.replace(/\n2 DATE .*/u, "\n2 DATE 1851"));
      assert.deepEqual(plan(a, edited), [`fact.changed · user · ${as}`]);
    }
    const off = inFact(t, idOf(a, "EVEN value-at"), (f) => f.replace(/\n2 PLAC .*(?:\n[3-9] .*)*/u, ""));
    assert.deepEqual(plan(a, off), ["fact.changed · user · EVEN value-at"], "a place taken off by an app that writes them");
    assert.deepEqual(plan(a, off.replace("2 VERS 3.41.0", "2 VERS 3.40.0").replace(/^1 _STROM_FIELDS .*\n/mu, "")), ["fact.changed · conflict · EVEN value-at"], "of an older one it is asked about");
    // every occupation without its place: the file has none, nobody took them off
    const none = t.split(/\n(?=[01] )/u).map((r) => (r.startsWith("1 OCCU") ? r.replace(/\n2 PLAC .*(?:\n[3-9] .*)*/u, "") : r)).join("\n");
    const lost = plan(a, none);
    assert.ok(lost.length > 1 && lost.every((x) => x.startsWith("fact.changed · conflict · OCCU")), JSON.stringify(lost));
    const r = await send(a.w, [["EVEN both-at", "1851"], ["MILI value-at", "1852"], ["EVEN value-at", "1853"]].reduce((x, [as, date]) => inFact(x, idOf(a, as!), (f) => f.replace(/\n2 DATE .*/u, `\n2 DATE ${date}`)), t));
    assert.deepEqual(waits(a.w), []);
    assert.deepEqual(now(a, idOf(a, "EVEN both-at")), [["EVEN", "Jmenování", VALUE, "1851", "Lhota, Čechy"]], "its words, which the app never had, stay with it");
    assert.deepEqual(now(a, idOf(a, "MILI value-at")).map((e) => [e[0], e[2], e[3]]), [["MILI", VALUE, "1852"]]);
    assert.deepEqual(now(a, idOf(a, "EVEN value-at")), [["EVEN", undefined, VALUE, "1853", "Lhota"]], "an event of words alone as it was");
    await a.w.ok(["sync", "undo", r.input, "--reason", "zpět"], { tty: true });
    assert.deepEqual(now(a, idOf(a, "EVEN both-at")), [["EVEN", "Jmenování", VALUE, "4 MAR 1840", "Lhota, Čechy"]]);
  } finally {
    a.w.cleanup();
  }
});

test("the words of an event with a name and of a military service go to the app in its note; a file of an older strom without them takes nothing off", opts, async () => {
  const a = await allFacts();
  try {
    // a research older than strom 1.47: nothing says that the app was given the words (core/eventwords.ts)
    fs.rmSync(path.join(a.w.cwd, ".strom", "event-words.json"));
    const t = byHand(a.w);
    const older = t.split(/\n(?=[01] )/u).map((r) => (r.startsWith("1 EVEN\n") ? r.replace(`\n2 NOTE ${VALUE}\n3 CONT `, "\n2 NOTE ").replace(`\n2 NOTE ${VALUE}`, "").replace(/\n2 NOTE Zdědil grunt po otci a .*(?:\n3 CON[CT] .*)*/u, (n) => (r.includes("\n2 TYPE ") ? "" : n)) : r)).join("\n");
    assert.notEqual(older, t, "the words are in the file");
    const facts = ["EVEN both-at", "MILI value-at"];
    for (const as of facts) assert.ok(t.split(/\n(?=[01] )/u).some((r) => r.includes(`\n2 _STROM_EID ${idOf(a, as)}`) && r.includes(`\n2 NOTE ${VALUE}`)), as);
    assert.deepEqual(plan(a, t), [], "as given");
    assert.deepEqual(plan(a, older), [], "as an older strom gave it");
    const dated = (text: string, year: string) => facts.reduce((x, as) => inFact(x, idOf(a, as), (f) => f.replace(/\n2 DATE .*/u, `\n2 DATE ${year}`)), text);
    const said = () => facts.map((as) => ownerOf(a, idOf(a, as)).events.filter((e) => !e.retracted).map((e) => [e.value, e.date, e.note]));
    for (const [text, year] of [[older, "1851"], [t, "1852"]] as const) {
      const r = await send(a.w, dated(text, year));
      assert.deepEqual(waits(a.w), []);
      assert.deepEqual(said(), facts.map(() => [[VALUE, year, undefined]]), `the words once, not in the note too (${year})`);
      await a.w.ok(["sync", "undo", r.input, "--reason", "zpět"], { tty: true });
    }
  } finally {
    a.w.cleanup();
  }
});

type AppFact = Record<string, any>;

test("through the app itself: a send of nothing changed is no change; a note, a date, a name, a new child one each, no other fact touched", { ...opts, skip: opts.skip || !appSrc() }, async () => {
  const a = await allFacts();
  try {
    const parser: any = await appModule("ged-parser.ts");
    const exporter: any = await appModule("ged-exporter.ts");
    const text = givenTo(a.w);
    const data = parser.convertToStrom(parser.parseGedcom(text)).data;
    const research = { id: /^1 _STROM_TREE (.+)$/mu.exec(text)![1]!.trim(), head: headOf(a.w), appTree: "treeA" };
    const out = (d: any): string => exporter.exportToGedcom(d, "Lhotákovi", { research, titles: "tags", readings: true, sourceFields: true, citationMain: true }).content;
    assert.deepEqual(plan(a, out(data)), []);
    /** The app's data with one thing changed: at the person of a fact, their events in hand. */
    const edited = (as: string, edit: (p: AppFact, e: AppFact, d: any) => void): string => {
      const d = structuredClone(data);
      const p = (Object.values(d.persons) as AppFact[]).find((x) => x.refn === ownerOf(a, idOf(a, as)).id)!;
      edit(p, p.events?.[0], d);
      return out(d);
    };
    const one = (as: string, edit: Parameters<typeof edited>[1]) => plan(a, edited(as, edit));
    assert.deepEqual(one("OCCU value-at", (p) => void (p.notes = "Dle pamětníka.")).map((x) => x.split(" · ")[0]), ["note.new"]);
    assert.deepEqual(one("BIRT date 1840", (p) => void (p.birthDate = "1841")), ["fact.changed · user · BIRT date 1840"]);
    assert.deepEqual(one("OCCU value-at", (p) => void (p.firstName = "Jiný")).map((x) => x.split(" · ").slice(0, 2)), [["name.changed", "user"]]);
    for (const as of ["EVEN value-at", "EVEN both-at", "EVEN long", "MILI value-at", "OCCU value-at"]) assert.deepEqual(one(as, (_p, e) => void (e.date = "1851")), [`fact.changed · user · ${as}`]);
    assert.deepEqual(one("EVEN value-at", (_p, e) => void (e.customLabel = "Koupil pole.")), ["fact.changed · user · EVEN value-at"]);
    assert.deepEqual(one("EVEN value-at", (_p, e) => void delete e.customLabel), ["fact.changed · user · EVEN value-at"], "its words taken off for certain");
    assert.deepEqual(one("EVEN value-at", (_p, e) => void delete e.place), ["fact.changed · user · EVEN value-at"]);
    // a new child of a couple
    const withChild = structuredClone(data);
    const couple = (Object.values(withChild.partnerships) as AppFact[])[0]!;
    const kid = "person_new_1";
    withChild.persons[kid] = { id: kid, firstName: "Vít", lastName: "Lhoták", gender: "male", isPlaceholder: false, partnerships: [], parentIds: [couple.person1Id, couple.person2Id], childIds: [] };
    couple.childIds = [...(couple.childIds ?? []), kid];
    for (const x of [couple.person1Id, couple.person2Id]) withChild.persons[x].childIds = [...(withChild.persons[x].childIds ?? []), kid];
    const added = plan(a, out(withChild)).map((x) => x.split(" · ")[0]);
    assert.ok(added.includes("person.new") && added.every((k) => k === "person.new" || k!.startsWith("child")), JSON.stringify(added));
    // written: that one fact, every other of the research as it was
    const before = JSON.stringify([...open(a.w).list<Person>("person"), ...open(a.w).list<Family>("family")].map((o) => [o.id, o.events]));
    const id = idOf(a, "BIRT date 1840");
    await send(a.w, edited("BIRT date 1840", (p) => void (p.birthDate = "1841")));
    assert.deepEqual(waits(a.w), []);
    const after = [...open(a.w).list<Person>("person"), ...open(a.w).list<Family>("family")];
    const whose = ownerOf(a, id).id;
    const rest = (all: [string, Event[]][]) => JSON.stringify(all.filter(([o]) => o !== whose));
    assert.equal(rest(after.map((o) => [o.id, o.events])), rest(JSON.parse(before) as [string, Event[]][]));
    assert.deepEqual(now(a, id).map((e) => e[3]), ["1841"]);
  } finally {
    a.w.cleanup();
  }
});
