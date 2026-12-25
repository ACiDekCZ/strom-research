// K1215: the case alone of a fact's place or value changed in the Strom app ("lhota" → "Lhota") is an edit. Facts pair
// regardless of case (factKey), so the edit was lost (changes 0, the app's next load gave the old text back). Now,
// against what the app was given (_STROM_HEAD), it is written as another edit of the app's: a lead corrected — only its
// text, its ID, citations, status and origin kept; a record's fact a conflict of the user's edit. An unedited tree, a
// research whose own case changed since, a file of no base (another program's) and a copy of the same text in another
// case change nothing — and never make a second fact.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { World, hasGit } from "../helpers.ts";
import type { Conflict } from "../../src/core/model.ts";

const opts = { skip: !hasGit };

type Ev = { id: string; kind: string; date?: string; place?: string; value?: string; status: string; retracted?: unknown; citations: { source: string; locator?: string }[]; origin?: unknown };
type Ch = { kind: string; action: string; person?: string; family?: string; cased?: string[]; fact?: { place?: string; value?: string } };

/**
 * Václav (P1): his birth in "horní lhota" a lead citing S1, his occupation "tkadlec" a lead, his death in "Lhota" a
 * lead (another case of the same place: unedited, it stays), a residence "лгота" (a non-Latin script) a lead. Ludmila
 * (P2). Their marriage (F1) in "dolní lhota", a lead; their christening of P3 in "lhotka" proven by S2. The Strom file
 * as the app was given it.
 */
async function world(): Promise<{ w: World; given: string }> {
  const w = new World();
  const { given } = await w.ready("world", async () => {
    await w.withTree("Lhotákovi");
    await w.ok(["lang", "cs"]);
    await w.ok(["source", "add", "Rodokmen Lhotáků", "--kind", "other"]); // S1
    await w.ok(["source", "add", "Křest Ondřeje Lhotáka 1900", "--kind", "baptism", "--transcript", "Ondřej, syn Václava Lhotáka."]); // S2
    await w.ok(["person", "add", "Václav /Lhoták/", "--sex", "M"]); // P1
    await w.ok(["event", "add", "P1", "BIRT", "--date", "1871", "--place", "horní lhota", "--cite", "S1", "--status", "lead"]); // E1
    await w.ok(["event", "add", "P1", "OCCU", "--value", "tkadlec", "--date", "1900", "--status", "lead"]); // E2
    await w.ok(["event", "add", "P1", "DEAT", "--date", "1930", "--place", "Lhota", "--status", "lead"]); // E3
    await w.ok(["event", "add", "P1", "RESI", "--date", "1910", "--place", "лгота", "--status", "lead"]); // E4
    await w.ok(["person", "add", "Ludmila /Lhotáková/", "--sex", "F"]); // P2
    await w.ok(["person", "add", "Ondřej /Lhoták/", "--sex", "M"]); // P3
    await w.ok(["event", "add", "P3", "BAPM", "--date", "3 MAR 1900", "--place", "lhotka", "--cite", "S2"]); // E5
    await w.ok(["family", "add", "--partner", "P1", "--partner", "P2"]); // F1
    await w.ok(["event", "add", "F1", "MARR", "--date", "1898", "--place", "dolní lhota", "--status", "lead"]); // E6
    const given = path.join(w.dir, "given.ged");
    await w.ok(["export", "gedcom", "--living", "full", "--for", "strom", "--images-for", "none", "--out", given]);
    return { given };
  });
  return { w, given };
}

/** The file edited as the app would (`nfd`: written decomposed, as a file may come). */
function send(w: World, given: string, edit: (t: string) => string, o: { nfd?: boolean; name?: string } = {}): string {
  const t = fs.readFileSync(given, "utf8");
  const out = edit(t);
  assert.notEqual(out, t, "the edit changed the file");
  const file = path.join(w.dir, o.name ?? "app.ged");
  fs.writeFileSync(file, o.nfd ? out.normalize("NFD") : out);
  return file;
}

const show = async (w: World, id: string): Promise<Ev[]> => (await w.ok([id.startsWith("F") ? "family" : "person", "show", id, "--json"])).json[id.startsWith("F") ? "family" : "person"].events as Ev[];
const ev = async (w: World, owner: string, kind: string) => (await show(w, owner)).filter((e) => e.kind === kind);
const open = async (w: World): Promise<Conflict[]> => ((await w.ok(["conflict", "list", "--json"])).json.conflicts as Conflict[]).filter((c) => c.state === "open");
const changesOf = async (w: World, file: string): Promise<Ch[]> => (await w.ok(["sync", file, "--json"])).json.changes as Ch[];

