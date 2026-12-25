// strom sync (spec 195 K5.2): the author and the archive of a source edited in the Strom app. The research gives the
// author as AUTH (the app keeps it as a line of the source's note, "Autor: …", and gives AUTH back while that line
// stands: an edited line is the user's author); the archive as its REPO. Edited where the research has not changed it
// since: written, the value before in the history (sync undo); changed on both sides, or no state the file stands on:
// the user's to pick; taken off as given: taken off the research, else (changed since, the book's archive, no state)
// only said with what to run. A tree sent back unedited is nothing at all (a long author, an emoji at the cut,
// decomposed letters, another script).

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { execFileSync, spawnSync } from "node:child_process";
import { World, hasGit } from "../helpers.ts";
import { Tree } from "../../src/core/tree.ts";
import { exportGedcom } from "../../src/gedcom/export.ts";
import type { Repository, Source } from "../../src/core/model.ts";
import { compareVersions } from "../../src/core/update.ts";

const opts = { skip: !hasGit };
const PERSON = { tty: true };

const open = (w: World) => Tree.open(w.cwd, w.env);
const gitHead = (w: World) => execFileSync("git", ["rev-parse", "HEAD"], { cwd: w.cwd, encoding: "utf8" }).trim();
/** What the research gives the Strom app (with the state it is of), as the app sends it back. */
const appFile = (w: World) => exportGedcom(open(w), { for: "strom", head: gitHead(w) }).text.replace("1 SOUR STROM_RESEARCH", "1 SOUR STROM");
const fields = (changes: any[]): any[] => changes.filter((c) => c.kind === "source.author" || c.kind === "source.archive");
const said = (changes: any[]) => fields(changes).map((c) => [c.kind, c.action, c.sourceId, c.code ?? ""]);

/** An author past the GEDCOM's line (cut at 248 bytes), an emoji at the cut, a Greek word, given in decomposed letters. */
const LONG = `Římskokatolický farní úřad ve Lhotě, ${"farář Josef Lhoták a jeho kaplan, ".repeat(6)}🕊 Ελλάδα — ${"ž".repeat(3)}`.normalize("NFD");

/** Lhotákovi: S0001 by the parish office of Lhota, in archive R0001; S0002 in book B0001 of archive R0002, no author; a birth cites each. */
async function setUp(): Promise<World> {
  const w = new World();
  await w.ready("setUp", async () => {
    await w.withTree("Lhotákovi");
    await w.ok(["lang", "cs"]);
    await w.ok(["repo", "add", "Archiv Lhota"], PERSON); // R0001
    await w.ok(["repo", "add", "Archiv Lhotka"], PERSON); // R0002
    await w.ok(["recordset", "add", "Lhota 1, narození 1850–1880", "--repo", "R0002"], PERSON); // B0001
    await w.ok(["source", "add", "Křest Václava Lhotáka 1871", "--kind", "baptism", "--repo", "R0001", "--author", "Farní úřad Lhota"], PERSON); // S0001
    await w.ok(["source", "add", "Křest Ludmily Lhotákové 1874", "--kind", "baptism", "--recordset", "B0001"], PERSON); // S0002
    await w.ok(["person", "add", "Václav /Lhoták/", "--sex", "M"], PERSON); // P0001
    await w.ok(["event", "add", "P0001", "BIRT", "--date", "1871", "--place", "Lhota", "--cite", "S0001"], PERSON);
    await w.ok(["person", "add", "Ludmila /Lhotáková/", "--sex", "F"], PERSON); // P0002
    await w.ok(["event", "add", "P0002", "BIRT", "--date", "1874", "--place", "Lhota", "--cite", "S0002"], PERSON);
  });
  return w;
}

function send(w: World, name: string, text: string): string {
  const file = path.join(w.dir, name);
  fs.writeFileSync(file, text);
  return file;
}

