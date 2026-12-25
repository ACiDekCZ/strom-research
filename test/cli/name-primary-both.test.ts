// Both surnames as one official name (spec 192): Jana born Lhotová, married Pěnkavová, kept both after a divorce —
// "Jana Pěnkavová Lhotová" (the married surname, then the birth one). The research keeps the two names as ever, the
// mark on the married one says both (Name.both); the Strom file writes 2 _STROM_PRIMARY BOTH under it, the standard file
// the name of two first with TYPE birth and TYPE married after it; a sync takes the user's choice there and back, an
// app that never read BOTH (before APP_KNOWS_PRIMARY_BOTH) saw no choice and changes nothing.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { World, hasGit } from "../helpers.ts";
import { validateGedcom } from "../../src/gedcom/validate.ts";
import { appKnowsPrimaryBoth, APP_KNOWS_PRIMARY_BOTH, APP_PRIMARY_BOTH_BETA } from "../../src/core/stromapp.ts";
import { Settings } from "../../src/core/config.ts";
import { BRIDGE_FEATURES } from "../../src/core/live.ts";
import { bothSurnames, currentName, displayName, markValue, primaryName, readMarkValue, shownName } from "../../src/core/people.ts";
import { validateRecord } from "../../src/core/validate.ts";
import type { Person } from "../../src/core/model.ts";

const opts = { skip: !hasGit };

type N = { given: string; surname: string; kind?: string; primary?: true; both?: true };

/** Jana born Lhotová (P1, her baptism S1), married Pěnkavová (F1 with Petr Pěnkavík, P2). */
async function world(): Promise<World> {
  const w = new World();
  await w.ready("world", async () => {
    await w.withTree("Lhotovi");
    await w.ok(["source", "add", "Křest Jany 1931", "--kind", "baptism"]); // S1
    await w.ok(["person", "add", "Jana /Lhotová/", "--sex", "F", "--cite", "S1"]); // P1
    await w.ok(["name", "add", "P1", "Jana /Pěnkavová/", "--kind", "married"]);
    await w.ok(["person", "add", "Petr /Pěnkavík/", "--sex", "M"]); // P2
    await w.ok(["family", "add", "--partner", "P2", "--partner", "P1"]); // F1
  });
  return w;
}

const names = async (w: World, id = "P0001"): Promise<N[]> => (await w.ok(["person", "show", id, "--json"])).json.person.names;
/** Each name's surname, "*" marked, "**" marked with both surnames. */
const shown = (ns: N[]) => ns.map((n) => `${n.surname}${n.primary ? (n.both ? "**" : "*") : ""}`);
const indi = (ged: string, id: string) => ged.split(/\n(?=0 )/).find((r) => r.startsWith("0 @") && r.includes(`\n1 REFN ${id}\n`))!;
/** Each 1 NAME of a record with its TYPE and mark. */
const nameLines = (block: string) => {
  const out: string[] = [];
  let inName = false;
  for (const l of block.split("\n")) {
    if (l.startsWith("1 ")) inName = l.startsWith("1 NAME ");
    if (inName && /^1 NAME |^2 TYPE |^2 _STROM_PRIMARY /u.test(l)) out.push(l);
  }
  return out;
};

async function exported(w: World, flavour: "strom" | "standard"): Promise<string> {
  const out = path.join(w.dir, `${flavour}-${Math.random().toString(36).slice(2)}.ged`);
  await w.ok(["export", "gedcom", "--living", "full", "--for", flavour, ...(flavour === "strom" ? ["--images-for", "none"] : []), "--out", out]);
  return fs.readFileSync(out, "utf8");
}

