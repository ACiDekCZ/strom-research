// strom sync (spec 195): what the user took off in the Strom app since the research gave the tree — a note of a person
// or a couple, a fact's note, another name — never "nothing new" and never deleted in silence. A note of a person or
// a couple the research has as the app was given it is taken back with its history (strom note restore puts it back),
// one the research changed since the person's question, a line written over corrected with its history (no
// second note); with no state the file stands on only said; a tree sent back unedited is nothing at all (a long note,
// an emoji at its end, any script).

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { execFileSync, spawnSync } from "node:child_process";
import { World, hasGit } from "../helpers.ts";
import { Tree } from "../../src/core/tree.ts";
import { exportGedcom } from "../../src/gedcom/export.ts";
import type { Event, Family, Name, Person } from "../../src/core/model.ts";
import { ORIGINS_SETTLED, ORIGINS_TREE_SETTLED } from "../../src/core/originfix.ts";
import { madeByResearch, type Makers } from "../../src/core/sync.ts";
import { compareVersions } from "../../src/core/update.ts";

const opts = { skip: !hasGit };
const PERSON = { tty: true };
/** As the Strom app's bridge writes a send: the person's. */
const FROM_APP = { env: { STROM_FOR_APP: "1" } };
const AGENT = { env: { CLAUDECODE: "1" } };

const open = (w: World) => Tree.open(w.cwd, w.env);
const gitHead = (w: World) => execFileSync("git", ["rev-parse", "HEAD"], { cwd: w.cwd, encoding: "utf8" }).trim();
/** What the research gives the Strom app (with the state it is of), as the app sends it back. */
const appFile = (w: World) => exportGedcom(open(w), { for: "strom", head: gitHead(w) }).text.replace("1 SOUR STROM_RESEARCH", "1 SOUR STROM");
const gone = (changes: any[]): any[] => changes.filter((c) => c.code === "gone" || c.gone || c.kind === "note.gone");
/** As an app that keeps a source's fields (3.27.0-beta.5 on) says it is. */
const version = (t: string, v = "3.39.0") => t.replace(/^1 SOUR STROM\r?\n2 VERS [^\n]*\n/mu, `1 SOUR STROM\n2 VERS ${v}\n`);

/** A note long past the GEDCOM's line (cut at 248 bytes into CONC), an emoji at its end and a Greek word. */
const LONG = `Statek ze Lhoty předán synovi; ${"výměnek s právem bydlení ve výminku a polovinou zahrady, ".repeat(5)}Ελλάδα 🌳`;

/** Lhotákovi: Václav with two notes and another name, Ludmila, their marriage with a note, Václav's baptism with one. */
async function setUp(): Promise<World> {
  const w = new World();
  await w.ready("setUp", async () => {
    await w.withTree("Lhotákovi");
    await w.ok(["lang", "cs"]);
    await w.ok(["person", "add", "Václav /Lhoták/", "--sex", "M"], PERSON); // P0001
    await w.ok(["note", "add", "P0001", "Sedlák ze Lhoty č. 12."], PERSON);
    await w.ok(["note", "add", "P0001", LONG], PERSON);
    await w.ok(["name", "add", "P0001", "Wenzel /Lhottak/"], PERSON);
    await w.ok(["source", "add", "Křest Václava Lhotáka 1871", "--kind", "baptism", "--transcript", "Václav, syn Jana Lhotáka ze Lhoty č. 12.", "--locator", "fol. 12"], PERSON); // S0001
    await w.ok(["event", "add", "P0001", "CHR", "--date", "3 MAR 1871", "--place", "Lhota", "--note", "Kmotr z Lhoty.", "--cite", "S0001", "--locator", "fol. 12"], PERSON);
    await w.ok(["person", "add", "Ludmila /Lhotáková/", "--sex", "F"], PERSON); // P0002
    await w.ok(["family", "add", "--partner", "P0001", "--partner", "P0002"], PERSON); // F0001
    await w.ok(["note", "add", "F0001", "Svatba ve Lhotě."], PERSON);
  });
  return w;
}

