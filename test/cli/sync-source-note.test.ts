// strom sync: a note of a source edited in the Strom app. The app has one note per source — strom's own lines of the
// record (its book, day, language, address, evidence, translation), the research's notes and the line the app makes of
// its author — and gives it back whole. Written over or added in the app alone: taken, the text before in the history
// (sync undo); changed in the research too, or no state the file stands on: the user's to pick (sync.edits user: the
// app's); taken off as given: taken back, else only said with what to run. A line strom or the app composed is never an
// edit, in the shape of an older strom or in another language neither; a tree sent back unedited is nothing at all.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { execFileSync, spawnSync } from "node:child_process";
import { World, hasGit } from "../helpers.ts";
import { Tree } from "../../src/core/tree.ts";
import { exportGedcom } from "../../src/gedcom/export.ts";
import { noteWhole, type Source } from "../../src/core/model.ts";
import { compareVersions } from "../../src/core/update.ts";

const opts = { skip: !hasGit };
const PERSON = { tty: true };

const open = (w: World) => Tree.open(w.cwd, w.env);
const gitHead = (w: World) => execFileSync("git", ["rev-parse", "HEAD"], { cwd: w.cwd, encoding: "utf8" }).trim();
/** What the research gives the Strom app (with the state it is of), as the app sends it back. */
const appFile = (w: World) => exportGedcom(open(w), { for: "strom", head: gitHead(w) }).text.replace("1 SOUR STROM_RESEARCH", "1 SOUR STROM");
const said = (changes: any[]) => changes.map((c) => [c.kind, c.action, c.sourceId, c.noteN ?? 0, c.code ?? ""]);
const notes = (w: World, id = "S0001") => open(w).get<Source>(id)!.notes.map(noteWhole);
const noHead = (g: string) => g.replace(/^1 _STROM_HEAD .*\n/mu, "");

const FIRST = "Zápis je na okraji dopsán jinou rukou.";
const SECOND = "Kmotr je psán Lhotak, bez čárky.";
/** Long, an emoji and a letter with its mark given apart where a line of GEDCOM is cut, two other scripts. */
const LONG = `${"Farář Josef Lhoták zapsal dítě až po týdnu, ".repeat(5)}🕊 Ελλάδα — ${"ž".repeat(40)} 東京`.normalize("NFD");

/** Lhotákovi: S0001 with everything strom writes into a source's note (book, day, language, address, author) and two notes; S0002 with a long note in several parts and lines like strom's own; S0003 with none. */
async function setUp(): Promise<World> {
  const w = new World();
  await w.ready("setUp", async () => {
    await w.withTree("Lhotákovi");
    await w.ok(["lang", "cs"]);
    await w.ok(["repo", "add", "Archiv Lhota"], PERSON); // R0001
    await w.ok(["recordset", "add", "Lhota 1, narození 1850–1880", "--repo", "R0001", "--call-number", "sign. 5", "--url", "https://archiv.example/lhota-1"], PERSON); // B0001
    await w.ok(["source", "add", "Křest Václava Lhotáka 1871", "--kind", "baptism", "--recordset", "B0001", "--author", "Farní úřad Lhota", "--date", "3 MAY 1871", "--language", "čeština", "--transcript", "Václav, syn Jana Lhotáka"], PERSON); // S0001
    await w.ok(["source", "add", "Křest Ludmily Lhotákové 1874", "--kind", "baptism", "--recordset", "B0001"], PERSON); // S0002
    await w.ok(["source", "add", "Křest Josefa Lhotáka 1876", "--kind", "baptism", "--recordset", "B0001"], PERSON); // S0003
    await w.ok(["note", "add", "S0001", FIRST], PERSON);
    await w.ok(["note", "add", "S0001", SECOND], PERSON);
    await w.ok(["note", "add", "S0002", `${LONG}\n\nAutor: neznámý\nJazyk: latina`], PERSON);
    await w.ok(["person", "add", "Václav /Lhoták/", "--sex", "M"], PERSON); // P0001
    for (const [year, s] of [["1871", "S0001"], ["1874", "S0002"], ["1876", "S0003"]] as const) await w.ok(["event", "add", "P0001", s === "S0001" ? "BIRT" : "RESI", "--date", year, "--place", "Lhota", "--cite", s], PERSON);
  });
  return w;
}