test("name primary --both: shown by both surnames, the names kept apart; the same again, another kind of name, --clear with it refused; history says it", opts, async () => {
  const w = await world();
  await w.ok(["name", "primary", "P1", "Jana /Pěnkavová/", "--both", "--reason", "po rozvodu obě příjmení"]);
  assert.deepEqual(shown(await names(w)), ["Lhotová", "Pěnkavová**"], "no name joined, none added");
  const show = (await w.ok(["person", "show", "P1"])).out;
  assert.match(show, /^P0001 Jana Pěnkavová Lhotová/u, show);
  assert.match(show, /Jana Pěnkavová \(married\) · current: both surnames/u, show);
  assert.match((await w.ok(["person", "show", "P1", "--json"])).json.person.names[1].both ? "ok" : "", /ok/);
  // the same again; a birth name, an alias: refused, nothing written
  const again = await w.run(["name", "primary", "P1", "Jana /Pěnkavová/", "--both"]);
  assert.equal(again.code, 2);
  assert.match(again.err, /already/);
  const birth = await w.run(["name", "primary", "P1", "Jana /Lhotová/", "--both"]);
  assert.equal(birth.code, 2);
  assert.match(birth.err, /name after a marriage/);
  await w.ok(["name", "add", "P1", "Zdislava /Lhotová/", "--kind", "alias"]);
  assert.equal((await w.run(["name", "primary", "P1", "Zdislava /Lhotová/", "--both"])).code, 2);
  assert.equal((await w.run(["name", "primary", "P1", "--clear", "--both"])).code, 2);
  assert.deepEqual(shown(await names(w)), ["Lhotová", "Pěnkavová**", "Lhotová"]);
  // the married name alone now: both taken off, the mark stays
  await w.ok(["name", "primary", "P1", "Jana /Pěnkavová/"]);
  assert.deepEqual(shown(await names(w)), ["Lhotová", "Pěnkavová*", "Lhotová"]);
  assert.match((await w.ok(["person", "show", "P1"])).out, /^P0001 Jana Pěnkavová  sex/u);
  await w.ok(["name", "primary", "P1", "Jana /Pěnkavová/", "--both"]);
  await w.ok(["name", "primary", "P1", "--clear"]);
  assert.deepEqual(shown(await names(w)), ["Lhotová", "Pěnkavová", "Lhotová"]);
  // the history: in English for the agent, in the research's language for a person
  const subjects = ((await w.ok(["history", "--json"])).json.commits as { subject: string }[]).map((c) => c.subject);
  assert.ok(subjects.includes("P0001 shown by Jana /Pěnkavová/ (both surnames: Jana /Pěnkavová Lhotová/)"), subjects.join("\n"));
  assert.ok(subjects.includes("P0001 shown by Jana /Pěnkavová/ (was Jana /Pěnkavová/ with both surnames)"), subjects.join("\n"));
  await w.ok(["lang", "cs"]);
  const log = (await w.ok(["history"])).out;
  assert.match(log, /Hlavní jméno: obě příjmení – Jana Pěnkavová Lhotová – Jana Lhotová/u, log);
  await w.ok(["lang", "de"]);
  assert.match((await w.ok(["history"])).out, /Hauptname: beide Nachnamen – Jana Pěnkavová Lhotová/u);
  assert.match((await w.ok(["check"])).out, /^ok/);
  w.cleanup();
});

test("name primary --both: decomposed input, a non-Latin script; the person card and the brief say the name of two", opts, async () => {
  const w = await world();
  await w.ok(["person", "add", "Яна /Лхотова/", "--sex", "F"]); // P3
  await w.ok(["name", "add", "P3", "Яна /Пенькавова/".normalize("NFD"), "--kind", "married"]);
  await w.ok(["name", "primary", "P3", "Яна /Пенькавова/".normalize("NFD"), "--both"]);
  assert.deepEqual(shown(await names(w, "P0003")), ["Лхотова", "Пенькавова**"]);
  assert.match((await w.ok(["person", "show", "P3"])).out, /^P0003 Яна Пенькавова Лхотова/u);
  await w.ok(["name", "primary", "P1", "Jana /Pěnkavová/".normalize("NFD"), "--both"]);
  assert.match((await w.ok(["person", "show", "P1"])).out, /^P0001 Jana Pěnkavová Lhotová/u);
  assert.match((await w.ok(["person", "list"])).out, /Jana Pěnkavová Lhotová/u);
  assert.match((await w.ok(["check"])).out, /^ok/);
  w.cleanup();
});

