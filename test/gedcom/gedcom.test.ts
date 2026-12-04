// GEDCOM: line splitting, the validator, the exporter, and a round trip
// through the real Strom app importer (skipped when ../strom is not there).

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { GedWriter, joinText, splitParagraph } from "../../src/gedcom/lines.ts";
import { validateGedcom } from "../../src/gedcom/validate.ts";
import { World, hasGit, readJsonFile } from "../helpers.ts";

const opts = { skip: !hasGit };

test("lines: CONC splits by bytes, never next to a space; CONT keeps line breaks", () => {
  const long = "Ženich veden jako honestus adolescens, svobodný mládenec ve třiceti letech, poddaný panství Novohradského. ".repeat(6).trim();
  const w = new GedWriter();
  w.text(1, "NOTE", `${long}\nDruhý řádek.\n\nPo prázdném řádku.`);
  for (const l of w.lines) {
    assert.ok(Buffer.byteLength(l) <= 255, l);
    const v = l.replace(/^\d+ [A-Z]+ ?/, "");
    if (l.includes(" CONC ")) assert.ok(!v.startsWith(" ") && !v.endsWith(" "), `space at a CONC edge: "${l}"`);
  }
  const [first, ...rest] = w.lines;
  const back = joinText(first!.replace(/^1 NOTE /, ""), rest.map((l) => ({ tag: l.split(" ")[1]!, value: l.split(" ").slice(2).join(" ") })));
  assert.equal(back, `${long}\nDruhý řádek.\n\nPo prázdném řádku.`);
  assert.deepEqual(splitParagraph("abc", 10), ["abc"]);
});

test("validator: catches structure, tags in the wrong place, bad dates, dangling pointers", () => {
  const bad = [
    "0 HEAD",
    "1 CHAR UTF-8",
    "0 @I1@ INDI",
    "1 NAME Jan /Novák",
    "1 SEX X",
    "1 MARR",
    "2 DATE 31 FEB 1800",
    "3 NOTE jump",
    "1 FAMC @F9@",
    "0 @I1@ INDI",
    "1 " + "x".repeat(260),
  ].join("\n");
  const msgs = validateGedcom(bad).map((f) => f.message).join("\n");
  for (const m of ["unbalanced surname slashes", "SEX must be", "MARR is not expected under INDI", "invalid date", "@F9@, which is not defined", "defined twice", "bytes (max 255)", "must end with 0 TRLR"])
    assert.ok(msgs.includes(m), `missing: ${m}\n${msgs}`);
  const good = "0 HEAD\n1 SOUR X\n1 SUBM @U1@\n1 CHAR UTF-8\n1 GEDC\n2 VERS 5.5.1\n0 @I1@ INDI\n1 NAME Jan /Novák/\n1 BIRT\n2 DATE ABT 1905\n0 @U1@ SUBM\n1 NAME X\n0 TRLR\n";
  assert.deepEqual(validateGedcom(good), []);
  assert.ok(validateGedcom("0 HEAD\n1 CHAR UTF-8\n0 @I1@ INDI\n1 BIRT\n2 _WITN Marie\n0 TRLR", { strict: true }).some((f) => f.level === "error"));
});

test("validator: every tag of the Strom profile is known where the Strom export writes it — no warning; the standard file refuses them", () => {
  const strom = [
    "0 HEAD", "1 SOUR X", "1 SUBM @U1@", "1 CHAR UTF-8", "1 GEDC", "2 VERS 5.5.1", "1 _STROM_MODE archive",
    "0 @I1@ INDI", "1 NAME Jana /Lhotová/", "2 TYPE birth", "1 NAME Jana /Brkoslavová/", "2 TYPE married", "2 _STROM_PRIMARY Y",
    "1 BIRT", "2 DATE 1931", "2 _STROM_STATUS probable", "1 FAMS @F1@",
    "0 @F1@ FAM", "1 WIFE @I1@", "1 _STAT Partners", "1 MARR", "2 _STROM_STATUS lead",
    "0 @F2@ FAM", "1 CHIL @I1@", "1 _STROM_NO_COUPLE Y",
    "0 @S1@ SOUR", "1 TITL Křest Jany 1931", "1 _STROM_READ both", "1 _STROM_VERIFIED Y", "1 _STROM_READING D0001", "2 _STROM_ENTRY e1",
    "1 OBJE", "2 FILE x.jpg", "2 _STROM_KIND excerpt", "2 _STROM_CLIP c1", "2 _STROM_SHA 0123abcd", "2 _STROM_ORIENT 6",
    "1 _STROM_IMG_OMITTED limit", "2 _STROM_CLIP c2",
    "0 @U1@ SUBM", "1 NAME X", "0 TRLR", "",
  ].join("\n");
  assert.deepEqual(validateGedcom(strom), []);
  const strict = validateGedcom(strom, { strict: true }).filter((f) => f.level === "error").map((f) => f.message);
  for (const tag of ["_STROM_MODE", "_STROM_PRIMARY", "_STROM_STATUS", "_STAT", "_STROM_NO_COUPLE", "_STROM_READ", "_STROM_VERIFIED", "_STROM_READING", "_STROM_ENTRY", "_STROM_SHA", "_STROM_ORIENT", "_STROM_IMG_OMITTED"])
    assert.ok(strict.includes(`non-standard tag ${tag}`), `${tag}: ${strict.join("|")}`);
  // in the wrong place a tag of ours is still said
  assert.ok(validateGedcom(strom.replace("1 _STROM_NO_COUPLE Y", "1 _STROM_PRIMARY Y")).some((f) => f.message === "_STROM_PRIMARY is not expected under FAM"));
});

