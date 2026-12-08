// What the person said of a house in the Strom app, there and back (spec 170 K1.1, P2; the app's
// ZADANI_VYZKUM_dum-house.md §4): the first takeover of the app's tree writes the person's name, numbers and joins
// (a municipality's place record made where the research had none), strom sync keeps doing it, the file for the app
// gives back the person's word alone as its `_HOUSE` (the app's own reader reads the same back), the lines of spec 170
// (_NOTSAME, _LOC, _HIDE_LOC, _REVEAL) are taken now and given back only to an app that reads them, a person's brief
// names the houses they lived in.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { World, hasGit } from "../helpers.ts";
import { Tree } from "../../src/core/tree.ts";
import type { House, Place } from "../../src/core/model.ts";
import { validateRecord } from "../../src/core/validate.ts";
import { exportGedcom } from "../../src/gedcom/export.ts";
import { parseGedcomText, type GedNode } from "../../src/gedcom/parse.ts";
import { gedHouses, jsonHouses, type SHouse } from "../../src/core/housesync.ts";
import { appModule, appSrc } from "../strom-app-src.ts";
import { STROM_APP_BETA_URL, STROM_APP_URL } from "../../src/core/stromapp.ts";

const opts = { skip: !hasGit, timeout: 240_000 };
const AGENT = { env: { CLAUDECODE: "1" } };
const PERSON = { env: { STROM_FOR_APP: "1" } };

const ged = (lines: string[]) => [...lines, "0 TRLR", ""].join("\n");
const head0 = ["0 HEAD", "1 SOUR STROM", "2 VERS 3.40.0", "1 GEDC", "2 VERS 5.5.1", "1 CHAR UTF-8"];
// Kapradin Lhoták (*1820 Dolní Lhota no. 9, †1890 no. 16), his son Mlhoslav (*1848 no. 9, †1910 no. 16): one house
// renumbered about 1860; Ostrožka Lhotecká of Horní Lhota no. 3, a house nobody said a word of
const people = [
  "0 @I1@ INDI", "1 NAME Kapradin /Lhoták/", "1 SEX M",
  "1 BIRT", "2 DATE 1820", "2 PLAC Dolní Lhota", "2 ADDR čp. 9", "1 DEAT", "2 DATE 1890", "2 PLAC Dolní Lhota", "2 ADDR čp. 16", "1 FAMS @F1@",
  "0 @I2@ INDI", "1 NAME Mlhoslav /Lhoták/", "1 SEX M",
  "1 BIRT", "2 DATE 1848", "2 PLAC Dolní Lhota", "2 ADDR čp. 9", "1 DEAT", "2 DATE 1910", "2 PLAC Dolní Lhota", "2 ADDR čp. 16", "1 FAMC @F1@",
  "0 @I3@ INDI", "1 NAME Ostrožka /Lhotecká/", "1 SEX F", "1 BIRT", "2 DATE 1870", "2 PLAC Horní Lhota", "2 ADDR čp. 3",
  "0 @F1@ FAM", "1 HUSB @I1@", "1 CHIL @I2@",
];
/** The same people come back from the app: the research's IDs on them (intake made them P0001…P0003). */
const peopleBack = people.flatMap((l) => {
  const m = /^0 @I(\d)@ INDI$/u.exec(l);
  return m ? [l, `1 REFN P000${m[1]}`, "2 TYPE strom-research"] : [l];
});
/** The app's records of the two houses (its gedcomHouseRecords, §1 of the task): the name, the join, the years. */
const houses = (name: string | null = "U Lhotáků", more: string[] = []) => [
  "0 @H1@ _HOUSE", "1 PLAC Dolní Lhota", "1 _NUM čp. 16", "2 DATE FROM 1890 TO 1910", ...(name ? [`1 NAME ${name}`] : []), "1 _SAME @H2@", ...more, "1 _STROM_KEY dolni lhota|16",
  "0 @H2@ _HOUSE", "1 PLAC Dolní Lhota", "1 _NUM čp. 9", "2 DATE FROM 1820 TO 1848", "1 _STROM_KEY dolni lhota|9",
];