test("the model: shownName of both surnames, the married one first; one where they are the same; the identity stays the birth name", () => {
  const p = { id: "P0001", sex: "F", names: [{ given: "Jana", surname: "Lhotová" }, { given: "Jana", surname: "Pěnkavová", kind: "married", primary: true, both: true }], events: [], notes: [] } as unknown as Person;
  assert.equal(primaryName(p).surname, "Lhotová");
  assert.equal(currentName(p).surname, "Pěnkavová");
  assert.equal(shownName(p).surname, "Pěnkavová Lhotová");
  assert.equal(displayName(p), "Jana Pěnkavová Lhotová");
  assert.ok(bothSurnames(p));
  // a man too (K1.6): nothing turned into another form
  const man = { ...p, sex: "M", names: [{ given: "Petr", surname: "Lhoták" }, { given: "Petr", surname: "Pěnkavík", kind: "married", primary: true, both: true }] } as unknown as Person;
  assert.equal(displayName(man), "Petr Pěnkavík Lhoták");
  // the same surname: one
  const same = { ...p, names: [{ given: "Jana", surname: "Lhotová" }, { given: "Jana", surname: "LHOTOVÁ".normalize("NFD"), kind: "married", primary: true, both: true }] } as unknown as Person;
  assert.equal(shownName(same).surname, "LHOTOVÁ".normalize("NFD"));
  // both on a name of another kind, or without the mark: nothing
  const alias = { ...p, names: [{ given: "Jana", surname: "Lhotová" }, { given: "Jana", surname: "Pěnkavová", kind: "alias", primary: true, both: true }] } as unknown as Person;
  assert.equal(shownName(alias).surname, "Pěnkavová");
  const unmarked = { ...p, names: [{ given: "Jana", surname: "Lhotová" }, { given: "Jana", surname: "Pěnkavová", kind: "married", both: true }] } as unknown as Person;
  assert.equal(displayName(unmarked), "Jana Lhotová");
  // the value of a choice (a conflict's side, an undo)
  assert.equal(markValue(p.names[1], true), "both:Jana /Pěnkavová/");
  assert.deepEqual(readMarkValue("both:Jana /Pěnkavová/"), { text: "Jana /Pěnkavová/", both: true });
  assert.deepEqual(readMarkValue("Jana /Pěnkavová/"), { text: "Jana /Pěnkavová/", both: false });
  assert.deepEqual(readMarkValue(""), { text: "", both: false });
});

test("validate: both is true or left out", () => {
  const rec = (names: unknown[]) => ({ id: "P0001", type: "person", sex: "F", names, events: [], notes: [], created: "2026-12-17T00:00:00Z", updated: "2026-12-17T00:00:00Z" });
  assert.deepEqual(validateRecord(rec([{ given: "Jana", surname: "Lhotová" }, { given: "Jana", surname: "Pěnkavová", kind: "married", primary: true, both: true }])).filter((x) => x.path.startsWith("names")), []);
  assert.deepEqual(validateRecord(rec([{ given: "Jana", surname: "Lhotová" }, { given: "Jana", surname: "Pěnkavová", kind: "married", primary: true, both: "yes" }])).filter((x) => x.path.startsWith("names")).map((x) => x.path), ["names[1].both"]);
});

test("the Strom file: BOTH under the married name, last, the identity first; the standard file: the name of two first, TYPE birth and TYPE married after it, no tag", opts, async () => {
  const w = await world();
  await w.ok(["name", "primary", "P1", "Jana /Pěnkavová/", "--both"]);
  const ged = await exported(w, "strom");
  const lines = nameLines(indi(ged, "P0001"));
  assert.equal(lines[0], "1 NAME Jana /Lhotová/");
  assert.deepEqual(lines.slice(-3), ["1 NAME Jana /Pěnkavová/", "2 TYPE married", "2 _STROM_PRIMARY BOTH"]);
  assert.equal(lines.filter((l) => l.includes("_STROM_PRIMARY")).length, 1);
  assert.deepEqual(validateGedcom(ged), []);
  const std = await exported(w, "standard");
  assert.doesNotMatch(std, /_STROM_PRIMARY/);
  assert.deepEqual(nameLines(indi(std, "P0001")), ["1 NAME Jana /Pěnkavová Lhotová/", "1 NAME Jana /Lhotová/", "2 TYPE birth", "1 NAME Jana /Pěnkavová/", "2 TYPE married"]);
  assert.deepEqual(validateGedcom(std), []);
  // no choice: the files as ever (nothing new written: K1.5)
  await w.ok(["name", "primary", "P1", "--clear"]);
  assert.doesNotMatch(await exported(w, "strom"), /_STROM_PRIMARY/);
  assert.equal(nameLines(indi(await exported(w, "standard"), "P0001"))[0], "1 NAME Jana /Lhotová/");
  w.cleanup();
});

