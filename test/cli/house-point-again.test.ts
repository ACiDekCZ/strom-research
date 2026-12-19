// 1219 (prod-339-144 N1): a house the person placed on the map in the Strom app (its `_HOUSE` with `_LOC`, nothing
// else said of it) comes back in the file for the app, and the same file sent again changes nothing.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { World, hasGit } from "../helpers.ts";
import { parseGedcomText } from "../../src/gedcom/parse.ts";

const opts = { skip: !hasGit, timeout: 240_000 };
const PERSON = { env: { STROM_FOR_APP: "1", STROM_APP_VERSION: "3.39.0" } };
const ged = (lines: string[]) => [...lines, "0 TRLR", ""].join("\n");
const head0 = ["0 HEAD", "1 SOUR STROM", "2 VERS 3.39.0", "1 GEDC", "2 VERS 5.5.1", "1 CHAR UTF-8"];
const people = [
  "0 @I1@ INDI", "1 NAME Kapradin /Lhoták/", "1 SEX M", "1 BIRT", "2 DATE 1820", "2 PLAC Dolní Lhota", "2 ADDR čp. 12",
];
const peopleBack = people.flatMap((l) => (l === "0 @I1@ INDI" ? [l, "1 REFN P0001", "2 TYPE strom-research"] : [l]));
const placed = ["0 @H1@ _HOUSE", "1 PLAC Dolní Lhota", "1 _NUM čp. 12", "1 _LOC", "2 LATI N49.51", "2 LONG E15.21", "2 _HOW manual", "1 _STROM_KEY dolni lhota|12"];

const SCRIPT = { env: { STROM_APP_VERSION: "3.39.0" } };
const houseRecs = (text: string) => parseGedcomText(text).records.filter((r) => r.tag === "_HOUSE");
const changesOf = async (w: World, file: string, how: { env: Record<string, string> }) => (await w.ok(["sync", file, "--json"], how)).json.changes as { kind: string }[];
/** The file for the app (its version 3.39.0). */
async function forApp(w: World): Promise<string> {
  const out = path.join(w.dir, "for-app.ged");
  await w.ok(["export", "gedcom", "--living", "full", "--for", "strom", "--images-for", "none", "--out", out], PERSON);
  return fs.readFileSync(out, "utf8");
}
/** What the app sends back: the file it was given, with the houses it keeps (its keepHouses) — the point it was never given back too. */
function keptBack(given: string, houses = placed): string {
  const tied = given.split("\n").filter((l) => /^1 _STROM_(TREE|HEAD) /u.test(l));
  assert.equal(tied.length, 2, "the file says its research and the state it stands on");
  const body = given.slice(given.indexOf("\n0 @"));
  return [...head0, ...tied].join("\n") + body.replace(/^0 TRLR\s*$/mu, [...houses, "0 TRLR"].join("\n"));
}

test("a house placed on the map in the app, taken by a sync not the person's (a script, an agent): the research's point the same, sent again nothing changes (1219, prod-339-144 N1)", opts, async () => {
  const w = new World();
  try {
    await w.withTree("Lhotákovi");
    const first = path.join(w.dir, "Lhotákovi.ged");
    fs.writeFileSync(first, ged([...head0, ...people]));
    await w.ok(["intake", first]);
    const id = JSON.parse(fs.readFileSync(path.join(w.cwd, "strom.json"), "utf8")).id as string;
    // a sync of a script (no terminal, not the app's bridge): the point written as the research's
    const send = path.join(w.dir, "placed.ged");
    fs.writeFileSync(send, ged([...head0, `1 _STROM_TREE ${id}`, ...peopleBack, ...placed]));
    const r1 = (await w.ok(["sync", send, "--apply", "--json"], SCRIPT)).json;
    assert.deepEqual((r1.changes as { kind: string }[]).filter((c) => c.kind.startsWith("house.")).map((c) => c.kind), ["house.location"], JSON.stringify(r1.changes));
    const house = (await w.ok(["house", "show", "A1", "--json"])).json;
    assert.deepEqual([house.house.location.lat, house.house.location.origin], [49.51, "research"], JSON.stringify(house.house.location));
    // the research's own point is never the person's word: the file for the app leaves it out, the app keeps its own
    const given = await forApp(w);
    assert.equal(houseRecs(given).length, 0, given);
    const back = path.join(w.dir, "back.ged");
    fs.writeFileSync(back, keptBack(given));
    // sent again (each send of the app): nothing to change — before, one change every time
    assert.deepEqual(await changesOf(w, back, SCRIPT), []);
    assert.deepEqual(await changesOf(w, send, SCRIPT), []);
    // the person's send: their word on the point, once; given back from then on, nothing more
    const mine = (await w.ok(["sync", back, "--apply", "--json"], PERSON)).json.changes as { kind: string }[];
    assert.deepEqual(mine.map((c) => c.kind), ["house.location"], JSON.stringify(mine));
    const now = await forApp(w);
    assert.equal(houseRecs(now).length, 1, now);
    assert.match(now, /^2 LATI N49\.51$/mu);
    fs.writeFileSync(back, keptBack(now, []));
    assert.deepEqual(await changesOf(w, back, PERSON), []);
  } finally {
    w.cleanup();
  }
});

test("a house placed on the map in the app by the person: given back in the file for the app, sent again nothing changes (1219, prod-339-144 N1)", opts, async () => {
  const w = new World();
  try {
    await w.withTree("Lhotákovi");
    const first = path.join(w.dir, "Lhotákovi.ged");
    fs.writeFileSync(first, ged([...head0, ...people]));
    await w.ok(["intake", first]);
    const id = JSON.parse(fs.readFileSync(path.join(w.cwd, "strom.json"), "utf8")).id as string;
    // the person places the house on the map: sent
    const send = path.join(w.dir, "placed.ged");
    fs.writeFileSync(send, ged([...head0, `1 _STROM_TREE ${id}`, ...peopleBack, ...placed]));
    const r1 = (await w.ok(["sync", send, "--apply", "--json"], PERSON)).json;
    assert.deepEqual((r1.changes as { kind: string }[]).filter((c) => c.kind.startsWith("house.")).map((c) => c.kind), ["house.location"], JSON.stringify(r1.changes));
    // the file for the app gives it back
    const out = path.join(w.dir, "for-app.ged");
    await w.ok(["export", "gedcom", "--living", "full", "--for", "strom", "--images-for", "none", "--out", out], PERSON);
    const text = fs.readFileSync(out, "utf8");
    const recs = parseGedcomText(text).records.filter((r) => r.tag === "_HOUSE");
    assert.equal(recs.length, 1, text);
    // sent again as it came back (the app keeps its houses): nothing to change
    const again = (await w.ok(["sync", send, "--json"], PERSON)).json.changes as { kind: string; text?: string }[];
    assert.deepEqual(again, [], JSON.stringify(again));
    fs.writeFileSync(send, text);
    const back = (await w.ok(["sync", send, "--json"], PERSON)).json.changes as { kind: string }[];
    assert.deepEqual(back, [], JSON.stringify(back));
  } finally {
    w.cleanup();
  }
});