const open = (w: World) => Tree.open(w.cwd, w.env);
const live = (w: World) => open(w).list<House>("house").filter((h) => !h.retracted && !h.town);
const byNumber = (w: World, n: string) => live(w).find((h) => h.house === `čp. ${n}` || h.house === n);

/** The `_HOUSE` records of a file, as the lines of each. */
function houseRecords(text: string): GedNode[] {
  return parseGedcomText(text).records.filter((r) => r.tag === "_HOUSE");
}

interface AppHouses {
  openHouseRecord(xref: string): unknown;
  readHouseRecordLine(rec: unknown, level: number, tag: string, value: string): void;
  housesFromRecords(records: unknown[]): Record<string, unknown> | undefined;
}

/** What the Strom app's own reader takes of a file's `_HOUSE` records (its StromData.houses). */
function appReads(app: AppHouses, text: string): Record<string, unknown> | undefined {
  const recs = houseRecords(text).map((r) => {
    const rec = app.openHouseRecord(r.xref!);
    for (const c of r.children) {
      app.readHouseRecordLine(rec, 1, c.tag, c.value);
      for (const d of c.children) app.readHouseRecordLine(rec, 2, d.tag, d.value);
    }
    return rec;
  });
  return app.housesFromRecords(recs);
}

/** The research with the app's tree taken over (strom intake of its GEDCOM): its ID. */
async function takeover(w: World, extra: string[] = houses()): Promise<string> {
  await w.withTree("Lhotákovi");
  const file = path.join(w.dir, "Lhotákovi.ged");
  fs.writeFileSync(file, ged([...head0, ...people, ...extra]));
  await w.ok(["intake", file]);
  return JSON.parse(fs.readFileSync(path.join(w.cwd, "strom.json"), "utf8")).id as string;
}

/** The file for the app (strom export gedcom --for strom), the app of this version: the production app (stromapp.info), or another copy. */
async function forApp(w: World, version: string, url = STROM_APP_URL): Promise<string> {
  const out = path.join(w.dir, `for-app-${version}.ged`);
  await w.ok(["export", "gedcom", "--living", "full", "--for", "strom", "--images-for", "none", "--out", out], { env: { STROM_APP_VERSION: version, STROM_APP_URL: url } });
  return fs.readFileSync(out, "utf8");
}