/** What the research gives the app: its Strom file; asApp: as the app sends it back (SOUR STROM, its version). */
const given = (w: World) => exported(w, "strom");
const asApp = (t: string, version?: string) => t.replace("1 SOUR STROM_RESEARCH", version ? `1 SOUR STROM\n2 VERS ${version}` : "1 SOUR STROM");
const send = (w: World, t: string) => {
  const f = path.join(w.dir, `app-${Math.random().toString(36).slice(2)}.ged`);
  fs.writeFileSync(f, t);
  return f;
};
const unmark = (t: string) => t.replace(/\n2 _STROM_PRIMARY (?:Y|BOTH)/g, "");
const markOn = (t: string, name: string, mark = "Y") => unmark(t).replace(new RegExp(`(\\n1 NAME ${name.replace(/[/]/g, "\\/")}\\n(?:2 (?!_STROM_PRIMARY).*\\n)*)`, "u"), `$12 _STROM_PRIMARY ${mark}\n`);
type Change = { kind: string; action: string; person?: string; shown?: { theirs: string; mine: string } };

test("sync: both surnames chosen in the app taken (said, undone); sent back unchanged nothing; back at the married name alone", opts, async () => {
  const w = await world();
  const t = asApp(await given(w), "3.39.0");
  const file = send(w, markOn(t, "Jana /Pěnkavová/", "BOTH"));
  const plan = (await w.ok(["sync", file, "--json"])).json.changes as Change[];
  assert.deepEqual(plan.map((c) => [c.kind, c.action, c.person, c.shown?.theirs]), [["name.shown", "correct", "P0001", "both|jana pěnkavová"]], JSON.stringify(plan));
  const human = (await w.ok(["sync", file], { tty: true })).out;
  assert.match(human, /nezvoleno → Jana Pěnkavová Lhotová/u, human);
  const input = (await w.ok(["sync", file, "--apply", "--json"])).json.input as string;
  assert.deepEqual(shown(await names(w)), ["Lhotová", "Pěnkavová**"]);
  // given back unchanged: nothing
  const again = asApp(await given(w), "3.39.0");
  assert.match(again, /_STROM_PRIMARY BOTH/);
  assert.deepEqual((await w.ok(["sync", send(w, again), "--json"])).json.changes, []);
  // the married name alone in the app (Y): both taken off, the mark stays
  await w.ok(["sync", send(w, markOn(again, "Jana /Pěnkavová/")), "--apply"]);
  assert.deepEqual(shown(await names(w)), ["Lhotová", "Pěnkavová*"]);
  // undone: as before the first send
  await w.ok(["sync", "undo", input]);
  assert.ok(!(await names(w)).some((n) => n.both), "the first send undone");
  assert.match((await w.ok(["check"])).out, /^ok/);
  w.cleanup();
});

test("sync: an app that never read BOTH sends no choice — the research's both stays; its own choice taken; the gate prepared", opts, async () => {
  const w = await world();
  await w.ok(["name", "primary", "P1", "Jana /Pěnkavová/", "--both"]);
  const t = await given(w);
  // the app 3.18–3.38 keeps no BOTH (it reads Y alone): the mark is gone from what it sends — it saw no choice
  for (const v of ["3.18.0", "3.38.2", undefined]) {
    const file = send(w, unmark(asApp(t, v)));
    assert.deepEqual((await w.ok(["sync", file, "--json"])).json.changes, [], `app ${v ?? "unknown"}`);
    await w.ok(["sync", file, "--apply"]);
    assert.deepEqual(shown(await names(w)), ["Lhotová", "Pěnkavová**"]);
  }
  // the user of such an app chooses the married name (Y): theirs — both off (it never knew it)
  await w.ok(["sync", send(w, markOn(asApp(t, "3.18.0"), "Jana /Pěnkavová/")), "--apply"]);
  assert.deepEqual(shown(await names(w)), ["Lhotová", "Pěnkavová*"]);
  // the gate: the app 3.39.0, never on a beta
  assert.equal(APP_KNOWS_PRIMARY_BOTH, "3.39.0");
  assert.equal(APP_PRIMARY_BOTH_BETA, undefined);
  const prod = new Settings({ STROM_APP_URL: "https://stromapp.info/run/" }, {});
  const beta = new Settings({ STROM_APP_URL: "https://beta.stromapp.info/run/" }, {});
  for (const v of [undefined, "", "3.38.0", "3.39.0-beta.4", "neznámá"]) {
    assert.equal(appKnowsPrimaryBoth(prod, v), false, String(v));
    assert.equal(appKnowsPrimaryBoth(beta, v), false, String(v));
  }
  for (const v of ["3.39.0", "4.0.0"]) {
    assert.equal(appKnowsPrimaryBoth(prod, v), true, v);
    assert.equal(appKnowsPrimaryBoth(beta, v), true, v);
  }
  assert.ok((BRIDGE_FEATURES as readonly string[]).includes("person.primary.both"));
  w.cleanup();
});