async function richTree(): Promise<World> {
  const w = new World();
  await w.withTree();
  await w.ok(["research", "new", "Předci Jana Nováka", "--new-person", "Jan /Novák/", "--sex", "M", "--born", "ABT 1905", "--born-place", "Týnec nad Labem"]);
  await w.ok(["person", "add", "Josef /Novák/", "--sex", "M", "--born", "1870"]);
  await w.ok(["person", "add", "Marie /Svobodová/", "--sex", "F"]);
  await w.ok(["person", "add", "Karel /Dvořák/", "--sex", "M"]);
  await w.ok(["family", "add", "--partner", "P2", "--partner", "P3", "--child", "P1", "--married", "1898", "--married-place", "Týnec nad Labem"]);
  await w.ok(["family", "add", "--partner", "P4", "--child", "P1", "--relation", "adopted"]);
  await w.ok(["repo", "add", "SOA Praha", "--url", "https://ebadatelna.soapraha.cz", "--automation", "manual"]);
  await w.ok(["recordset", "add", "Týnec 17, N 1903-1920", "--repo", "R1", "--kinds", "baptism", "--places", "Týnec nad Labem", "--years", "1903-1920", "--access", "online-free"]);
  await w.ok(["source", "add", "Křest Jana Nováka 1905", "--kind", "baptism", "--recordset", "B1", "--information", "primary", "--transcript", "Joannes filius legitimus Josephi Novák molitoris in Tynec et Mariae natae Svoboda. ".repeat(5)]);
  await w.ok(["event", "add", "P1", "CHR", "--date", "25 JUN 1905", "--place", "Týnec nad Labem", "--cite", "S1", "--locator", "fol. 45, č. 12", "--status", "proven", "--with", "godparent:Marie Dvořáková", "--with", "witness:P4"]);
  await w.ok(["event", "add", "P2", "OCCU", "--value", "mlynář", "--note", "podle babičky"]);
  await w.ok(["event", "add", "P2", "EVEN", "--label", "Požár stavení", "--date", "NOV 1905"]);
  await w.ok(["event", "add", "P2", "MILI", "--date", "1890"]);
  await w.ok(["event", "add", "P2", "DEAT", "--date", "1931"]);
  await w.ok(["event", "retract", "E0008", "--reason", "zaměněn se jmenovcem"]); // the death
  await w.ok(["note", "add", "P1", "Dlouhá poznámka o mlýně a rodině, která se nevejde na jeden řádek GEDCOMu, protože česká diakritika zabírá v UTF-8 dva bajty a limit je 255 bajtů na fyzický řádek souboru."]);
  await w.ok(["place", "add", "Týnec nad Labem", "--lat", "50.042", "--lon", "15.358"]);
  // the newer shapes: ages, a quote, a call number, an engagement, a literal @
  await w.ok(["recordset", "add", "Týnec 12, O 1890-1910", "--repo", "R1", "--call-number", "Sig. 12/7", "--kinds", "marriage", "--places", "Týnec nad Labem", "--years", "1890-1910"]);
  await w.ok(["source", "add", "Sňatek Josefa Nováka 1898", "--kind", "marriage", "--recordset", "B2", "--information", "primary", "--locator", "fol. 3"]);
  await w.ok(["event", "add", "F1", "MARR", "--date", "12 FEB 1898", "--cite", "S2", "--age", "husband:28 let", "--age", "wife:22", "--quote", "Josephus Novák annorum 28"]);
  await w.ok(["event", "add", "F1", "ENGA", "--date", "1897"]);
  await w.ok(["event", "add", "P3", "DEAT", "--date", "1950", "--age", "annorum 74", "--cite", "S2", "--status", "possible"]);
  await w.ok(["note", "add", "P2", "Dopis od tety: marie@example.cz"]);
  return w;
}

test("export: two files from the same evidence — standard and for Strom; valid, complete; retracted facts left out", opts, async () => {
  const w = await richTree();
  const r = await w.ok(["export", "gedcom", "--json"]);
  assert.equal(r.json.ok, true);
  assert.deepEqual(r.json.files.map((f: any) => [f.for, path.basename(f.file)]), [["standard", "tree.ged"], ["strom", "tree-strom.ged"]]);
  assert.deepEqual(r.json.stats, { persons: 4, families: 2, sources: 2, repositories: 1, events: 10, skipped: 1 });
  const ged = fs.readFileSync(path.join(w.cwd, "output", "tree-strom.ged"), "utf8");
  assert.deepEqual(validateGedcom(ged).filter((f) => f.level === "error"), []);
  assert.match(ged, /1 REFN P0001/);
  assert.match(ged, /1 OCCU mlynář\n/); // the fact on the tag line
  assert.match(ged, /1 EVEN\n2 TYPE Požár stavení/);
  assert.match(ged, /1 EVEN\n2 TYPE Vojenská služba\n2 DATE 1890/); // MILI has no standard tag
  assert.match(ged, /2 SOUR @S0001@\n3 PAGE fol\. 45, č\. 12\n3 QUAY 3/);
  assert.match(ged, /2 _WITN Marie Dvořáková\n3 RELA Godparent/);
  assert.match(ged, /2 ASSO @P0004@\n3 RELA Witness/);
  assert.match(ged, /1 FAMC @F0002@\n2 PEDI adopted/);
  assert.match(ged, /4 LATI N50\.042\n4 LONG E15\.358/);
  assert.ok(!ged.includes("DATE 1931"), "retracted death must not be exported");
  // The best-supported fact of a kind comes first: readers take the first MARR.
  assert.ok(ged.indexOf("1 MARR\n2 DATE 12 FEB 1898") < ged.indexOf("1 MARR\n2 DATE 1898\n"), "the cited marriage before the lead");
  assert.match(ged, /2 HUSB\n3 AGE 28y\n2 WIFE\n3 AGE 22y/);
  assert.match(ged, /1 DEAT\n2 DATE 1950\n2 AGE 74y/);
  assert.doesNotMatch(ged, /Věk: Josef Novák 28 let/, "Strom reads AGE (STROM_READS_TAGS): not repeated in the note");
  assert.match(ged, /Zápis: „Josephus Novák annorum 28“/);
  assert.match(ged, /1 FAM[\s\S]*?1 ENGA\n2 DATE 1897/);
  assert.match(ged, /1 REPO @R0001@\n2 CALN Sig\. 12\/7/);
  assert.match(ged, /marie@@example\.cz/, "a literal @ is doubled");
  // QUAY is the quality of the evidence: an original with primary information is 3 even for a possible conclusion —
  // for its own event; a marriage entry at a death says it second-hand (spec 095 V1), the marriage it records is 3.
  assert.match(ged, /2 DATE 1950\n2 AGE 74y\n2 SOUR @S0002@\n3 PAGE fol\. 3\n3 QUAY 2/);
  assert.match(ged, /2 WIFE\n3 AGE 22y\n2 SOUR @S0002@\n3 PAGE fol\. 3\n3 QUAY 3/);
  // One note per source (the Strom importer keeps only the last one).
  const s1 = ged.slice(ged.indexOf("0 @S0001@ SOUR"), ged.indexOf("\n0 ", ged.indexOf("0 @S0001@ SOUR")));
  assert.equal(s1.match(/^1 NOTE/gm)?.length, 1, s1);
  assert.match(s1, /Doklad: původní záznam, primární informace/);
  assert.match(s1, /^1 TEXT Joannes/m, "the words of the record are the source's TEXT (agreed with Strom)");
  const strict = await w.ok(["export", "gedcom", "--living", "full", "--for", "standard", "--out", path.join(w.dir, "strict.ged"), "--json"]);
  const plain = fs.readFileSync(strict.json.file, "utf8");
  assert.ok(!plain.includes("_WITN"));
  assert.match(plain, /1 ASSO @P0004@\n2 RELA Witness/, "5.5.1: associations on the individual");
  assert.doesNotMatch(plain, /^2 ASSO/m);
  assert.match(plain, /^1 TEXT Joannes/m, "the transcript as TEXT");
  assert.match(plain, /3 DATA\n4 TEXT Josephus Novák annorum 28/, "the words of the record as citation data");
  assert.deepEqual(validateGedcom(plain, { strict: true }).filter((f) => f.level === "error"), []);
  assert.equal((await w.ok(["gedcom", "validate", strict.json.file, "--for", "standard"])).code, 0);
  assert.equal(plain, fs.readFileSync(path.join(w.cwd, "output", "tree.ged"), "utf8").replace(/^1 DATE .*$/m, plain.match(/^1 DATE .*$/m)![0]), "output/tree.ged is the standard one");
  // --out alone: the standard file (spec 151: a file going out, strom export gedcom --living --out <file>); --for both refused
  const alone = await w.ok(["export", "gedcom", "--living", "full", "--out", path.join(w.dir, "x.ged"), "--json"]);
  assert.equal(alone.json.files.length, 1);
  assert.equal(alone.json.files[0].for, "standard");
  assert.equal((await w.run(["export", "gedcom", "--living", "full", "--out", path.join(w.dir, "y.ged"), "--for", "both"])).code, 2, "--out writes one file");
  w.cleanup();
});