/** The file with the record of this REFN (a source) or this xref's REPO changed by `edit` (its lines). */
function withRecord(ged: string, which: (head: string, lines: string[]) => boolean, edit: (lines: string[]) => string[]): string {
  const recs = ged.split(/\n(?=0 )/u);
  const i = recs.findIndex((r) => which(r.split("\n")[0]!, r.split("\n")));
  assert.ok(i >= 0, "no such record");
  recs[i] = edit(recs[i]!.split("\n")).join("\n");
  return recs.join("\n");
}
const source = (refn: string) => (_: string, lines: string[]) => lines.includes(`1 REFN ${refn}`);
/** As the app sends a source whose author line the user wrote over: no AUTH, the line in its note. */
const authorLine = (refn: string, line: string | null) => (ged: string) =>
  withRecord(ged, source(refn), (lines) => {
    const at = lines.findIndex((l) => l.startsWith("1 AUTH"));
    let end = at + 1;
    while (end < lines.length && /^2 CON[CT]/u.test(lines[end]!)) end++;
    const out = [...lines];
    out.splice(at, end - at);
    return line === null ? out : [...out, `1 NOTE ${line}`];
  });
/** As the app sends a source in another archive (its own REPO record of that name), or in none. */
const archive = (refn: string, name: string | null) => (ged: string) => {
  const edited = withRecord(ged, source(refn), (lines) => {
    const at = lines.findIndex((l) => l.startsWith("1 REPO"));
    let end = at + 1;
    while (end < lines.length && /^2 /u.test(lines[end]!)) end++;
    const out = [...lines];
    out.splice(at, end - at, ...(name === null ? [] : [`1 REPO @RX${refn}@`]));
    return out;
  });
  return name === null ? edited : edited.replace(/\n0 TRLR/u, `\n0 @RX${refn}@ REPO\n1 NAME ${name}\n0 TRLR`);
};

test("a tree sent back unedited is nothing at all: AUTH given, a long author with an emoji at the cut, decomposed letters, another script", opts, async () => {
  const w = await setUp();
  try {
    await w.ok(["source", "edit", "S0002", "--author", LONG], PERSON);
    const ged = appFile(w);
    assert.match(ged, /^1 AUTH Farní úřad Lhota$/mu);
    assert.ok(/^2 CONC /mu.test(ged.split(/\n(?=0 )/u).find((r) => r.includes("1 REFN S0002"))!), "the long author is cut into CONC lines");
    assert.doesNotMatch(ged, /\uFFFD/u);
    const r = await w.ok(["sync", send(w, "same.ged", ged), "--json"]);
    assert.deepEqual(r.json.changes, [], JSON.stringify(r.json.changes));
    assert.equal(open(w).get<Source>("S0002")!.author, LONG.normalize("NFC"));
    // an app that gives no AUTH back, its line of the note standing: nothing either
    const kept = send(w, "kept.ged", authorLine("S0001", "Autor: Farní úřad Lhota")(ged));
    assert.deepEqual((await w.ok(["sync", kept, "--json"])).json.changes, []);
    // shown and taken off by hand ("" empties it)
    assert.match((await w.ok(["source", "show", "S0001"])).out, /^author Farní úřad Lhota$/mu);
    await w.ok(["source", "edit", "S0002", "--author", ""], PERSON);
    assert.equal(open(w).get<Source>("S0002")!.author, undefined);
  } finally {
    w.cleanup();
  }
});