test("sync: an app that sends BOTH knows it — a person's both missing from its file is the user's 'none'", opts, async () => {
  const w = await world();
  await w.ok(["person", "add", "Žofie /Lhotová/", "--sex", "F"]); // P3
  await w.ok(["name", "add", "P3", "Žofie /Brkoslavová/", "--kind", "married"]);
  await w.ok(["name", "primary", "P1", "Jana /Pěnkavová/", "--both"]);
  await w.ok(["name", "primary", "P3", "Žofie /Brkoslavová/", "--both"]);
  const t = asApp(await given(w), "3.39.0");
  // the user took both off Jana in the app, Žofie keeps hers
  const file = send(w, t.replace(/(\n1 NAME Jana \/Pěnkavová\/\n2 TYPE married)\n2 _STROM_PRIMARY BOTH/u, "$1"));
  const plan = (await w.ok(["sync", file, "--json"])).json.changes as Change[];
  assert.deepEqual(plan.map((c) => [c.kind, c.action, c.person, c.shown?.theirs]), [["name.shown", "correct", "P0001", "none"]], JSON.stringify(plan));
  await w.ok(["sync", file, "--apply"]);
  assert.deepEqual(shown(await names(w)), ["Lhotová", "Pěnkavová"]);
  assert.deepEqual(shown(await names(w, "P0003")), ["Lhotová", "Brkoslavová**"]);
  w.cleanup();
});

test("sync: changed in the app and by the research since — a conflict of the name shown, both said as the name of two, decided by --take", opts, async () => {
  const w = await world();
  const t = asApp(await given(w), "3.39.0");
  await w.ok(["name", "primary", "P1", "Jana /Lhotová/"]); // the research
  const r = (await w.ok(["sync", send(w, markOn(t, "Jana /Pěnkavová/", "BOTH")), "--apply", "--json"])).json;
  assert.equal(r.conflicts?.length, 1, JSON.stringify(r));
  const x = r.conflicts[0] as { id: string };
  assert.deepEqual(shown(await names(w)), ["Lhotová*", "Pěnkavová"], "nothing changed before it is decided");
  const c = (await w.ok(["conflict", "show", x.id, "--json"])).json.conflict as { primary?: true; claims: { value: string; text?: string }[] };
  assert.equal(c.primary, true);
  assert.deepEqual(c.claims.map((k) => k.value).sort(), ["Jana /Lhotová/", "both:Jana /Pěnkavová/"]);
  // the app is told the user's side as the name of two
  const x1 = /\n1 _STROM_CONFLICT X0001\n(?:[2-9] .*\n)*/u.exec(indi(await given(w), "P0001") + "\n")![0];
  assert.match(x1, /\n2 VAL Jana Pěnkavová Lhotová\n3 [\s\S]*_STROM_SIDE user/u, x1);
  await w.ok(["conflict", "resolve", x.id, "--take", "user", "--reasoning", "obě příjmení po rozvodu"]);
  assert.deepEqual(shown(await names(w)), ["Lhotová", "Pěnkavová**"]);
  assert.match((await w.ok(["check"])).out, /^ok/);
  w.cleanup();
});

test("sync from the app's JSON: primaryName both, with its married surname; none without one", opts, async () => {
  const w = await world();
  const id = JSON.parse(fs.readFileSync(path.join(w.cwd, "strom.json"), "utf8")).id;
  const json = (extra: Record<string, unknown>) => {
    const f = path.join(w.dir, `strom-${Math.random().toString(36).slice(2)}.json`);
    fs.writeFileSync(f, JSON.stringify({ version: 32, research: { id }, persons: { a: { id: "a", firstName: "Jana", lastName: "Lhotová", marriedSurname: "Pěnkavová", gender: "female", refn: "P0001", ...extra } }, partnerships: {} }));
    return f;
  };
  const kinds = async (f: string) => ((await w.ok(["sync", f, "--json"])).json.changes as Change[]).filter((c) => c.kind === "name.shown").map((c) => [c.action, c.shown?.theirs]);
  assert.deepEqual(await kinds(json({ primaryName: "both", marriedSurname: undefined })), []);
  assert.deepEqual(await kinds(json({ primaryName: "both" })), [["add", "both|jana pěnkavová"]]);
  await w.ok(["sync", json({ primaryName: "both" }), "--apply"]);
  assert.deepEqual(shown(await names(w)), ["Lhotová", "Pěnkavová**"]);
  w.cleanup();
});