test("export: only the people of one research", opts, async () => {
  const w = await richTree();
  await w.ok(["person", "add", "Cizí /Osoba/"]);
  const r = (await w.ok(["export", "gedcom", "--research", "G1", "--json"])).json;
  assert.equal(r.stats.persons, 4); // focus, both parents, adoptive father — not the stranger
  assert.ok(r.file.endsWith(path.join("output", "G0001.ged")));
  w.cleanup();
});

const stromRepo = path.resolve(import.meta.dirname, "..", "..", "..", "strom");
const tsx = path.join(stromRepo, "node_modules", ".bin", process.platform === "win32" ? "tsx.cmd" : "tsx");

test("round trip: the Strom app importer reads everything and drops nothing", { skip: !hasGit || !fs.existsSync(tsx) }, async () => {
  const w = await richTree();
  await w.ok(["export", "gedcom"]);
  const ged = path.join(w.cwd, "output", "tree-strom.ged");
  const script = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "strom-rt-")), "rt.ts");
  fs.writeFileSync(
    script,
    `import fs from "node:fs";
import { parseGedcom, convertToStrom } from ${JSON.stringify(path.join(stromRepo, "src", "ged-parser.ts"))};
const parsed = parseGedcom(fs.readFileSync(process.argv[2], "utf8"));
const conv = convertToStrom(parsed);
// the app's stand-in "?" (isPlaceholder) for the missing partner of a family the research writes as no couple (the
// adoptive father's, _STROM_NO_COUPLE): the app's own since its 3.26.0 (spec 066 K3.1), never a person of the research
const all = Object.values(conv.data.persons) as any[];
const persons = all.filter((p) => !p.isPlaceholder);
const jan = persons.find((p) => p.refn === "P0001");
console.log(JSON.stringify({
  dropped: [...parsed.droppedTags.entries()],
  stats: conv.stats,
  persons: persons.length,
  placeholders: all.length - persons.length,
  partnerships: Object.keys(conv.data.partnerships).length,
  sources: Object.keys(conv.data.sources ?? {}).length,
  refns: persons.map((p) => p.refn).sort(),
  jan: { first: jan?.firstName, last: jan?.lastName, birth: jan?.birthDate, events: (jan?.events ?? []).map((e: any) => ({ type: e.type, date: e.date, participants: e.participants })) },
  josef: persons.find((p) => p.refn === "P0002")?.events?.map((e: any) => ({ type: e.type, label: e.customLabel, value: e.note })),
}));
`,
  );
  const r = spawnSync(tsx, [script, ged], { cwd: stromRepo, encoding: "utf8" });
  assert.equal(r.status, 0, r.stderr);
  const out = JSON.parse(r.stdout.trim().split("\n").pop()!);
  assert.deepEqual(out.dropped, [], `Strom dropped tags: ${JSON.stringify(out.dropped)}`);
  assert.equal(out.stats.unsupportedTags, 0);
  assert.equal(out.persons, 4);
  // at most the one stand-in of the adoptive father's family (none from an app before 3.26.0)
  assert.ok(out.placeholders <= 1, String(out.placeholders));
  assert.equal(out.sources, 2);
  assert.deepEqual(out.refns, ["P0001", "P0002", "P0003", "P0004"]);
  assert.deepEqual([out.jan.first, out.jan.last], ["Jan", "Novák"]);
  const chr = out.jan.events.find((e: any) => /christ|chr|bapt/i.test(e.type));
  assert.ok(chr, JSON.stringify(out.jan.events));
  assert.equal(chr.participants?.length, 2, JSON.stringify(chr));
  assert.ok(out.josef.some((e: any) => e.value === "mlynář"), JSON.stringify(out.josef));
  assert.ok(out.josef.some((e: any) => e.label === "Požár stavení"), JSON.stringify(out.josef));
  w.cleanup();
});

test("cause of death, the files the settings ask for, the Strom version that reads the tags", opts, async () => {
  const w = await richTree();
  await w.ok(["event", "add", "P4", "DEAT", "--date", "1901", "--place", "Týnec", "--house", "7", "--cause", "Lungensucht", "--age", "61"]);
  await w.ok(["export", "gedcom"]);
  const standard = fs.readFileSync(path.join(w.cwd, "output", "tree.ged"), "utf8");
  const strom = fs.readFileSync(path.join(w.cwd, "output", "tree-strom.ged"), "utf8");
  assert.match(standard, /1 DEAT\n2 DATE 1901\n2 PLAC Týnec\n2 ADDR (čp\.|House No\.) 7\n3 CITY Týnec\n2 CAUS Lungensucht\n2 AGE 61y\n/);
  assert.match(strom, /2 ADDR (čp\.|House No\.) 7\n2 CAUS Lungensucht\n2 AGE 61y\n/);
  assert.doesNotMatch(strom, /(Příčina|Cause): Lungensucht/, "Strom reads CAUS; an app of unknown version is today's");
  assert.doesNotMatch(standard, /(Příčina|Cause): Lungensucht/);
  // only the Strom file, for this tree
  fs.rmSync(path.join(w.cwd, "output"), { recursive: true });
  await w.ok(["config", "set", "gedcom.for", "strom", "--for-tree"]);
  await w.ok(["export", "gedcom"]);
  assert.deepEqual(fs.readdirSync(path.join(w.cwd, "output")), ["tree-strom.ged"]);
  assert.equal((await w.run(["config", "set", "gedcom.for", "gramps"])).code, 2);
  assert.equal((await w.run(["config", "set", "strom.version", "one"])).code, 2);
  // an app older than STROM_READS_TAGS gets them in the note too
  await w.ok(["config", "set", "strom.version", "2.9.0"]);
  await w.ok(["export", "gedcom"]);
  const older = fs.readFileSync(path.join(w.cwd, "output", "tree-strom.ged"), "utf8");
  assert.match(older, /(Příčina|Cause): Lungensucht/);
  assert.match(older, /(Věk|Age): 61/);
  await w.ok(["config", "set", "strom.version", "3.0.0"]);
  await w.ok(["export", "gedcom"]);
  assert.doesNotMatch(fs.readFileSync(path.join(w.cwd, "output", "tree-strom.ged"), "utf8"), /(Příčina|Cause): Lungensucht/);
  w.cleanup();
});