function send(w: World, name: string, text: string): string {
  const file = path.join(w.dir, name);
  fs.writeFileSync(file, text);
  return file;
}

/** The file's text without one NOTE (with its CONT/CONC lines) whose first line starts so. */
function withoutNote(ged: string, level: number, starts: string): string {
  const lines = ged.split(/\r?\n/u);
  const i = lines.findIndex((l) => l.startsWith(`${level} NOTE ${starts}`));
  assert.ok(i >= 0, `no ${level} NOTE ${starts}`);
  let j = i + 1;
  while (j < lines.length && /^(\d+) CON[CT]/u.test(lines[j]!) && Number(lines[j]!.split(" ")[0]) === level + 1) j++;
  return [...lines.slice(0, i), ...lines.slice(j)].join("\n");
}

test("a tree sent back unedited is nothing at all: no change, nothing said gone (a long note, an emoji at its cut)", opts, async () => {
  const w = await setUp();
  try {
    const ged = appFile(w);
    assert.ok(ged.includes("1 CONC") || ged.includes("2 CONC"), "the long note is cut into CONC lines");
    const r = await w.ok(["sync", send(w, "same.ged", ged), "--json"]);
    assert.deepEqual(r.json.changes, [], JSON.stringify(r.json.changes));
    const text = await w.ok(["sync", send(w, "same2.ged", ged)]);
    assert.doesNotMatch(text.out, /strom note retract|\uFFFD/u);
  } finally {
    w.cleanup();
  }
});

test("a person's note taken off in the app, the research's as given: taken back with its history, not exported, restored, undone", opts, async () => {
  const w = await setUp();
  try {
    const file = send(w, "gone.ged", withoutNote(appFile(w), 1, "Sedlák ze Lhoty"));
    const r = await w.ok(["sync", file, "--json"]);
    const said = gone(r.json.changes);
    assert.equal(said.length, 1, JSON.stringify(r.json.changes));
    assert.deepEqual([said[0].kind, said[0].action, said[0].person, said[0].noteN, said[0].text], ["note.gone", "remove", "P0001", 1, "Sedlák ze Lhoty č. 12."]);
    const text = await w.ok(["sync", file]);
    assert.match(text.out, /poznámka už v něm není — „Sedlák ze Lhoty č\. 12\.“/u);
    assert.doesNotMatch(text.out, /nic nového|strom note retract/u);
    const done = await w.ok(["sync", file, "--apply", "--json"], PERSON);
    const p = open(w).get<Person>("P0001")!;
    assert.deepEqual(p.notes.map((n) => n.text.slice(0, 6)), ["Statek"]);
    assert.equal(p.retractedNotes?.length, 1);
    assert.equal(p.retractedNotes![0]!.text, "Sedlák ze Lhoty č. 12.");
    assert.match(p.retractedNotes![0]!.retracted.reason, /odebráno v aplikaci Strom/u);
    assert.ok(!appFile(w).includes("Sedlák ze Lhoty"), "not exported again");
    // the same file again: nothing more
    const again = await w.ok(["sync", send(w, "again.ged", fs.readFileSync(file, "utf8")), "--json"]);
    assert.deepEqual(again.json.changes, [], JSON.stringify(again.json.changes));
    // undone: back as it was; restored by hand: back too
    await w.ok(["sync", "undo", done.json.input], PERSON);
    assert.deepEqual(open(w).get<Person>("P0001")!.notes.map((n) => n.text), ["Sedlák ze Lhoty č. 12.", LONG]);
    assert.ok(!open(w).get<Person>("P0001")!.retractedNotes?.length);
    await w.ok(["sync", file, "--apply"], PERSON);
    await w.ok(["note", "restore", "P0001", "1", "--reason", "přece jen"], PERSON);
    assert.ok(open(w).get<Person>("P0001")!.notes.some((n) => n.text === "Sedlák ze Lhoty č. 12."));
  } finally {
    w.cleanup();
  }
});