function send(w: World, name: string, text: string): string {
  const file = path.join(w.dir, name);
  fs.writeFileSync(file, text);
  return file;
}

/** The file with the note of a source changed: its notes joined as the app joins them, given back as one. */
function withNote(ged: string, refn: string, edit: (note: string) => string): string {
  const recs = ged.split(/\n(?=0 )/u);
  const i = recs.findIndex((r) => r.split("\n").includes(`1 REFN ${refn}`));
  assert.ok(i >= 0, "no such source");
  const parts = recs[i]!.split(/\n(?=1 )/u);
  const was = parts.filter((p) => p.startsWith("1 NOTE ")).map((p) => p.slice(7).replace(/\n2 CONC /gu, "").replace(/\n2 CONT ?/gu, "\n"));
  const now = edit(was.join("\n\n")).trim();
  const rest = parts.filter((p) => !p.startsWith("1 NOTE "));
  recs[i] = [...rest, ...(now ? [`1 NOTE ${now.split("\n").join("\n2 CONT ")}`] : [])].join("\n");
  return recs.join("\n");
}

test("written over, added and taken off in the app alone: taken, the text before in the history; undone: as it was", opts, async () => {
  const w = await setUp();
  try {
    const given = appFile(w);
    const over = send(w, "over.ged", withNote(withNote(given, "S0001", (n) => n.replace("jinou rukou", "rukou kaplana 🕊")), "S0003", (n) => `${n}\nVlastní poznámka k zápisu.`));
    const plan = await w.ok(["sync", over, "--json"]);
    assert.deepEqual(said(plan.json.changes), [["source.note", "correct", "S0001", 1, ""], ["source.note", "add", "S0003", 0, ""]], JSON.stringify(plan.json.changes));
    const text = (await w.ok(["sync", over])).out;
    assert.match(text, /pramen „Křest Václava Lhotáka 1871“: poznámka — „Zápis je na okraji dopsán jinou rukou\.“ → „Zápis je na okraji dopsán rukou kaplana 🕊\.“ → zapíše se/u, text);
    assert.match(text, /pramen „Křest Josefa Lhotáka 1876“: nová poznámka — „Vlastní poznámka k zápisu\.“ → uloží se k prameni jako poznámka uživatele/u, text);
    const done = await w.ok(["sync", over, "--apply", "--json"], PERSON);
    assert.deepEqual(notes(w), ["Zápis je na okraji dopsán rukou kaplana 🕊.", SECOND]);
    assert.deepEqual(notes(w, "S0003"), ["Vlastní poznámka k zápisu."]);
    assert.equal(open(w).get<Source>("S0001")!.notes[0]!.edits?.at(-1)?.text, FIRST);
    // the same file again, and what the research gives now: nothing
    for (const f of [over, send(w, "again.ged", appFile(w))]) assert.deepEqual((await w.ok(["sync", f, "--json"])).json.changes, [], f);
    assert.equal((await w.ok(["check"])).code, 0);
    await w.ok(["sync", "undo", done.json.input], PERSON);
    assert.deepEqual([notes(w), notes(w, "S0003")], [[FIRST, SECOND], []]);
    assert.equal(open(w).get<Source>("S0001")!.notes[0]!.edits, undefined);

    const off = send(w, "off.ged", withNote(given, "S0001", (n) => n.replace(`${FIRST}\n`, "")));
    const p2 = await w.ok(["sync", off, "--json"]);
    assert.deepEqual(said(p2.json.changes), [["source.note", "remove", "S0001", 1, ""]], JSON.stringify(p2.json.changes));
    const t2 = (await w.ok(["sync", off])).out;
    assert.match(t2, /poznámka už v souboru není — „Zápis je na okraji dopsán jinou rukou\.“ → stáhne se s důvodem/u, t2);
    const d2 = await w.ok(["sync", off, "--apply", "--json"], PERSON);
    assert.deepEqual(notes(w), [SECOND]);
    assert.equal(open(w).get<Source>("S0001")!.retractedNotes?.length, 1);
    assert.deepEqual((await w.ok(["sync", send(w, "after.ged", appFile(w)), "--json"])).json.changes, []);
    await w.ok(["sync", "undo", d2.json.input], PERSON);
    assert.deepEqual(notes(w), [FIRST, SECOND]);
    assert.equal((await w.ok(["check"])).code, 0);
  } finally {
    w.cleanup();
  }
});