test("the Strom version from which the notes repeating the tags are left out", async () => {
  const { stromReadsTags, STROM_READS_TAGS } = await import("../../src/gedcom/export.ts");
  assert.equal(STROM_READS_TAGS, "3.0.0", "the app reads AGE, CAUS, ADDR and _FREL/_MREL since 3.0.0");
  assert.equal(stromReadsTags("1.4.0", ""), false, "not released yet: keep the notes");
  assert.equal(stromReadsTags(undefined, "1.4.0"), false, "unknown Strom: keep them");
  assert.equal(stromReadsTags("1.3.9", "1.4.0"), false);
  assert.equal(stromReadsTags("1.4.0", "1.4.0"), true);
  assert.equal(stromReadsTags("2.0", "1.4.0"), true);
  assert.equal(stromReadsTags(undefined, "1.4.0", true), true, "unknown Strom taken for today's where nothing is lost");
  assert.equal(stromReadsTags(undefined, "", true), false);
});

test("how sure a fact is: _STROM_STATUS for an app that shows it (its beta at once), the note for any other", opts, async () => {
  const w = new World();
  await w.withTree();
  await w.ok(["lang", "cs"]);
  await w.ok(["person", "add", "Anna /Dvořáková/", "--sex", "F", "--born", "1888"]);
  const out = path.join(w.dir, "s.ged");
  await w.ok(["export", "gedcom", "--living", "full", "--for", "strom", "--images-for", "none", "--out", out]);
  let t = fs.readFileSync(out, "utf8");
  assert.match(t, /1 BIRT\r?\n2 DATE 1888\r?\n2 NOTE Vodítko — nedoloženo záznamem\./, "stromapp.info: the note, until it reads the tag");
  assert.doesNotMatch(t, /_STROM_STATUS/);
  await w.ok(["config", "set", "strom.app.url", "https://beta.stromapp.info/run/"]);
  await w.ok(["export", "gedcom", "--living", "full", "--for", "strom", "--images-for", "none", "--out", out]);
  t = fs.readFileSync(out, "utf8");
  assert.match(t, /1 BIRT\r?\n2 DATE 1888\r?\n2 _STROM_STATUS lead/);
  assert.doesNotMatch(t, /Vodítko/, "no note among the user's");
  const { appShowsFactStatus, APP_SHOWS_FACT_STATUS } = await import("../../src/core/stromapp.ts");
  const { Settings } = await import("../../src/core/config.ts");
  const prod = new Settings({ ...w.env, STROM_APP_URL: "https://stromapp.info/run/" }, {});
  assert.equal(APP_SHOWS_FACT_STATUS, "3.9.0");
  assert.equal(appShowsFactStatus(prod), false, "an app of unknown version keeps the note");
  assert.equal(appShowsFactStatus(prod, "3.8.2"), false, "an older app keeps the note");
  assert.equal(appShowsFactStatus(prod, "3.9.0-beta.9"), true, "a pre-release of 3.9.0 reads it");
  assert.equal(appShowsFactStatus(prod, "3.9.0"), true);
  assert.equal(appShowsFactStatus(prod, "3.10.1"), true);
  w.cleanup();
});

test("the Strom app 3.9.0 reads who read a source, an archive and parents who are no couple: the gates open from it; an app of unknown version (3.9 always says its version) gets the first two none", opts, async () => {
  const w = new World();
  const m = await import("../../src/core/stromapp.ts");
  const { Settings } = await import("../../src/core/config.ts");
  const prod = new Settings({ ...w.env, STROM_APP_URL: "https://stromapp.info/run/" }, {});
  const beta = new Settings({ ...w.env, STROM_APP_URL: "https://beta.stromapp.info/run/" }, {});
  for (const [gate, open, unknown] of [
    [m.APP_SHOWS_SOURCE_READS, m.appShowsSourceReads, false],
    [m.APP_KNOWS_ARCHIVE, m.appKnowsArchive, false],
    [m.APP_KNOWS_NO_COUPLE, m.appKnowsNoCouple, true],
  ] as const) {
    assert.equal(gate, "3.9.0");
    assert.equal(open(prod, "3.8.2"), false, "an older app: nothing");
    assert.equal(open(prod, "3.9.0-beta.9"), true);
    assert.equal(open(prod, "3.9.0"), true);
    assert.equal(open(prod, "3.10.1"), true);
    assert.equal(open(prod), unknown, "an app of unknown version");
    assert.equal(open(beta), true, "the beta: at once");
  }
  w.cleanup();
});

test("an entry of a reading of a document (_STROM_READING) only for an app that shows it: from 3.14.0 and an unknown version, its beta and development at once", opts, async () => {
  const w = new World();
  const m = await import("../../src/core/stromapp.ts");
  const { Settings } = await import("../../src/core/config.ts");
  const prod = new Settings({ ...w.env, STROM_APP_URL: "https://stromapp.info/run/" }, {});
  const beta = new Settings({ ...w.env, STROM_APP_URL: "https://beta.stromapp.info/run/" }, {});
  // set from the app's version that shows them (the app's U6), never a beta's
  assert.equal(m.APP_SHOWS_READINGS, "3.14.0");
  for (const v of ["3.11.0", "3.13.1"]) assert.equal(m.appShowsReadings(prod, v), false, v);
  for (const v of [undefined, "3.14.0", "3.14.1", "4.0.0"]) assert.equal(m.appShowsReadings(prod, v), true, String(v));
  assert.equal(m.appShowsReadings(beta, "3.11.0"), true, "the beta: at once");
  w.cleanup();
});