test("K1215: a lead's place in the app only capitalised — one change; written: the same fact, its citations, status and origin, the text the user's", opts, async () => {
  const { w, given } = await world();
  const before = (await ev(w, "P1", "BIRT"))[0]!;
  const file = send(w, given, (t) => t.replace("2 PLAC horní lhota", "2 PLAC Horní Lhota"));
  const ch = await changesOf(w, file);
  assert.deepEqual(ch.map((c) => [c.kind, c.action, c.person, c.cased, c.fact?.place]), [["fact.changed", "correct", "P0001", ["place"], "Horní Lhota"]], JSON.stringify(ch));
  await w.ok(["sync", file, "--apply"]);
  const births = await ev(w, "P1", "BIRT");
  assert.equal(births.length, 1, "never a second fact");
  const after = births[0]!;
  assert.equal(after.place, "Horní Lhota");
  assert.deepEqual([after.id, after.date, after.status, after.citations, after.origin], [before.id, before.date, before.status, before.citations, before.origin]);
  // the app's next load gives the user's text, and the same file again changes nothing
  const back = path.join(w.dir, "back.ged");
  await w.ok(["export", "gedcom", "--living", "full", "--for", "strom", "--images-for", "none", "--out", back]);
  assert.match(fs.readFileSync(back, "utf8"), /\n2 PLAC Horní Lhota\n/);
  assert.deepEqual(await changesOf(w, file), []);
  assert.match((await w.ok(["check"])).out, /^ok/);
  // an undo puts the text back
  const input = ((await w.ok(["input", "list", "--json"])).json.inputs as { id: string }[]).at(-1)!.id;
  await w.ok(["sync", "undo", input]);
  assert.equal((await ev(w, "P1", "BIRT"))[0]!.place, "horní lhota");
  w.cleanup();
});

test("K1215: an occupation's value, a couple's marriage place and a place in another script (decomposed file) — each written, only its text", opts, async () => {
  const { w, given } = await world();
  const occu = (await ev(w, "P1", "OCCU"))[0]!;
  const marr = (await ev(w, "F1", "MARR"))[0]!;
  const file = send(w, given, (t) => t.replace("1 OCCU tkadlec", "1 OCCU Tkadlec").replace("2 PLAC dolní lhota", "2 PLAC Dolní Lhota").replace("2 PLAC лгота", "2 PLAC Лгота"), { nfd: true });
  const ch = await changesOf(w, file);
  assert.deepEqual(
    ch.map((c) => [c.kind, c.action, c.person ?? c.family, c.cased]).sort(),
    [["fact.changed", "correct", "P0001", ["place"]], ["fact.changed", "correct", "P0001", ["value"]], ["fact.changed", "correct", "F0001", ["place"]]].sort(),
    JSON.stringify(ch),
  );
  await w.ok(["sync", file, "--apply"]);
  const o = await ev(w, "P1", "OCCU");
  assert.deepEqual(o.map((e) => [e.id, e.value, e.status, e.citations]), [[occu.id, "Tkadlec", occu.status, occu.citations]]);
  const m = await ev(w, "F1", "MARR");
  assert.deepEqual(m.map((e) => [e.id, e.place, e.status, e.citations]), [[marr.id, "Dolní Lhota", marr.status, marr.citations]]);
  const r = await ev(w, "P1", "RESI");
  assert.deepEqual(r.map((e) => e.place), ["Лгота"]);
  assert.equal(r[0]!.place, "Лгота".normalize("NFC"), "stored in NFC");
  w.cleanup();
});

test("K1215: an unedited tree changes nothing — the research's places in different cases (Lhota, horní lhota), the file decomposed too", opts, async () => {
  const { w, given } = await world();
  assert.deepEqual(await changesOf(w, given), []);
  const nfd = path.join(w.dir, "nfd.ged");
  fs.writeFileSync(nfd, fs.readFileSync(given, "utf8").normalize("NFD"));
  assert.deepEqual(await changesOf(w, nfd), []);
  // another fact's case the user changed: that one alone
  const file = send(w, given, (t) => t.replace("2 PLAC Lhota", "2 PLAC LHOTA"));
  assert.deepEqual((await changesOf(w, file)).map((c) => [c.kind, c.cased, c.fact?.place]), [["fact.changed", ["place"], "LHOTA"]]);
  w.cleanup();
});

test("K1215: a file of no base (another program's GEDCOM, the same fact in another case) — no change, no second fact", opts, async () => {
  const { w, given } = await world();
  const file = send(w, given, (t) => t.replace(/\n1 _STROM_HEAD [^\n]*/, "").replace("2 PLAC horní lhota", "2 PLAC Horní Lhota").replace("1 OCCU tkadlec", "1 OCCU TKADLEC"));
  assert.doesNotMatch(fs.readFileSync(file, "utf8"), /_STROM_HEAD/);
  assert.deepEqual(await changesOf(w, file), []);
  await w.ok(["sync", file, "--apply"]);
  assert.deepEqual((await ev(w, "P1", "BIRT")).map((e) => e.place), ["horní lhota"]);
  assert.deepEqual((await ev(w, "P1", "OCCU")).map((e) => e.value), ["tkadlec"]);
  w.cleanup();
});