test("the first takeover writes the person's houses, the file for the app gives the same back (criteria 1, 3, 5)", opts, async () => {
  const w = new World();
  await takeover(w);
  const sixteen = byNumber(w, "16")!;
  const nine = byNumber(w, "9")!;
  assert.ok(sixteen && nine, JSON.stringify(live(w)));
  assert.deepEqual({ name: sixteen.name, nameBy: sixteen.nameBy, same: sixteen.same }, { name: "U Lhotáků", nameBy: "user", same: [nine.id] });
  assert.deepEqual(nine.same, [sixteen.id]);
  assert.equal(nine.name, undefined);
  assert.deepEqual(
    [...sixteen.numbers, ...nine.numbers].map((n) => ({ number: n.number, from: n.from, to: n.to, origin: n.origin })),
    [
      { number: "čp. 16", from: "1890", to: "1910", origin: "user" },
      { number: "čp. 9", from: "1820", to: "1848", origin: "user" },
    ],
  );
  // the municipality's record made of the form its facts write (nothing located); none for Horní Lhota nobody spoke of
  const places = open(w).list<Place>("place").filter((p) => !p.retracted);
  assert.deepEqual(places.map((p) => [p.names[0]!.name, !!p.coords]), [["Dolní Lhota", false]]);
  assert.equal(sixteen.place, places[0]!.id);
  for (const h of live(w)) assert.deepEqual(validateRecord(h), [], h.id);
  assert.equal(live(w).length, 2, "a house nobody said a word of has no record");
  // the text of house show says who named it and what it is joined with, as its --json (finding 3 of 1205-170-dum)
  const shownText = (await w.ok(["house", "show", sixteen.id], { env: { STROM_LANG: "en" } })).out;
  assert.match(shownText, /„U Lhotáků“ \(named by the person\)/u, shownText);
  assert.match(shownText, new RegExp(`^Joined by the person \\(the same house\\)\\n  ${nine.id} dolni lhota\\|9$`, "mu"), shownText);

  // the research names a house itself (an agent): never in the file for the app
  await w.ok(["place", "add", "Horní Lhota", "--kind", "village"]);
  await w.ok(["house", "add", "name", "Horní Lhota", "3", "--name", "Na Návsi"], AGENT);
  const three = byNumber(w, "3")!;
  assert.deepEqual({ name: three.name, nameBy: three.nameBy }, { name: "Na Návsi", nameBy: "research" });

  // the file for an app that reads its houses: the two records, as the app wrote them
  const text = await forApp(w, "3.33.0");
  const recs = houseRecords(text);
  assert.equal(recs.length, 2, text);
  const lines = (r: GedNode) => r.children.flatMap((c) => [`1 ${c.tag} ${c.value}`, ...c.children.map((d) => `2 ${d.tag} ${d.value}`)]);
  assert.deepEqual(lines(recs[0]!), ["1 PLAC Dolní Lhota", "1 _NUM čp. 16", "2 DATE FROM 1890 TO 1910", "1 NAME U Lhotáků", "1 _SAME @H2@", "1 _STROM_KEY dolni lhota|16"]);
  assert.deepEqual(lines(recs[1]!), ["1 PLAC Dolní Lhota", "1 _NUM čp. 9", "2 DATE FROM 1820 TO 1848", "1 _STROM_KEY dolni lhota|9"]);
  assert.doesNotMatch(text, /Na Návsi/u, "the research's own name stays the research's");
  // _SAME a pointer on the raw line, as the app writes it — never the text "@@H2@@" (finding 2 of 1205-170-dum)
  assert.match(text, /^1 _SAME @H2@$/mu);
  assert.doesNotMatch(text, /@@H\d+@@/u);
  // read back by the research: nothing to change
  const back = path.join(w.dir, "back.ged");
  fs.writeFileSync(back, text);
  const changes = (await w.ok(["sync", back, "--json"])).json.changes as { kind: string }[];
  assert.deepEqual(changes.filter((c) => c.kind.startsWith("house.")), [], JSON.stringify(changes));

  // the app's own reader: the same as the app sent
  const app = await appModule<AppHouses>("ged-houses.ts");
  if (app) assert.deepEqual(appReads(app, text), appReads(app, ged([...head0, ...houses()])));
  if (app) assert.deepEqual(appReads(app, text), { "dolni lhota|16": { name: "U Lhotáků", merged: ["dolni lhota|9"] } });

  // an older app (before APP_READS_HOUSES), a file for other programs: none
  assert.doesNotMatch(await forApp(w, "3.32.0"), /_HOUSE/u);
  const standard = path.join(w.dir, "standard.ged");
  await w.ok(["export", "gedcom", "--living", "full", "--for", "standard", "--out", standard]);
  assert.doesNotMatch(fs.readFileSync(standard, "utf8"), /_HOUSE/u);
  w.cleanup();
});

test("strom sync: the person's new name over theirs and the research's; a file without the name keeps it (criteria 2, 4)", opts, async () => {
  const w = new World();
  const id = await takeover(w);
  // the file back from the app: the research's people (their REFN), the houses as the app keeps them
  const body = (houseLines: string[]) => ged([...head0, `1 _STROM_TREE ${id}`, ...peopleBack, ...houseLines]);
  const renamed = path.join(w.dir, "renamed.ged");
  fs.writeFileSync(renamed, body(houses("Lhotákovic")));
  await w.ok(["sync", renamed, "--apply"], PERSON);
  assert.deepEqual({ name: byNumber(w, "16")!.name, nameBy: byNumber(w, "16")!.nameBy }, { name: "Lhotákovic", nameBy: "user" });

  // the research's name of a source never over the person's: refused, and nothing of it in the file
  const said = await w.run(["house", "add", "name", byNumber(w, "16")!.id, "--name", "Pod Lipou"], AGENT);
  assert.notEqual(said.code, 0, said.out);
  assert.equal(byNumber(w, "16")!.name, "Lhotákovic");
  // an agent's sync with another name: the person's stays
  const other = path.join(w.dir, "other.ged");
  fs.writeFileSync(other, body(houses("Pod Lipou")));
  await w.ok(["sync", other, "--apply"], AGENT);
  assert.deepEqual({ name: byNumber(w, "16")!.name, nameBy: byNumber(w, "16")!.nameBy }, { name: "Lhotákovic", nameBy: "user" });
  assert.match(await forApp(w, "3.33.0"), /^1 NAME Lhotákovic$/mu);
  assert.doesNotMatch(await forApp(w, "3.33.0"), /Pod Lipou/u);

  // a file without the house's name (the app's privacy mode leaves it out): the name stays, nothing to change
  const noName = path.join(w.dir, "noname.ged");
  fs.writeFileSync(noName, body(houses(null)));
  const changes = (await w.ok(["sync", noName, "--json"])).json.changes as { kind: string }[];
  assert.deepEqual(changes.filter((c) => c.kind.startsWith("house.")), []);
  await w.ok(["sync", noName, "--apply"], PERSON);
  assert.equal(byNumber(w, "16")!.name, "Lhotákovic");
  w.cleanup();
});