test("a note the research changed since it was given, taken off in the app: the person's question, nothing taken till they decide", opts, async () => {
  const w = await setUp();
  try {
    const file = send(w, "gone.ged", withoutNote(appFile(w), 1, "Sedlák ze Lhoty"));
    await w.ok(["note", "edit", "P0001", "1", "Sedlák ze Lhoty č. 12, rychtář.", "--reason", "matrika"], PERSON);
    const r = await w.ok(["sync", file, "--json"]);
    assert.deepEqual(gone(r.json.changes).map((c: any) => `${c.kind} ${c.action} ${c.noteN}`), ["note.gone conflict 1"], JSON.stringify(r.json.changes));
    const a = await w.ok(["sync", file, "--apply", "--json"], PERSON);
    const live = () => open(w).get<Person>("P0001")!.notes.map((n) => n.text);
    assert.ok(live().includes("Sedlák ze Lhoty č. 12, rychtář."));
    assert.equal(a.json.conflicts.length, 1);
    await w.ok(["conflict", "resolve", a.json.conflicts[0].id, "--take", "user", "--reasoning", "omyl"], PERSON);
    assert.ok(!live().includes("Sedlák ze Lhoty č. 12, rychtář."));
  } finally {
    w.cleanup();
  }
});

test("a note written over in the app: corrected, the text it had in its history, no second note; undone back", opts, async () => {
  const w = await setUp();
  try {
    const ged = appFile(w).replace("1 NOTE Sedlák ze Lhoty č. 12.", "1 NOTE Чтение: hospodář na gruntě 7, zemřel 1903 🌳");
    const file = send(w, "over.ged", ged);
    const r = await w.ok(["sync", file, "--json"]);
    assert.deepEqual(r.json.changes.map((c: any) => `${c.kind} ${c.action}`), ["note.changed correct"], JSON.stringify(r.json.changes));
    const done = await w.ok(["sync", file, "--apply", "--json"], PERSON);
    const p = open(w).get<Person>("P0001")!;
    assert.equal(p.notes.length, 2);
    assert.equal(p.notes[0]!.text, "Чтение: hospodář na gruntě 7, zemřel 1903 🌳");
    assert.deepEqual(p.notes[0]!.edits?.map((e) => e.text), ["Sedlák ze Lhoty č. 12."]);
    await w.ok(["sync", "undo", done.json.input], PERSON);
    const back = open(w).get<Person>("P0001")!.notes[0]!;
    assert.equal(back.text, "Sedlák ze Lhoty č. 12.");
    assert.equal(back.edits, undefined);
    // the research changed it since: the user's to pick
    await w.ok(["note", "edit", "P0001", "1", "Sedlák ze Lhoty č. 12, rychtář.", "--reason", "matrika"], PERSON);
    const pick = await w.ok(["sync", send(w, "over2.ged", ged), "--json"]);
    assert.deepEqual(pick.json.changes.map((c: any) => `${c.kind} ${c.action}`), ["note.changed pick"], JSON.stringify(pick.json.changes));
  } finally {
    w.cleanup();
  }
});