test("changed in the research too: the user's to pick, or the app's where its edits win; no state the file stands on: to pick; taken off there and changed here: only said", opts, async () => {
  const w = await setUp();
  try {
    const given = appFile(w);
    await w.ok(["note", "edit", "S0001", "1", "Zápis je na okraji dopsán později.", "--reason", "čteno znovu"], PERSON);
    // left alone in the app: the research's own correction is no edit of the user's
    assert.deepEqual((await w.ok(["sync", send(w, "same.ged", given), "--json"])).json.changes, []);
    const both = send(w, "both.ged", withNote(given, "S0001", (n) => n.replace("jinou rukou", "rukou kaplana")));
    const plan = await w.ok(["sync", both, "--json"]);
    assert.deepEqual(said(plan.json.changes), [["source.note", "pick", "S0001", 1, ""]], JSON.stringify(plan.json.changes));
    await w.ok(["sync", both, "--apply"], PERSON);
    assert.deepEqual(notes(w)[0], "Zápis je na okraji dopsán později.");
    // taken off in the app: said, with the command
    const off = send(w, "off.ged", withNote(given, "S0001", (n) => n.replace(`${FIRST}\n`, "")));
    const p2 = await w.ok(["sync", off, "--json"]);
    assert.deepEqual(said(p2.json.changes), [["source.note", "report", "S0001", 1, "gone"]], JSON.stringify(p2.json.changes));
    assert.match((await w.ok(["sync", off])).out, /^ {2}strom note retract S0001 1 --reason /mu);
    await w.ok(["sync", off, "--apply"], PERSON);
    assert.equal(notes(w).length, 2);
    // no state the file stands on
    const loose = send(w, "loose.ged", noHead(withNote(withNote(appFile(w), "S0001", (n) => n.replace("bez čárky", "s čárkou")), "S0002", (n) => n.split("\n").slice(0, 2).join("\n"))));
    const p3 = await w.ok(["sync", loose, "--json"]);
    assert.deepEqual(said(p3.json.changes), [["source.note", "pick", "S0001", 2, ""], ["source.note", "report", "S0002", 1, "gone"]], JSON.stringify(p3.json.changes));
    // the user's word wins where it is set so
    await w.ok(["config", "set", "sync.edits", "user", "--for-tree"], PERSON);
    const p4 = await w.ok(["sync", both, "--json"]);
    assert.deepEqual(said(p4.json.changes), [["source.note", "user", "S0001", 1, ""]], JSON.stringify(p4.json.changes));
  } finally {
    w.cleanup();
  }
});