test("a tree taken in (intake): BOTH kept on the married name; the app's file for other programs read as its Strom file; another program's name of two stays one surname", opts, async () => {
  const w = new World();
  await w.withTree("Lhotovi");
  const f = path.join(w.dir, "lhotovi.ged");
  fs.writeFileSync(f, ["0 HEAD", "1 SOUR STROM", "2 VERS 3.39.0", "1 GEDC", "2 VERS 5.5.1", "1 CHAR UTF-8",
    // the Strom file's shape (2a)
    "0 @I1@ INDI", "1 NAME Jana /Lhotová/", "1 NAME Jana /Pěnkavová/", "2 TYPE married", "2 _STROM_PRIMARY BOTH", "1 SEX F",
    // the app's file for other programs (2b): the name of two first, its status there; "both" in any case
    "0 @I2@ INDI", "1 NAME Ing. Žofie /Brkoslavová Lhotová/", "2 NPFX Ing.", "2 _STROM_PRIMARY both", "2 _STROM_STATUS proven", "1 NAME Ing. Žofie /Lhotová/", "2 TYPE birth", "1 NAME Žofie /Brkoslavová/", "2 TYPE married", "1 SEX F",
    // BOTH under the birth name: on the married one
    "0 @I3@ INDI", "1 NAME Lhotěnka /Lhotová/", "2 _STROM_PRIMARY BOTH", "1 NAME Lhotěnka /Kosová/", "2 TYPE married", "1 SEX F",
    // BOTH without a name after a marriage: no choice
    "0 @I4@ INDI", "1 NAME Marta /Lhotová/", "2 _STROM_PRIMARY BOTH", "1 SEX F",
    // another program's two surnames, no mark: one surname
    "0 @I5@ INDI", "1 NAME Lucía /Lhoťanová Kosová/", "1 NAME Lucía /Kosová/", "2 TYPE married", "1 SEX F",
    "0 TRLR", ""].join("\n"));
  await w.ok(["intake", f]);
  const people = (await w.ok(["person", "list", "--json", "--full"])).json.persons as { names: (N & { prefix?: string })[] }[];
  assert.deepEqual(people.map((p) => shown(p.names)), [["Lhotová", "Pěnkavová**"], ["Lhotová", "Brkoslavová**"], ["Lhotová", "Kosová**"], ["Lhotová"], ["Lhoťanová Kosová", "Kosová"]]);
  assert.equal(people[1]!.names[0]!.prefix, "Ing.", "the titles of the name kept");
  assert.match((await w.ok(["person", "show", "Žofie Brkoslavová Lhotová"])).out, /^P0002 Ing\. Žofie Brkoslavová Lhotová/u);
  assert.match((await w.ok(["check"])).out, /^ok/);
  w.cleanup();
});

test("sync: the app's file for other programs (the name of two first) read as its Strom file — nothing renamed, both taken", opts, async () => {
  const w = await world();
  const t = asApp(await given(w), "3.39.0");
  const two = t.replace(/\n1 NAME Jana \/Lhotová\/\n(2 TYPE birth\n)?/u, "\n1 NAME Jana /Pěnkavová Lhotová/\n2 _STROM_PRIMARY BOTH\n1 NAME Jana /Lhotová/\n2 TYPE birth\n");
  assert.match(two, /1 NAME Jana \/Pěnkavová Lhotová\//u);
  const plan = (await w.ok(["sync", send(w, two), "--json"])).json.changes as Change[];
  assert.deepEqual(plan.map((c) => [c.kind, c.action, c.shown?.theirs]), [["name.shown", "correct", "both|jana pěnkavová"]], JSON.stringify(plan));
  w.cleanup();
});

test("merge: the duplicate's both carries over with its mark where the kept one has none", opts, async () => {
  const w = await world();
  await w.ok(["person", "add", "Jana /Lhotová/", "--sex", "F"]); // P3, the duplicate
  await w.ok(["name", "add", "P3", "Jana /Pěnkavová/", "--kind", "married"]);
  await w.ok(["name", "primary", "P3", "Jana /Pěnkavová/", "--both"]);
  await w.ok(["person", "merge", "P1", "P3", "--reason", "the same woman"]);
  assert.deepEqual(shown(await names(w)), ["Lhotová", "Pěnkavová**"]);
  assert.match((await w.ok(["check"])).out, /^ok/);
  w.cleanup();
});