test("the long note with an emoji taken off, the couple's note, the baptism's note, another name: each said", opts, async () => {
  const w = await setUp();
  try {
    let ged = withoutNote(appFile(w), 1, "Statek ze Lhoty");
    ged = withoutNote(ged, 1, "Svatba ve Lhotě");
    ged = ged.replace(/\n2 NOTE Kmotr z Lhoty\./u, "");
    assert.ok(!ged.includes("Kmotr z Lhoty"), ged);
    ged = ged.replace(/1 NAME Wenzel \/Lhottak\/\n(?:2 .*\n)*/u, "");
    assert.ok(!ged.includes("Wenzel"));
    const r = await w.ok(["sync", send(w, "gone.ged", ged), "--json"]);
    const said = gone(r.json.changes);
    const by = (kind: string) => said.filter((c: { kind: string }) => c.kind === kind);
    assert.deepEqual(by("note.gone").map((c: { action: string }) => c.action), ["remove", "remove"], JSON.stringify(said));
    assert.ok(by("note.gone").some((c: { text: string }) => c.text.endsWith("Ελλάδα 🌳") && !c.text.includes("\uFFFD")));
    assert.ok(by("note.gone").some((c: { family?: string }) => c.family === "F0001"));
    assert.deepEqual(by("fact.note").map((c: { action: string; text: string }) => `${c.action} ${c.text}`), ["correct "], JSON.stringify(said));
    assert.deepEqual(by("name.gone").map((c: { text: string; action: string }) => `${c.action} ${c.text}`), ["remove Wenzel /Lhottak/"]);
    assert.equal(r.json.changes.length, said.length, JSON.stringify(r.json.changes));
    const text = await w.ok(["sync", send(w, "gone2.ged", ged)]);
    assert.match(text.out, /jméno už v něm není — Wenzel \/Lhottak\//u);
    assert.doesNotMatch(text.out, /strom (note|name) retract/u);
    const done = await w.ok(["sync", send(w, "gone3.ged", ged), "--apply", "--json"], FROM_APP);
    const p = open(w).get<Person>("P0001")!;
    assert.deepEqual(p.retractedNames?.map((n) => n.given), ["Wenzel"]);
    assert.ok(!appFile(w).includes("Wenzel"), "not exported again");
    await w.ok(["sync", "undo", done.json.input], PERSON);
    assert.ok(open(w).get<Person>("P0001")!.names.some((n) => n.given === "Wenzel"));
    assert.ok(!open(w).get<Person>("P0001")!.retractedNames?.length);
  } finally {
    w.cleanup();
  }
});

test("another name written over in the app: the new one, the old taken back with its history — no two names; a source's transcript taken off: said", opts, async () => {
  const w = await setUp();
  try {
    const ged = appFile(w).replace("1 NAME Wenzel /Lhottak/", "1 NAME Venceslaus /Lhotak/");
    const done = await w.ok(["sync", send(w, "over.ged", ged), "--apply", "--json"], FROM_APP);
    const p = open(w).get<Person>("P0001")!;
    assert.deepEqual(p.names.map((n) => n.given), ["Václav", "Venceslaus"], JSON.stringify(p.names));
    assert.deepEqual(p.retractedNames?.map((n) => n.given), ["Wenzel"]);
    assert.ok(done.json.input);
    // the transcript of a source as the app was given it, gone from the file (an app that keeps a source's fields)
    const given = version(appFile(w));
    assert.match(given, /\n1 TEXT Václav, syn Jana/u);
    const off = given.replace(/\n1 TEXT Václav, syn Jana[^\n]*/u, "");
    const r = await w.ok(["sync", send(w, "text.ged", off), "--json"]);
    assert.deepEqual(gone(r.json.changes).map((c: any) => `${c.kind} ${c.action} ${c.fields}`), ["source.changed report text"], JSON.stringify(r.json.changes));
    const text = await w.ok(["sync", send(w, "text2.ged", off)]);
    assert.match(text.out, /přepis nebo strana už v něm nejsou/u);
    assert.match(text.out, /strom source show S0001/u);
    // an older app that keeps no source's fields: nothing
    const older = await w.ok(["sync", send(w, "text3.ged", version(off, "3.20.0")), "--json"]);
    assert.deepEqual(gone(older.json.changes), [], JSON.stringify(older.json.changes));
  } finally {
    w.cleanup();
  }
});

test("with no state the file stands on, a note the file lacks is said only for a file of this research; a line cut short is no removal", opts, async () => {
  const w = await setUp();
  try {
    const ged = withoutNote(appFile(w), 1, "Sedlák ze Lhoty");
    const noHead = ged.replace(/1 _STROM_HEAD .*\n/u, "");
    assert.ok(!noHead.includes("_STROM_HEAD"));
    const r = await w.ok(["sync", send(w, "nohead.ged", noHead), "--json"]);
    assert.deepEqual(gone(r.json.changes).map((c: { kind: string; action: string }) => `${c.kind} ${c.action}`), ["note.gone report"], JSON.stringify(r.json.changes));
    // another family tree (no ID of this research): nothing of the kind
    const foreign = noHead.replace(/1 _STROM_TREE .*\n/u, "").replace(/1 _STROM_APP_TREE .*\n/u, "");
    const f = await w.ok(["sync", send(w, "foreign.ged", foreign), "--json"]);
    assert.deepEqual(gone(f.json.changes), [], JSON.stringify(f.json.changes));
    // the long note kept cut short by the app (its first lines only): still there
    const cut = appFile(w).replace(/(1 NOTE Statek ze Lhoty[^\n]*)(\n2 CON[CT] [^\n]*)+/u, "$1");
    assert.notEqual(cut, appFile(w));
    const c = await w.ok(["sync", send(w, "cut.ged", cut), "--json"]);
    assert.deepEqual(gone(c.json.changes), [], JSON.stringify(c.json.changes));
  } finally {
    w.cleanup();
  }
});

/**
 * The research as a strom older than origins (spec 066) left it: no fact or name says whose it is, the origins not
 * settled yet — the next start settles them (marking nothing of these: no import, no send of the app).
 */
function noOrigins(w: World): void {
  const tree = open(w);
  tree.withTreeLock(() => {
    const all = [...tree.list<Person>("person"), ...tree.list<Family>("family")].map((p) => ({
      ...p,
      events: p.events.map(({ origin: _o, ...e }: Event) => e),
      ...("names" in p ? { names: p.names.map(({ origin: _o, ...n }: Name) => n) } : {}),
    }));
    tree.putMany(all, [], { op: "tree.settle", targets: all.map((r) => r.id), summary: "as an older strom left it" }, (c) => {
      c.settled = (c.settled ?? []).filter((x) => x !== ORIGINS_SETTLED && x !== ORIGINS_TREE_SETTLED);
    });
    tree.commit("As an older strom left it");
  });
}

test("an older research's facts and names with no origin: an agent's sync takes off no note, godmother's note or name the user wrote — only says it; the research's own it takes off; the person's sync takes the user's off with their history (195, nález 1)", opts, async () => {
  const w = await setUp();
  try {
    const chr = open(w).get<Person>("P0001")!.events.find((e) => e.kind === "CHR")!.id;
    await w.ok(["event", "edit", chr, "--with", "godparent:Marie Lhotáková (selka z Lhoty)", "--reason", "slovo záznamu"], PERSON);
    // the research's own fact with a note and a name (an agent's)
    await w.ok(["event", "add", "P0002", "RESI", "--date", "1880", "--place", "Lhota", "--note", "Bydlí u Lhotů."], AGENT);
    await w.ok(["name", "add", "P0002", "Lida /Lhotakova/"], AGENT);
    noOrigins(w);
    const was = (who: string) => open(w).get<Person>(who)!;
    assert.ok([...was("P0001").events, ...was("P0002").events].every((e) => !e.origin) && was("P0001").names.every((n) => !n.origin));
    const resi = was("P0002").events.find((e) => e.kind === "RESI")!.id;
    const ged = version(appFile(w))
      .replace(/\n2 NOTE Kmotr z Lhoty\./u, "")
      .replace(/(\n3 NOTE selka z Lhoty)/u, "")
      .replace(/1 NAME Wenzel \/Lhottak\/\n(?:2 .*\n)*/u, "")
      .replace(/1 NAME Lida \/Lhotakova\/\n(?:2 .*\n)*/u, "")
      .replace(/\n3 CONT Bydlí u Lhotů\./u, "");
    for (const t of ["Kmotr z Lhoty", "selka z Lhoty", "Wenzel", "Lida", "Bydlí u Lhotů"]) assert.ok(!ged.includes(t), `${t}\n${ged}`);
    const file = send(w, "older.ged", ged);
    const r = await w.ok(["sync", file, "--apply", "--json"], AGENT);
    const p1 = was("P0001");
    const c = p1.events.find((e) => e.id === chr)!;
    assert.equal(c.note, "Kmotr z Lhoty.", "the user's fact's note: taken off by nobody but the user");
    assert.equal(c.participants?.find((x) => x.role === "godparent")?.note, "selka z Lhoty");
    assert.ok(p1.names.some((n) => n.given === "Wenzel") && !p1.retractedNames?.length, "the user's name stays");
    assert.deepEqual(
      (r.json.skipped as { code: string; params: Record<string, string> }[]).filter((x) => x.code === "sync.origin").map((x) => x.params.event ?? x.params.person).sort(),
      [chr, chr, "P0001"],
      JSON.stringify(r.json),
    );
    // the research's own: taken off as before
    const p2 = was("P0002");
    assert.equal(p2.events.find((e) => e.id === resi)!.note, undefined, JSON.stringify(p2.events));
    assert.deepEqual(p2.events.find((e) => e.id === resi)!.noteEdits?.map((x) => x.text), ["Bydlí u Lhotů."]);
    assert.deepEqual(p2.retractedNames?.map((n) => n.given), ["Lida"]);
    // the agent's sync undone; the person's (the Strom app's bridge): the user's taken off with their history, as before
    await w.ok(["sync", "undo", r.json.input as string], PERSON);
    assert.equal(was("P0002").events.find((e) => e.id === resi)!.note, "Bydlí u Lhotů.");
    await w.ok(["sync", file, "--apply", "--json"], FROM_APP);
    const after = was("P0001");
    const e = after.events.find((x) => x.id === chr)!;
    assert.equal(e.note, undefined);
    assert.deepEqual(e.noteEdits?.map((x) => x.text), ["Kmotr z Lhoty."]);
    assert.equal(e.participants?.find((x) => x.role === "godparent")?.note, undefined);
    assert.deepEqual(after.retractedNames?.map((n) => n.given), ["Wenzel"]);
    // nothing the history tells (an import, an older strom): the user's, never the research's
    const none: Makers = { facts: new Map(), names: new Map(), since: "2026-11-09T12:00:00.000Z" };
    assert.equal(madeByResearch(none, { fact: "E0099" }), false);
    assert.equal(madeByResearch(none, { person: "P0099", name: { given: "Jan", surname: "Lhoták" } }), false);
    // made by "user" since the origins were settled (a script, not the person): the research's, as an origin would say
    none.facts.set("E0099", { by: "user", at: "2026-11-10T08:00:00.000Z" });
    none.facts.set("E0098", { by: "user", at: "2026-09-22T13:57:37.202Z" });
    assert.equal(madeByResearch(none, { fact: "E0099" }), true);
    assert.equal(madeByResearch(none, { fact: "E0098" }), false);
  } finally {
    w.cleanup();
  }
});

/** The Strom app's own sources beside this repository (its parser and exporter), of at least this version. */
function appRepo(min: string, name = "strom-beta"): { repo: string; tsx: string; version: string } | undefined {
  let dir = path.resolve(import.meta.dirname, "..", "..");
  for (let i = 0; i < 5; i++, dir = path.dirname(dir)) {
    const repo = path.join(path.dirname(dir), name);
    const tsx = path.join(repo, "node_modules", ".bin", process.platform === "win32" ? "tsx.cmd" : "tsx");
    if (!fs.existsSync(path.join(repo, "src", "ged-parser.ts")) || !fs.existsSync(tsx)) continue;
    const version = JSON.parse(fs.readFileSync(path.join(repo, "package.json"), "utf8")).version as string;
    return compareVersions(version, min) >= 0 ? { repo, tsx, version } : undefined;
  }
  return undefined;
}

/**
 * The research's file through the app's own parser and exporter, an edit of its data between (a function's body over
 * `data`, `byRefn`): back as its GEDCOM linked to the research and as its JSON export.
 */
function throughApp(app: { repo: string; tsx: string }, w: World, given: string, edit = ""): { ged: string; json: string } {
  const script = path.join(w.dir, "app-removed.ts");
  fs.writeFileSync(
    script,
    `import fs from "node:fs";
import { parseGedcom, convertToStrom } from ${JSON.stringify(path.join(app.repo, "src", "ged-parser.ts"))};
import { exportToGedcom } from ${JSON.stringify(path.join(app.repo, "src", "ged-exporter.ts"))};
import { STROM_DATA_VERSION } from ${JSON.stringify(path.join(app.repo, "src", "types.ts"))};
const [input, ged, json, edit] = process.argv.slice(2);
const text = fs.readFileSync(input!, "utf8");
const research = { id: /^1 _STROM_TREE (.+)$/m.exec(text)![1]!, head: /^1 _STROM_HEAD (.+)$/m.exec(text)![1]! };
const data: any = convertToStrom(parseGedcom(text)).data;
const byRefn = (refn: string) => Object.values(data.persons).find((x: any) => x.refn === refn) as any;
new Function("data", "byRefn", edit!)(data, byRefn);
fs.writeFileSync(ged!, exportToGedcom(data, "Lhotákovi", { research }).content);
fs.writeFileSync(json!, JSON.stringify({ ...data, version: STROM_DATA_VERSION, research }, null, 1));
`,
  );
  const tag = Math.random().toString(36).slice(2);
  const [ged, json] = [path.join(w.dir, `back-${tag}.ged`), path.join(w.dir, `back-${tag}.json`)];
  const r = spawnSync(app.tsx, [script, given, ged, json, edit], { cwd: app.repo, encoding: "utf8" });
  assert.equal(r.status, 0, r.stderr);
  return { ged, json };
}

const APP = appRepo("3.10.0-beta.11");

test(`the Strom app ${APP?.version ?? ""} itself (its parser and exporter): research → app → research unedited is nothing, through its GEDCOM and its JSON; a note taken off there said`, { skip: !hasGit || !APP }, async () => {
  const w = await setUp();
  try {
    await w.ok(["event", "add", "P0002", "BIRT", "--date", "1874", "--place", "Lhota", "--note", "Porodní bába ze Lhoty."], PERSON);
    const given = send(w, "given.ged", appFile(w));
    const plain = throughApp(APP!, w, given);
    for (const file of [plain.ged, plain.json]) {
      const r = await w.ok(["sync", file, "--json"]);
      assert.deepEqual(r.json.changes, [], `${path.extname(file)}: ${JSON.stringify(r.json.changes)}`);
      assert.doesNotMatch(fs.readFileSync(file, "utf8"), /\uFFFD/u);
    }
    const edited = throughApp(APP!, w, given, `const p = byRefn("P0001"); p.notes = p.notes.split("\\n").filter((l) => !l.startsWith("Sedlák")).join("\\n");`);
    for (const file of [edited.ged, edited.json]) {
      const r = await w.ok(["sync", file, "--json"]);
      assert.deepEqual(gone(r.json.changes).map((c: { kind: string; noteN?: number }) => `${c.kind} ${c.noteN}`), ["note.gone 1"], `${path.extname(file)}: ${JSON.stringify(r.json.changes)}`);
      assert.equal(r.json.changes.length, 1, JSON.stringify(r.json.changes));
    }
  } finally {
    w.cleanup();
  }
});