test("lines strom or the app composes are no edit: the author's line, an older strom's shapes, another language, a cut, a file without notes", opts, async () => {
  const w = await setUp();
  try {
    const given = appFile(w);
    const none = async (name: string, ged: string) => assert.deepEqual((await w.ok(["sync", send(w, `${name}.ged`, ged), "--json"])).json.changes, [], name);
    await none("same", given);
    assert.match(given, /^1 NOTE Fond \/ svazek: Lhota 1/mu);
    await none("one note", withNote(given, "S0001", (n) => n));
    await none("the author's line", withNote(given.replace(/^1 AUTH .*\n/mu, ""), "S0001", (n) => `${n}\nAutor: Farní úřad Lhota`));
    await none("an older strom's", withNote(given, "S0001", (n) => `${n.replace("svazek: Lhota 1, narození 1850–1880", "svazek: Lhota 1, narození 1850–1880 (sign. 5)")}\n\nPřepis:\nVáclav, syn Jana Lhotáka`));
    await none("another language", withNote(given, "S0001", (n) => n.replace("Fond / svazek:", "Record set:").replace("Jazyk:", "Language:").replace(/^Doklad:.*$/mu, "Evidence: original record, primary information")));
    await none("an app's call number", withNote(given, "S0001", (n) => `${n}\nSignatura: sign. 5`));
    await none("no notes", ["S0001", "S0002", "S0003"].reduce((g, s) => withNote(g, s, () => ""), given));
    // written behind strom's last line, no line of its own: what was written alone
    const behind = await w.ok(["sync", send(w, "behind.ged", withNote(given, "S0003", (n) => `${n}. Ověřit matku.`)), "--json"]);
    assert.deepEqual(behind.json.changes.map((c: any) => [c.kind, c.text]), [["source.note", "Ověřit matku."]], JSON.stringify(behind.json.changes));
    // a line of the research's own note that reads as an author's: the note's, no author of the source
    const own = await w.ok(["sync", send(w, "own.ged", withNote(given, "S0002", (n) => n.replace("Autor: neznámý", "Autor: kaplan"))), "--json"]);
    assert.deepEqual(said(own.json.changes), [["source.note", "correct", "S0002", 1, ""]], JSON.stringify(own.json.changes));
    assert.match(own.json.changes[0].text, /\n\nAutor: kaplan\nJazyk: latina$/u);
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

/** The research's file through the app's own parser and exporter, an edit of its data between: its GEDCOM and its JSON. */
function throughApp(app: { repo: string; tsx: string }, w: World, given: string, edit = ""): { ged: string; json: string } {
  const script = path.join(w.dir, "app-source-note.ts");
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
const byRefn = (refn: string) => Object.values(data.sources).find((x: any) => x.refn === refn) as any;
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

test(`the Strom app ${APP?.version ?? ""} itself: unedited nothing; a note written over, added, taken off — through its GEDCOM and its JSON`, { skip: !hasGit || !APP, timeout: 240_000 }, async () => {
  const w = await setUp();
  try {
    const given = send(w, "given.ged", appFile(w));
    const files = (edit = "") => Object.values(throughApp(APP!, w, given, edit));
    const plan = async (file: string) => (await w.ok(["sync", file, "--json"])).json.changes as any[];
    for (const f of files()) assert.deepEqual(await plan(f), [], path.extname(f));
    for (const f of files(`const s = byRefn("S0001"); s.note = s.note.replace("jinou rukou", "rukou kaplana 🕊");`)) {
      const c = await plan(f);
      assert.deepEqual(said(c), [["source.note", "correct", "S0001", 1, ""]], `${path.extname(f)}: ${JSON.stringify(c)}`);
      assert.equal(c[0].text, "Zápis je na okraji dopsán rukou kaplana 🕊.");
    }
    for (const f of files(`const s = byRefn("S0003"); s.note = (s.note + "\\n\\nVlastní poznámka.\\nJejí druhý řádek.");`)) {
      const c = await plan(f);
      assert.deepEqual(c.map((x) => [x.kind, x.action, x.sourceId, x.text]), [["source.note", "add", "S0003", "Vlastní poznámka.\nJejí druhý řádek."]], `${path.extname(f)}: ${JSON.stringify(c)}`);
    }
    for (const f of files(`const s = byRefn("S0001"); s.note = s.note.split("\\n").filter((l) => !l.startsWith("Kmotr je")).join("\\n");`)) assert.deepEqual(said(await plan(f)), [["source.note", "remove", "S0001", 2, ""]], path.extname(f));
    // the whole of one note in several, its author's line edited with it: each its own change
    for (const f of files(`const s = byRefn("S0001"); s.note = s.note.replace(/^(\\S+): Farní úřad Lhota$/mu, "$1: Děkanský úřad Lhota").replace("bez čárky", "s čárkou");`)) assert.deepEqual(said(await plan(f)).map((x) => x.slice(0, 3)).sort(), [["source.author", "correct", "S0001"], ["source.note", "correct", "S0001"]], path.extname(f));
  } finally {
    w.cleanup();
  }
});