test("which images the file leaves out (_STROM_IMG_OMITTED) only for an app that knows it: from 3.14.0 and an unknown version, its beta and development at once", opts, async () => {
  const w = new World();
  const m = await import("../../src/core/stromapp.ts");
  const { Settings } = await import("../../src/core/config.ts");
  const prod = new Settings({ ...w.env, STROM_APP_URL: "https://stromapp.info/run/" }, {});
  const beta = new Settings({ ...w.env, STROM_APP_URL: "https://beta.stromapp.info/run/" }, {});
  // set from the app's version that reads it, never a beta's
  assert.equal(m.APP_SHOWS_OMITTED_IMAGES, "3.14.0");
  for (const v of ["3.11.0", "3.13.1"]) assert.equal(m.appShowsOmittedImages(prod, v), false, v);
  for (const v of [undefined, "3.14.0", "3.14.1", "4.0.0"]) assert.equal(m.appShowsOmittedImages(prod, v), true, String(v));
  assert.equal(m.appShowsOmittedImages(beta, "3.11.0"), true, "the beta: at once");
  w.cleanup();
});

test("Strom's own export comes back: ages in words, cause and address from its notes, a midwife from RELA Present", opts, async () => {
  const w = new World();
  await w.withTree();
  // the shape the Strom app writes (its strings: "Úmrtí: Věk: 61 let", "Věk ženicha: 27 let" …)
  const ged = [
    "0 HEAD", "1 GEDC", "2 VERS 5.5.1", "1 CHAR UTF-8",
    "0 @I1@ INDI", "1 NAME Jakub /Brdíšek/", "1 SEX M",
    "1 DEAT", "2 DATE 1838", "2 PLAC Vavřinec",
    "1 NOTE Úmrtí: Věk: 61 let", "2 CONT Úmrtí: Příčina: Lungensucht", "2 CONT Úmrtí: Adresa: čp. 10", "2 CONT Pohřben u kostela.",
    "0 @I2@ INDI", "1 NAME Jan /Brdíšek/", "1 SEX M",
    "1 BIRT", "2 DATE 1812", "2 PLAC Vavřinec", "2 ADDR čp. 12",
    "2 _WITN Anna Nová", "3 RELA Present", "3 NOTE porodní bába",
    "2 _WITN Franz Dvořáček", "3 RELA Godparent",
    "1 RESI", "2 DATE 1839", "2 PLAC Vavřinec", "2 NOTE Věk: 27 let 3 měsíce",
    "0 @I3@ INDI", "1 NAME Anna /Brdíšková/", "1 SEX F",
    "1 DEAT", "2 DATE 1840", "1 NOTE Úmrtí: Věk: kojenec",
    "0 @I4@ INDI", "1 NAME Markéta /Ševčíková/", "1 SEX F",
    "0 @F1@ FAM", "1 HUSB @I2@", "1 WIFE @I4@", "1 MARR", "2 DATE 28 MAY 1839", "2 PLAC Petrovice",
    "1 NOTE Věk ženicha: 27 let", "2 CONT Věk nevěsty: 17 let",
    "0 TRLR",
  ].join("\n");
  fs.writeFileSync(path.join(w.dir, "strom-export.ged"), ged + "\n");
  await w.ok(["intake", path.join(w.dir, "strom-export.ged")]);
  const people = fs.readdirSync(path.join(w.cwd, "data", "persons")).map((f) => readJsonFile(path.join(w.cwd, "data", "persons", f)));
  const byName = (g: string) => people.find((p) => p.names[0].given === g)!;
  const jakub = byName("Jakub");
  const deat = jakub.events.find((e: any) => e.kind === "DEAT");
  assert.deepEqual([deat.age, deat.cause, deat.house], ["61y", "Lungensucht", "10"]);
  assert.deepEqual(jakub.notes.map((n: any) => n.text), ["Pohřben u kostela."], "what became a field is not repeated in the note");
  const jan = byName("Jan");
  const birt = jan.events.find((e: any) => e.kind === "BIRT");
  assert.equal(birt.house, "12", "čp. is the word for it, not the house");
  assert.deepEqual(birt.participants.map((p: any) => `${p.role}:${p.name}`), ["midwife:Anna Nová", "godparent:Franz Dvořáček"]);
  assert.equal(jan.events.find((e: any) => e.kind === "RESI").age, "27y 3m");
  assert.equal(byName("Anna").events.find((e: any) => e.kind === "DEAT").age, "INFANT");
  const fam = readJsonFile(path.join(w.cwd, "data", "families", fs.readdirSync(path.join(w.cwd, "data", "families"))[0]!));
  assert.deepEqual(fam.events[0].ages, { [jan.id]: "27y", [byName("Markéta").id]: "17y" });
  assert.deepEqual(fam.notes, [], "the ages were the whole note");
  w.cleanup();
});

test("the Strom app 3.10.0 reads the titles of a name: NPFX/GIVN/SURN/NSFX from it (its betas at once, an unknown version too); the NAME line says them for every app", opts, async () => {
  const w = new World();
  await w.withTree();
  await w.ok(["person", "add", "Jan /Novák/", "--sex", "M", "--prefix", "Ing.", "--suffix", "ml."]);
  await w.ok(["person", "add", "Marie /Nováková/", "--sex", "F"]);
  const m = await import("../../src/core/stromapp.ts");
  const { Settings } = await import("../../src/core/config.ts");
  const prod = new Settings({ ...w.env, STROM_APP_URL: "https://stromapp.info/run/" }, {});
  const beta = new Settings({ ...w.env, STROM_APP_URL: "https://beta.stromapp.info/run/" }, {});
  assert.equal(m.APP_READS_TITLES, "3.10.0");
  assert.equal(m.appReadsTitles(prod, "3.9.0"), false, "an older app: the line only");
  assert.equal(m.appReadsTitles(prod, "3.10.0-beta.6"), true);
  assert.equal(m.appReadsTitles(prod, "3.10.0"), true);
  assert.equal(m.appReadsTitles(prod), true, "an app of unknown version: today's (an older one only skips the tags)");
  assert.equal(m.appReadsTitles(beta, "3.9.0"), true, "the beta: at once");
  const { BRIDGE_FEATURES } = await import("../../src/core/live.ts");
  assert.ok((BRIDGE_FEATURES as readonly string[]).includes("person.titles"), "the bridge says it");
  const out = path.join(w.dir, "s.ged");
  for (const [version, spelled] of [["3.9.0", false], ["3.10.0", true]] as const) {
    await w.ok(["export", "gedcom", "--living", "full", "--for", "strom", "--images-for", "none", "--out", out], { env: { STROM_APP_VERSION: version } });
    const t = fs.readFileSync(out, "utf8");
    assert.match(t, /\n1 NAME Ing\. Jan \/Novák\/ ml\.\r?\n/, version);
    assert.equal(/\n2 NPFX Ing\.\r?\n2 GIVN Jan\r?\n2 SURN Novák\r?\n2 NSFX ml\.\r?\n/.test(t), spelled, version);
    assert.match(t, /\n1 NAME Marie \/Nováková\/\r?\n1 SEX F/, "a name without a title: one line, as ever");
    assert.deepEqual(validateGedcom(t).filter((f) => f.level === "error"), []);
  }
  await w.ok(["export", "gedcom", "--living", "full", "--for", "standard", "--out", out]);
  const std = fs.readFileSync(out, "utf8");
  assert.match(std, /\n1 NAME Ing\. Jan \/Novák\/ ml\.\r?\n2 NPFX Ing\.\r?\n2 GIVN Jan\r?\n2 SURN Novák\r?\n2 NSFX ml\.\r?\n/, "any program: GEDCOM 5.5.1's own tags");
  assert.deepEqual(validateGedcom(std, { strict: true }).filter((f) => f.level === "error"), []);
  w.cleanup();
});