test("the lines of spec 170: told apart, the person's point, left out, shown — taken and given back unchanged (criterion 6)", opts, async () => {
  const w = new World();
  const id = await takeover(w);
  const more = ["1 _NOTSAME dolni lhota|9", "1 _LOC", "2 LATI N49.5", "2 LONG E15.25", "2 _HOW manual", "1 _HIDE_LOC Y", "1 _REVEAL E3", "1 _REVEAL E7"];
  // the person told no. 16 and no. 9 apart: the join undone, both ways
  const file = path.join(w.dir, "apart.ged");
  fs.writeFileSync(file, ged([...head0, `1 _STROM_TREE ${id}`, ...peopleBack, ...houses("U Lhotáků", more).filter((l) => l !== "1 _SAME @H2@")]));
  const shown = (await w.ok(["sync", file, "--json"])).json.changes as { kind: string; action: string }[];
  assert.deepEqual(shown.filter((c) => c.kind.startsWith("house.")).map((c) => `${c.kind}:${c.action}`).sort(), ["house.hideLocation:add", "house.location:user", "house.notSame:add", "house.reveal:add"]);
  const r = (await w.ok(["sync", file, "--apply", "--json"], PERSON)).json;
  const sixteen = byNumber(w, "16")!;
  const nine = byNumber(w, "9")!;
  const apartText = (await w.ok(["house", "show", sixteen.id], { env: { STROM_LANG: "en" } })).out;
  assert.match(apartText, new RegExp(`^Told apart by the person \\(another house\\)\\n  ${nine.id} dolni lhota\\|9$`, "mu"), apartText);
  assert.doesNotMatch(apartText, /Joined by the person/u, apartText);
  assert.deepEqual({ same: sixteen.same, notSameAs: sixteen.notSameAs }, { same: undefined, notSameAs: [nine.id] });
  assert.deepEqual({ same: nine.same, notSameAs: nine.notSameAs }, { same: undefined, notSameAs: [sixteen.id] });
  const l = sixteen.location!;
  assert.deepEqual({ lat: l.lat, lon: l.lon, origin: l.origin, confirmed: !!l.confirmed }, { lat: 49.5, lon: 15.25, origin: "user", confirmed: true });
  assert.equal(sixteen.hideLocation, true);
  assert.deepEqual(sixteen.reveal, ["E3", "E7"]);
  for (const h of live(w)) assert.deepEqual(validateRecord(h), [], h.id);
  // the same file again: nothing
  const again = (await w.ok(["sync", file, "--json"])).json.changes as { kind: string }[];
  assert.deepEqual(again.filter((c) => c.kind.startsWith("house.")), [], JSON.stringify(again));
  // a renumbering to the house the person told apart: never proposed again
  const refused = await w.run(["house", "add", "number", sixteen.id, "--number", "čp. 9", "--proposed", "--text", "the same family"], AGENT);
  assert.notEqual(refused.code, 0, refused.out);

  // given back to an app that reads the lines (APP_READS_HOUSE_MORE): as they came; to a production app before its 3.37.0 none
  const t = open(w);
  const given = exportGedcom(t, { for: "strom", houses: { more: true } }).text;
  const [h16] = houseRecords(given);
  assert.deepEqual(
    h16!.children.flatMap((c) => [`1 ${c.tag} ${c.value}`.trim(), ...c.children.map((d) => `2 ${d.tag} ${d.value}`)]),
    ["1 PLAC Dolní Lhota", "1 _NUM čp. 16", "2 DATE FROM 1890 TO 1910", "1 NAME U Lhotáků", ...more, "1 _STROM_KEY dolni lhota|16"],
  );
  assert.equal(houseRecords(given).length, 2, "the house told apart: its own record (its key for _NOTSAME)");
  const read = gedHouses(parseGedcomText(given).records)!;
  const came = gedHouses(parseGedcomText(ged([...head0, ...houses("U Lhotáků", more)])).records)!;
  const of = (m: Map<string, SHouse>, key: string) => {
    const h = [...m.values()].find((x) => x.key === key)!;
    return { notSame: h.notSame, loc: h.loc, hideLoc: h.hideLoc, reveal: h.reveal };
  };
  assert.deepEqual(of(read, "dolni lhota|16"), of(came, "dolni lhota|16"));
  assert.doesNotMatch(await forApp(w, "3.36.0"), /_NOTSAME|_LOC|_HIDE_LOC|_REVEAL/u);
  assert.match(await forApp(w, "3.37.0"), /^1 _NOTSAME dolni lhota\|9$/mu, "production from its 3.37.0");
  assert.match(await forApp(w, "3.37.0-beta.2", STROM_APP_BETA_URL), /^1 _NOTSAME dolni lhota\|9$/mu, "a beta copy from 3.37.0-beta.2");
  assert.doesNotMatch(await forApp(w, "3.37.0-beta.1", STROM_APP_BETA_URL), /_NOTSAME/u);
  assert.doesNotMatch(exportGedcom(t, { for: "strom", houses: { more: false } }).text, /_NOTSAME|_LOC|_HIDE_LOC|_REVEAL/u);
  // a file that leaves the lines out takes nothing away
  const bare = path.join(w.dir, "bare.ged");
  fs.writeFileSync(bare, ged([...head0, `1 _STROM_TREE ${id}`, ...peopleBack, ...houses("U Lhotáků").filter((l) => l !== "1 _SAME @H2@")]));
  await w.ok(["sync", bare, "--apply"], PERSON);
  assert.deepEqual({ apart: byNumber(w, "16")!.notSameAs, hide: byNumber(w, "16")!.hideLocation, reveal: byNumber(w, "16")!.reveal, lat: byNumber(w, "16")!.location?.lat }, { apart: [nine.id], hide: true, reveal: ["E3", "E7"], lat: 49.5 });

  // undone: joined again, the marks and the point taken off
  await w.ok(["sync", "undo", r.input]);
  const undone = byNumber(w, "16")!;
  assert.deepEqual({ same: undone.same, notSameAs: undone.notSameAs, location: undone.location, hide: undone.hideLocation, reveal: undone.reveal }, { same: [nine.id], notSameAs: undefined, location: undefined, hide: undefined, reveal: undefined });
  assert.deepEqual(byNumber(w, "9")!.same, [undone.id]);
  w.cleanup();
});