test("K1215: the research changed the case since the app was given it — the app's copy changes nothing (the research's kept)", opts, async () => {
  const { w, given } = await world();
  await w.ok(["event", "edit", "E1", "--place", "HORNÍ LHOTA", "--reason", "jak píše matrika"]);
  // an older copy of the app, unedited: nothing set back
  assert.deepEqual(await changesOf(w, given), []);
  // edited in the app to a third case: the research's own change kept
  const file = send(w, given, (t) => t.replace("2 PLAC horní lhota", "2 PLAC Horní Lhota"));
  assert.deepEqual((await changesOf(w, file)).filter((c) => c.kind === "fact.changed"), []);
  w.cleanup();
});

test("K1215: a record's fact only capitalised in the app — a conflict of the user's edit, never written over; take user writes the text", opts, async () => {
  const { w, given } = await world();
  const file = send(w, given, (t) => t.replace("2 PLAC lhotka", "2 PLAC Lhotka"));
  const ch = await changesOf(w, file);
  assert.deepEqual(ch.map((c) => [c.kind, c.action, c.cased]), [["fact.changed", "conflict", ["place"]]], JSON.stringify(ch));
  await w.ok(["sync", file, "--apply"]);
  assert.deepEqual((await ev(w, "P3", "BAPM")).map((e) => e.place), ["lhotka"], "the record's as it is until the user decides");
  assert.equal((await open(w)).length, 1);
  await w.run(["sync", file, "--apply", "--again", "--json"]);
  assert.equal((await open(w)).length, 1, "asked once");
  await w.ok(["conflict", "resolve", "X1", "--take", "user", "--reasoning", "název obce velkým"]);
  assert.deepEqual((await ev(w, "P3", "BAPM")).filter((e) => !e.retracted).map((e) => e.place), ["Lhotka"]);
  assert.match((await w.ok(["check"])).out, /^ok/);
  w.cleanup();
});

const IMPORTED = ["0 HEAD", "1 SOUR MyHeritage", "2 VERS 8.0", "1 CHAR UTF-8", "0 @I1@ INDI", "1 NAME Jan /Lhoták/", "1 SEX M", "1 BIRT", "2 DATE 12 MAR 1841", "2 PLAC lhota", "0 TRLR", ""].join("\n");

/** Jan's birth of an imported family tree (a lead, the import's value), and the file the Strom app was given. */
async function imported(): Promise<{ w: World; given: string; fact: Ev }> {
  const w = new World();
  const { given } = await w.ready("imported", async () => {
    await w.withTree("Lhotákovi");
    const file = path.join(w.dir, "lhotakovi.ged");
    fs.writeFileSync(file, IMPORTED);
    await w.ok(["intake", file], { env: { CLAUDECODE: "1" } });
    const given = path.join(w.dir, "given.ged");
    await w.ok(["export", "gedcom", "--living", "full", "--for", "strom", "--images-for", "none", "--out", given]);
    return { given };
  });
  const fact = (await ev(w, "P1", "BIRT"))[0]!;
  assert.equal(fact.place, "lhota");
  assert.ok(fact.origin, "the import's value");
  return { w, given, fact };
}

test("K1215: an imported family tree's lead capitalised in the app, sent by its bridge (the person's) — written, the import's origin, citations and status kept", opts, async () => {
  const { w, given, fact } = await imported();
  const file = send(w, given, (t) => t.replace("2 PLAC lhota", "2 PLAC Lhota"));
  await w.ok(["sync", file, "--apply"], { env: { STROM_FOR_APP: "1" } });
  const after = await ev(w, "P1", "BIRT");
  assert.deepEqual(after.map((e) => [e.id, e.place, e.status, e.citations, e.origin]), [[fact.id, "Lhota", fact.status, fact.citations, fact.origin]]);
  assert.match((await w.ok(["check"])).out, /^ok/);
  w.cleanup();
});

test("K1215: the same file an agent brings in — a proposal for the user, nothing written", opts, async () => {
  const { w, given } = await imported();
  const file = send(w, given, (t) => t.replace("2 PLAC lhota", "2 PLAC Lhota"));
  await w.ok(["sync", file, "--apply"], { env: { CLAUDECODE: "1" } });
  assert.deepEqual((await ev(w, "P1", "BIRT")).map((e) => e.place), ["lhota"]);
  assert.equal((await open(w)).length, 1, "proposed");
  w.cleanup();
});