test("N11: a NAME line without slashes, with a GIVN and no SURN, keeps its surname — the rest of the line after the given name (the Strom app's 3.10.0-beta.7 reads it so)", opts, async () => {
  const w = new World();
  await w.withTree();
  const nfd = (s: string) => s.normalize("NFD");
  const people: [string, string[], { given: string; surname: string }][] = [
    ["1 NAME Petr Novotný", ["2 GIVN Petr"], { given: "Petr", surname: "Novotný" }],
    ["1 NAME Jan Karel Dvořák", ["2 GIVN Jan Karel"], { given: "Jan Karel", surname: "Dvořák" }],
    [nfd("1 NAME Šimon Kovář"), [nfd("2 GIVN Šimon")], { given: "Šimon", surname: "Kovář" }],
    [nfd("1 NAME Šimon Kovář"), ["2 GIVN Šimon"], { given: "Šimon", surname: "Kovář" }],
    ["1 NAME Пётр Иванов", ["2 GIVN Пётр"], { given: "Пётр", surname: "Иванов" }],
    ["1 NAME Matěj", ["2 GIVN Matěj"], { given: "Matěj", surname: "" }],
    ["1 NAME Hans Weber", ["2 GIVN Johann"], { given: "Johann", surname: "Weber" }],
    ["1 NAME Josef /Malý/", ["2 GIVN Josef"], { given: "Josef", surname: "Malý" }],
    ["1 NAME Tomáš /Veselý/", [], { given: "Tomáš", surname: "Veselý" }],
  ];
  const ged = ["0 HEAD", "1 SOUR OTHER_PROGRAM", "1 GEDC", "2 VERS 5.5.1", "1 CHAR UTF-8"];
  people.forEach(([name, parts], i) => ged.push(`0 @I${i + 1}@ INDI`, name, ...parts, "1 SEX M", "1 BIRT", `2 DATE ${1850 + i}`));
  ged.push("0 TRLR");
  fs.writeFileSync(path.join(w.dir, "names.ged"), ged.join("\n") + "\n");
  await w.ok(["intake", path.join(w.dir, "names.ged")]);
  const read = fs
    .readdirSync(path.join(w.cwd, "data", "persons"))
    .map((f) => readJsonFile(path.join(w.cwd, "data", "persons", f)))
    .sort((a: any, b: any) => String(a.events.find((e: any) => e.kind === "BIRT").date).localeCompare(String(b.events.find((e: any) => e.kind === "BIRT").date)))
    .map((p: any) => ({ given: p.names[0].given, surname: p.names[0].surname }));
  assert.deepEqual(read, people.map(([, , name]) => name));
  for (const n of read) assert.equal(n.surname, n.surname.normalize("NFC"), "kept in NFC");
  w.cleanup();
});

test("the forms of a surname (header notes) only for an app that reads them: production from 3.17.0, never an unknown version; its beta and development from 3.17.0-beta.7", opts, async () => {
  const w = new World();
  const m = await import("../../src/core/stromapp.ts");
  const { Settings } = await import("../../src/core/config.ts");
  const prod = new Settings({ ...w.env, STROM_APP_URL: "https://stromapp.info/run/" }, {});
  const beta = new Settings({ ...w.env, STROM_APP_URL: "https://beta.stromapp.info/run/" }, {});
  // set from the production app's version that reads them (strom:je-venku-brany), never a beta's
  assert.equal(m.APP_READS_SURNAME_GROUPS, "3.17.0");
  for (const v of [undefined, "3.14.0", "3.16.9", "3.17.0-beta.9"]) assert.equal(m.appReadsSurnameGroups(prod, v), false, String(v));
  for (const v of ["3.17.0", "3.17.1", "9.0.0"]) assert.equal(m.appReadsSurnameGroups(prod, v), true, v);
  assert.equal(m.appReadsSurnameGroups(beta), false, "an unknown version: off, also the beta");
  assert.equal(m.appReadsSurnameGroups(beta, "3.17.0-beta.6"), false);
  for (const v of ["3.17.0-beta.7", "3.17.0", "3.18.0-beta.1"]) assert.equal(m.appReadsSurnameGroups(beta, v), true, v);
  // the gate set (a version given in its place, as the gate's own parameter)
  assert.equal(m.appReadsSurnameGroups(prod, "3.16.9", "3.17.0"), false);
  assert.equal(m.appReadsSurnameGroups(prod, "3.17.0", "3.17.0"), true);
  assert.equal(m.appReadsSurnameGroups(prod, undefined, "3.17.0"), false, "an unknown version stays off");
  w.cleanup();
});