test("the author and the archive written over in the app: written, the values before in the history; undone: as they were", opts, async () => {
  const w = await setUp();
  try {
    const ged = archive("S0002", "Státní archiv Lhota")(archive("S0001", "Oblastní archiv Lhota 🏛")(authorLine("S0001", "Autor: Farní úřad Lhotka")(appFile(w))));
    const file = send(w, "over.ged", ged);
    const plan = await w.ok(["sync", file, "--json"]);
    assert.deepEqual(said(plan.json.changes), [["source.author", "correct", "S0001", ""], ["source.archive", "correct", "S0001", ""], ["source.archive", "correct", "S0002", ""]], JSON.stringify(plan.json.changes));
    const text = (await w.ok(["sync", file])).out;
    assert.match(text, /pramen „Křest Václava Lhotáka 1871“: autor „Farní úřad Lhota“ → „Farní úřad Lhotka“ → zapíše se \(údaj výzkumu zůstane v historii\)/u, text);
    assert.match(text, /pramen „Křest Ludmily Lhotákové 1874“: archiv „Archiv Lhotka“ → „Státní archiv Lhota“/u, text);
    const done = await w.ok(["sync", file, "--apply", "--json"], PERSON);
    const t = open(w);
    const s1 = t.get<Source>("S0001")!;
    const s2 = t.get<Source>("S0002")!;
    assert.equal(s1.author, "Farní úřad Lhotka");
    assert.equal(t.get<Repository>(s1.repository!)!.name, "Oblastní archiv Lhota 🏛");
    assert.equal(t.get<Repository>(s2.repository!)!.name, "Státní archiv Lhota");
    assert.equal(s2.recordset, "B0001");
    // given back as written: the same file again is nothing
    const again = await w.ok(["sync", send(w, "again.ged", appFile(w)), "--json"]);
    assert.deepEqual(again.json.changes, [], JSON.stringify(again.json.changes));
    assert.match(appFile(w), /^1 AUTH Farní úřad Lhotka$/mu);
    assert.equal((await w.ok(["check"])).code, 0);
    await w.ok(["sync", "undo", done.json.input], PERSON);
    const back = open(w);
    assert.equal(back.get<Source>("S0001")!.author, "Farní úřad Lhota");
    assert.equal(back.get<Source>("S0001")!.repository, "R0001");
    assert.equal(back.get<Source>("S0002")!.repository, undefined);
  } finally {
    w.cleanup();
  }
});

test("changed on both sides, or no state the file stands on: the user's to pick, nothing written unpicked; picked: written", opts, async () => {
  const w = await setUp();
  try {
    const sent = authorLine("S0001", "Autor: Farní úřad Lhotka")(appFile(w));
    await w.ok(["source", "edit", "S0001", "--author", "Děkanský úřad Lhota"], PERSON);
    const file = send(w, "both.ged", sent);
    const plan = await w.ok(["sync", file, "--json"]);
    assert.deepEqual(said(plan.json.changes), [["source.author", "pick", "S0001", ""]], JSON.stringify(plan.json.changes));
    assert.ok(plan.json.notWritten === undefined || Array.isArray(plan.json.notWritten));
    await w.ok(["sync", file, "--apply"], PERSON);
    assert.equal(open(w).get<Source>("S0001")!.author, "Děkanský úřad Lhota");
    // no state the file stands on (_STROM_HEAD gone): differing is the user's to pick, nothing taken off
    const noHead = (g: string) => g.replace(/^1 _STROM_HEAD .*\n/mu, "");
    const loose = send(w, "loose.ged", noHead(archive("S0001", "Jiný archiv")(appFile(w))));
    const lp = await w.ok(["sync", loose, "--json"]);
    assert.deepEqual(said(lp.json.changes), [["source.archive", "pick", "S0001", ""]], JSON.stringify(lp.json.changes));
    const off = send(w, "loose-off.ged", noHead(archive("S0001", null)(authorLine("S0001", null)(appFile(w)))));
    const lo = await w.ok(["sync", off, "--json"]);
    assert.deepEqual(said(lo.json.changes), [["source.author", "report", "S0001", "gone"], ["source.archive", "report", "S0001", "gone"]], JSON.stringify(lo.json.changes));
    await w.ok(["sync", off, "--apply"], PERSON);
    assert.equal(open(w).get<Source>("S0001")!.author, "Děkanský úřad Lhota");
    assert.equal(open(w).get<Source>("S0001")!.repository, "R0001");
    // picked: written
    const [c] = fields(plan.json.changes);
    await w.ok(["sync", file, "--apply", "--only", String(c.n)], PERSON);
    assert.equal(open(w).get<Source>("S0001")!.author, "Farní úřad Lhotka");
  } finally {
    w.cleanup();
  }
});