test("the app's JSON: its houses taken over as its GEDCOM's (intake), read by strom sync the same way", opts, async () => {
  const json = {
    "dolni lhota|16": { name: "U Lhotáků", merged: ["dolni lhota|9"], split: ["dolni lhota|61"], location: { lat: 49.5, lng: 15.25, how: "confirmed" }, hideLocation: true, revealInOutputs: ["E3"] },
    "bad key": { name: "x" },
  };
  const read = jsonHouses(json)!;
  assert.deepEqual([...read.keys()], ["dolni lhota|16", "dolni lhota|9"]);
  assert.deepEqual(
    { ...read.get("dolni lhota|16")!, numbers: undefined },
    { xref: "dolni lhota|16", town: "", numbers: undefined, name: "U Lhotáků", same: ["dolni lhota|9"], key: "dolni lhota|16", notSame: ["dolni lhota|61"], loc: { lat: 49.5, lon: 15.25, how: "confirmed" }, hideLoc: true, reveal: ["E3"] },
  );
  assert.equal(jsonHouses(undefined), undefined);
  assert.equal(jsonHouses([]), undefined);

  const w = new World();
  await w.withTree("Lhotákovi");
  const file = path.join(w.dir, "Lhotákovi.json");
  const person = (id: string, first: string, birth: string, birthHouse: string, death: string, deathHouse: string) => ({
    id, firstName: first, lastName: "Lhoták", gender: "male",
    birthDate: birth, birthPlace: "Dolní Lhota", birthAddress: birthHouse, deathDate: death, deathPlace: "Dolní Lhota", deathAddress: deathHouse,
  });
  fs.writeFileSync(
    file,
    JSON.stringify({
      version: 28,
      persons: { a1: person("a1", "Kapradin", "1820", "čp. 9", "1890", "čp. 16"), a2: person("a2", "Mlhoslav", "1848", "čp. 9", "1910", "čp. 16") },
      partnerships: {},
      houses: json,
    }),
  );
  await w.ok(["intake", file]);
  const sixteen = byNumber(w, "16")!;
  const nine = byNumber(w, "9")!;
  assert.deepEqual({ name: sixteen.name, nameBy: sixteen.nameBy, same: sixteen.same, hide: sixteen.hideLocation, reveal: sixteen.reveal }, { name: "U Lhotáků", nameBy: "user", same: [nine.id], hide: true, reveal: ["E3"] });
  // a point the person confirmed that the research never gave: theirs, given back as confirmed
  assert.deepEqual({ lat: sixteen.location?.lat, lon: sixteen.location?.lon, origin: sixteen.location?.origin, confirmedPoint: sixteen.location?.confirmedPoint }, { lat: 49.5, lon: 15.25, origin: "user", confirmedPoint: true });
  assert.match(exportGedcom(open(w), { for: "strom", houses: { more: true } }).text, /^2 _HOW confirmed$/mu);
  w.cleanup();
});