test("the forms of a surname in the header: both notes (an empty one without a line), \" | \" apart, a long line continued; the standard file never", opts, async () => {
  const w = new World();
  await w.withTree();
  await w.ok(["person", "add", "Jan /Lhota/", "--sex", "M"]);
  const { Tree } = await import("../../src/core/tree.ts");
  const { exportGedcom } = await import("../../src/gedcom/export.ts");
  const tree = Tree.open(w.cwd, w.env);
  const long = Array.from({ length: 30 }, (_, i) => `Lhotáček${String.fromCodePoint(0x61 + (i % 26))}${i}`);
  const surnameGroups = { groups: [["Lhota", "Lhotaa", "Lhotha"], long], rejected: [] as string[][] };
  const t = exportGedcom(tree, { for: "strom", surnameGroups }).text;
  assert.match(t, /1 NOTE Strom surname-variant groups\r?\n2 CONT Lhota \| Lhotaa \| Lhotha\r?\n2 CONT Lhotáčeka0/);
  assert.match(t, /1 NOTE Strom surname-variant rejections\r?\n(?!2 CONT)/, "an empty note: none");
  assert.match(t, /\n3 CONC /, "a long group continued");
  const { parseGedcomText } = await import("../../src/gedcom/parse.ts");
  const head = parseGedcomText(t).records.find((r) => r.tag === "HEAD")!;
  const note = head.children.find((c) => c.tag === "NOTE" && c.value.startsWith("Strom surname-variant groups"))!;
  assert.equal(note.value.split("\n")[2], long.join(" | "), "the long line whole again");
  assert.doesNotMatch(exportGedcom(tree, { for: "strom" }).text, /surname-variant/, "nothing without the gate");
  assert.doesNotMatch(exportGedcom(tree, { surnameGroups }).text, /surname-variant/, "the standard file never");
  // strom export: the gate closed for an app of unknown version
  await w.ok(["export", "gedcom", "--for", "strom", "--images-for", "none"]);
  assert.doesNotMatch(fs.readFileSync(path.join(w.cwd, "output", "tree-strom.ged"), "utf8"), /surname-variant/);
  w.cleanup();
});

test("the Strom app's importer reads the groups of a surname's forms the research writes", { skip: !hasGit || !fs.existsSync(tsx) }, async () => {
  const w = new World();
  await w.withTree();
  await w.ok(["person", "add", "Jan /Lhota/", "--sex", "M"]);
  const { Tree } = await import("../../src/core/tree.ts");
  const { exportGedcom } = await import("../../src/gedcom/export.ts");
  const ged = path.join(w.cwd, "output", "surnames.ged");
  fs.mkdirSync(path.dirname(ged), { recursive: true });
  const groups = [["Lhota", "Lhotaa"], ["Lhoták", "Lhotinka", "Лхотак"]];
  fs.writeFileSync(ged, exportGedcom(Tree.open(w.cwd, w.env), { for: "strom", surnameGroups: { groups, rejected: [["Lhotinka", "Lhota"]] } }).text);
  const script = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "strom-sv-")), "sv.ts");
  fs.writeFileSync(
    script,
    `import fs from "node:fs";
import { parseGedcom, convertToStrom } from ${JSON.stringify(path.join(stromRepo, "src", "ged-parser.ts"))};
const conv = convertToStrom(parseGedcom(fs.readFileSync(process.argv[2], "utf8")));
console.log(JSON.stringify({ groups: (conv.data as any).surnameVariants ?? [], persons: Object.keys(conv.data.persons).length }));
`,
  );
  const r = spawnSync(tsx, [script, ged], { cwd: stromRepo, encoding: "utf8" });
  assert.equal(r.status, 0, r.stderr);
  const out = JSON.parse(r.stdout.trim().split("\n").pop()!);
  assert.deepEqual(out.groups, groups, "the groups as written; the rejections' note is not a group");
  assert.equal(out.persons, 1);
  w.cleanup();
});

test("the word for a house number only before numbers alone: a street with its number goes as it is, and comes back the same", opts, async () => {
  const w = new World();
  try {
    await w.withTree();
    await w.ok(["lang", "cs"]);
    await w.ok(["person", "add", "Vojtěch /Lhoták/", "--sex", "M"]); // P1
    await w.ok(["event", "add", "P1", "BIRT", "--date", "1850", "--place", "Lhota", "--house", "12"]);
    await w.ok(["event", "add", "P1", "RESI", "--date", "1870", "--place", "Lhota", "--house", "13a"]);
    await w.ok(["event", "add", "P1", "RESI", "--date", "1880", "--place", "Lhota", "--house", "14/2"]);
    await w.ok(["event", "add", "P1", "RESI", "--date", "1890", "--place", "Lhota", "--house", "Dlouhá 12"]);
    await w.ok(["event", "add", "P1", "DEAT", "--date", "1900", "--place", "Lhota", "--house", "Ringstraße 5"]);
    const ged = path.join(w.dir, "strom.ged");
    await w.ok(["export", "gedcom", "--living", "full", "--for", "strom", "--images-for", "none", "--out", ged]);
    const t = fs.readFileSync(ged, "utf8");
    const addr = (t.match(/^2 ADDR .+$/gm) ?? []).sort();
    assert.deepEqual(addr, ["2 ADDR Dlouhá 12", "2 ADDR Ringstraße 5", "2 ADDR čp. 12", "2 ADDR čp. 13a", "2 ADDR čp. 14/2"]);
    assert.doesNotMatch(t, /čp\. (?:Dlouhá|Ringstraße)/u);
    // the standard file the same
    await w.ok(["export", "gedcom", "--images-for", "none"]);
    assert.match(fs.readFileSync(path.join(w.cwd, "output", "tree.ged"), "utf8"), /^2 ADDR Dlouhá 12$/m);
    // back from the app unedited: no change, the houses as they were
    assert.deepEqual((await w.ok(["sync", ged, "--json"])).json.changes, []);
    const p = readJsonFile(path.join(w.cwd, "data", "persons", fs.readdirSync(path.join(w.cwd, "data", "persons"))[0]!));
    assert.deepEqual(p.events.map((e: { house?: string }) => e.house).sort(), ["12", "13a", "14/2", "Dlouhá 12", "Ringstraße 5"]);
  } finally {
    w.cleanup();
  }
});

test("the place records (APP_READS_PLACE_RECORDS) from the app 3.21.0 on, an unknown version off; its beta and development from 3.21.0-beta.2", opts, async () => {
  const w = new World();
  const m = await import("../../src/core/stromapp.ts");
  const { Settings } = await import("../../src/core/config.ts");
  const prod = new Settings({ ...w.env, STROM_APP_URL: "https://stromapp.info/run/" }, {});
  const beta = new Settings({ ...w.env, STROM_APP_URL: "https://beta.stromapp.info/run/" }, {});
  // set from the app's version that reads them (strom:je-venku-brany), never a beta for the production app
  assert.equal(m.APP_READS_PLACE_RECORDS, "3.21.0");
  assert.equal(m.APP_READS_PLACE_RECORDS_BETA, "3.21.0-beta.2");
  for (const [v, on] of [[undefined, false], ["3.20.0", false], ["3.21.0-beta.5", false], ["3.21.0", true], ["9.0.0", true]] as const) {
    assert.equal(m.appReadsPlaceRecords(prod, v), on, String(v));
  }
  for (const [v, on] of [[undefined, false], ["3.20.0", false], ["3.21.0-beta.1", false], ["3.21.0-beta.2", true], ["3.21.0", true]] as const) {
    assert.equal(m.appReadsPlaceRecords(beta, v), on, `beta ${v}`);
  }
  // the gates set (given in their place, as their own parameters)
  assert.equal(m.appReadsPlaceRecords(prod, "3.20.9", "3.21.0"), false);
  assert.equal(m.appReadsPlaceRecords(prod, "3.21.0", "3.21.0"), true);
  assert.equal(m.appReadsPlaceRecords(prod, undefined, "3.21.0"), false, "an unknown version stays off");
  assert.equal(m.appReadsPlaceRecords(beta, "3.21.0-beta.2", undefined, "3.21.0-beta.3"), false);
  assert.equal(m.appReadsPlaceRecords(beta, "3.21.0-beta.3", undefined, "3.21.0-beta.3"), true);
  assert.equal(m.appReadsPlaceRecords(prod, "3.21.0-beta.3", undefined, "3.21.0-beta.3"), false, "the production app: its own gate");
  w.cleanup();
});