test("taken off in the app: the author and the source's own archive as given taken off; its book's archive, or changed since: only said with what to run", opts, async () => {
  const w = await setUp();
  try {
    const given = appFile(w);
    const file = send(w, "off.ged", archive("S0002", null)(archive("S0001", null)(authorLine("S0001", null)(given))));
    const plan = await w.ok(["sync", file, "--json"]);
    assert.deepEqual(said(plan.json.changes), [["source.author", "remove", "S0001", ""], ["source.archive", "remove", "S0001", ""], ["source.archive", "report", "S0002", "gone"]], JSON.stringify(plan.json.changes));
    const text = (await w.ok(["sync", file])).out;
    assert.match(text, /autor „Farní úřad Lhota“ už v souboru není → stáhne se s důvodem/u, text);
    assert.match(text, /^ {2}strom source show S0002$/mu, text);
    const done = await w.ok(["sync", file, "--apply", "--json"], PERSON);
    const s1 = open(w).get<Source>("S0001")!;
    assert.deepEqual([s1.author, s1.repository], [undefined, undefined]);
    assert.equal(open(w).get<Source>("S0002")!.recordset, "B0001");
    assert.doesNotMatch(appFile(w).split(/\n(?=0 )/u).find((r) => r.includes("1 REFN S0001"))!, /^1 (AUTH|REPO)/mu, "not exported again");
    await w.ok(["sync", "undo", done.json.input], PERSON);
    assert.deepEqual([open(w).get<Source>("S0001")!.author, open(w).get<Source>("S0001")!.repository], ["Farní úřad Lhota", "R0001"]);
    // changed by the research since the app was given it, taken off there: said, kept
    await w.ok(["source", "edit", "S0001", "--author", "Děkanský úřad Lhota"], PERSON);
    const off2 = send(w, "off2.ged", authorLine("S0001", null)(given));
    const plan2 = await w.ok(["sync", off2, "--json"]);
    assert.deepEqual(said(plan2.json.changes), [["source.author", "report", "S0001", "gone"]], JSON.stringify(plan2.json.changes));
    const text2 = (await w.ok(["sync", off2])).out;
    assert.match(text2, /^ {2}strom source edit S0001 --author ""$/mu, text2);
    await w.ok(["sync", off2, "--apply"], PERSON);
    assert.equal(open(w).get<Source>("S0001")!.author, "Děkanský úřad Lhota");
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
  const script = path.join(w.dir, "app-source.ts");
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

test(`the Strom app ${APP?.version ?? ""} itself (its parser and exporter): unedited nothing; the author's line and the archive written over, taken off — through its GEDCOM and its JSON`, { skip: !hasGit || !APP, timeout: 240_000 }, async () => {
  const w = await setUp();
  try {
    await w.ok(["source", "edit", "S0002", "--author", LONG], PERSON);
    const given = send(w, "given.ged", appFile(w));
    const plain = throughApp(APP!, w, given);
    for (const file of [plain.ged, plain.json]) {
      const r = await w.ok(["sync", file, "--json"]);
      assert.deepEqual(r.json.changes, [], `${path.extname(file)}: ${JSON.stringify(r.json.changes)}`);
      assert.doesNotMatch(fs.readFileSync(file, "utf8"), /\uFFFD/u);
    }
    const edited = throughApp(
      APP!,
      w,
      given,
      `const s = byRefn("S0001");
       s.note = s.note.replace(/^(\\S+): Farní úřad Lhota$/mu, "$1: Farní úřad Lhotka 🕊");
       s.repository = "Oblastní archiv Lhota";`,
    );
    for (const file of [edited.ged, edited.json]) {
      const r = await w.ok(["sync", file, "--json"]);
      assert.deepEqual(said(r.json.changes).map((x) => x.slice(0, 3)), [["source.author", "correct", "S0001"], ["source.archive", "correct", "S0001"]], `${path.extname(file)}: ${JSON.stringify(r.json.changes)}`);
      assert.equal(fields(r.json.changes)[0].text, "Farní úřad Lhotka 🕊");
      assert.equal(r.json.changes.length, 2, JSON.stringify(r.json.changes));
    }
    const off = throughApp(APP!, w, given, `const s = byRefn("S0001"); s.note = s.note.split("\\n").filter((l) => !/^\\S+: Farní úřad Lhota$/u.test(l)).join("\\n") || undefined;`);
    for (const file of [off.ged, off.json]) {
      const r = await w.ok(["sync", file, "--json"]);
      assert.deepEqual(said(r.json.changes).map((x) => x.slice(0, 3)), [["source.author", "remove", "S0001"]], `${path.extname(file)}: ${JSON.stringify(r.json.changes)}`);
    }
  } finally {
    w.cleanup();
  }
});