test("a person's brief names the houses they lived in, with the person's word and the command (criterion 7, P2)", opts, async () => {
  const w = new World();
  await takeover(w);
  await w.ok(["task", "add", "Úmrtí Kapradina", "--level", "link", "--where", "matrika Dolní Lhota", "--why", "rodiče", "--done-when", "zápis", "--about", "P0001"]);
  const brief = (await w.ok(["brief", "T0001"])).out.normalize("NFC");
  const sixteen = byNumber(w, "16")!;
  assert.match(brief, new RegExp(`house ${sixteen.id}: Dolní Lhota 16 "U Lhotáků" 1890(?:–1910)? \\(named by the person; the same house as ${byNumber(w, "9")!.id} \\(the person's\\)[^)]*\\) — strom house show ${sixteen.id}`, "u"), brief);
  assert.match(brief, /strom house add event\|holder\|resident <A…> … --source S…/u);
  w.cleanup();
});

test("a long name or municipality cut into CONC lines comes back whole: emoji, combining marks, CJK at the cut (criterion 8)", opts, async () => {
  const w = new World();
  await takeover(w);
  const t = open(w);
  const sixteen = byNumber(w, "16")!;
  const cuts = ["👨‍👩‍👧", "é", "漢字", "🇨🇿", "x"];
  // a name of at most 200 characters is longer than a line of 255 bytes in UTF-8: the cut falls inside the marks
  for (let pad = 104; pad < 126; pad += 3)
    for (const c of cuts) {
      const name = `${"ž".repeat(pad)}${c.repeat(4)} Lhotáků`.normalize("NFC");
      t.put({ ...t.get<House>(sixteen.id)!, name, nameBy: "user" }, { op: "house.set", targets: [sixteen.id], summary: "a long name" });
      const text = exportGedcom(t, { for: "strom", houses: { more: true } }).text;
      for (const line of text.split("\n")) assert.ok(Buffer.byteLength(line) <= 255, line);
      const back = gedHouses(parseGedcomText(text).records)!;
      assert.equal([...back.values()].find((h) => h.key === "dolni lhota|16")!.name, name, `${pad} ${c}`);
      if (appSrc()) {
        const app = await appModule<AppHouses>("ged-houses.ts");
        const got = appReads(app!, text) as Record<string, { name?: string }>;
        assert.ok(got["dolni lhota|16"]?.name && name.startsWith(got["dolni lhota|16"].name), `the app reads it whole (up to its limit): ${pad} ${c}`);
      }
    }
  w.cleanup();
});