test("the place records in the Strom file: _STROM_PLACE under each PLAC that is a record's (any accent, by its first part), the records pointed to with their parents; never without the gate, never in the standard file", opts, async () => {
  const w = new World();
  try {
    await w.withTree();
    const agent = { env: { CLAUDECODE: "1" } };
    await w.ok(["person", "add", "Jan /Lhoták/", "--sex", "M", "--born", "1850", "--born-place", "H. Lhota"]); // P0001
    await w.ok(["event", "add", "P0001", "RESI", "--date", "1870", "--place", "Horní Lhota, Lhotákova"]);
    await w.ok(["event", "add", "P0001", "DEAT", "--date", "1925", "--place", "Lhotákov".normalize("NFD")]);
    await w.ok(["person", "add", "Anna /Лгота/", "--sex", "F", "--born", "1852", "--born-place", "Лгота"]); // P0002
    await w.ok(["place", "add", "Lhotov", "--lat", "49.7", "--lon", "15.3"]); // L0001, the person's
    await w.ok(
      ["place", "identify", "H. Lhota", "--lat", "49.61", "--lon", "15.23", "--name", "Horní Lhota", "--alt", "Ober Lhota@de:-1945", "--jurisdiction", "parish:Lhotov:1784-", "--parent", "L0001", "--why", "fara Lhotov v matrikách; druhá Horní Lhota 200 km", "--source-title", "Místopis", "--source-url", "https://example.org/mistopis"],
      agent,
    ); // L0002
    await w.ok(["place", "unlocated", "Лгота", "--why", "zaniklá ves, poloha nedoložena", "--needs", "fara nebo okres u záznamu"], agent); // L0003
    const { Tree } = await import("../../src/core/tree.ts");
    const { exportGedcom } = await import("../../src/gedcom/export.ts");
    const tree = Tree.open(w.cwd, w.env);
    const t = exportGedcom(tree, { for: "strom", placeRecords: true }).text;
    assert.deepEqual(validateGedcom(t).filter((f) => f.level === "error"), []);
    assert.deepEqual(validateGedcom(t).filter((f) => /_STROM_(PLACE|JUR|IN|BY|AT|WHY|SRC|UNLOCATED|NEEDS)/.test(f.message)), [], "no warning of the new tags");
    // each PLAC that belongs to a record points to it: H. Lhota and Horní Lhota with its district; Лгота
    assert.match(t, /2 PLAC H\. Lhota\n3 MAP\n4 LATI N49\.61\n4 LONG E15\.23\n3 _STROM_PLACE @L0002@\n/);
    assert.match(t, /2 PLAC Horní Lhota, Lhotákova\n(?:[34] .*\n)*3 _STROM_PLACE @L0002@\n/u);
    assert.match(t, /2 PLAC Лгота\n3 _STROM_PLACE @L0003@\n/u);
    assert.doesNotMatch(t, /2 PLAC Lhotákov\n3 _STROM_PLACE/u, "a place no record bears: nothing");
    // the records: the one pointed to, its parent (pointed to by _STROM_IN), the one not located
    const rec = (id: string) => t.slice(t.indexOf(`0 @${id}@ _STROM_PLACE`)).split(/\n0 /)[0]!;
    assert.equal(
      rec("L0002"),
      [
        "0 @L0002@ _STROM_PLACE",
        "1 NAME Horní Lhota",
        "1 NAME H. Lhota",
        "2 TYPE form",
        "1 NAME Ober Lhota",
        "2 LANG de",
        "2 DATE TO 1945",
        "2 TYPE alt",
        "1 MAP",
        "2 LATI N49.61",
        "2 LONG E15.23",
        "1 _STROM_JUR parish Lhotov",
        "2 DATE FROM 1784",
        "1 _STROM_IN @L0001@",
        "1 _STROM_BY research",
        `1 _STROM_AT ${tree.get<import("../../src/core/model.ts").Place>("L0002")!.locating!.at.slice(0, 10)}`,
        "1 _STROM_WHY fara Lhotov v matrikách; druhá Horní Lhota 200 km",
        "1 _STROM_SRC Místopis",
        "2 WWW https://example.org/mistopis",
      ].join("\n"),
    );
    assert.match(rec("L0001"), /^0 @L0001@ _STROM_PLACE\n1 NAME Lhotov\n1 MAP\n2 LATI N49\.7\n2 LONG E15\.3\n1 _STROM_BY person\n/);
    assert.match(rec("L0003"), /1 NAME Лгота\n1 _STROM_BY research\n1 _STROM_AT .+\n1 _STROM_UNLOCATED zaniklá ves, poloha nedoložena\n2 _STROM_NEEDS fara nebo okres u záznamu$/u);
    assert.doesNotMatch(rec("L0003"), /\n1 MAP/, "not located: no MAP");
    // never without the gate, never in the standard file; strom export: the gate closed (not released)
    assert.doesNotMatch(exportGedcom(tree, { for: "strom" }).text, /_STROM_PLACE/);
    assert.doesNotMatch(exportGedcom(tree, { placeRecords: true }).text, /_STROM_PLACE/);
    await w.ok(["export", "gedcom", "--for", "strom", "--images-for", "none"]);
    assert.doesNotMatch(fs.readFileSync(path.join(w.cwd, "output", "tree-strom.ged"), "utf8"), /_STROM_PLACE/);
    // the app's file with them comes back unedited: no change, nothing of the records taken as an edit
    const ged = path.join(w.dir, "places.ged");
    fs.writeFileSync(ged, exportGedcom(tree, { for: "strom", placeRecords: true }).text);
    assert.deepEqual((await w.ok(["sync", ged, "--json"])).json.changes, []);
  } finally {
    w.cleanup();
  }
});
