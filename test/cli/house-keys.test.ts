// The key of a house is the app's (1219): its municipality is the whole place of its facts ("Itálie, Barolo|1"), never
// its first part alone — two municipalities of one state and one number are two houses, as in the Strom app. The key an
// older strom gave ("italie|1", "lhota|16" of "Lhota, okres Horní") is still taken for the house (keys: strom house show,
// the bridge's /houses/<key>, a file of the app); a record an older strom made keeps every fact it held (said, split only
// on the person's word); the file for the app writes the new key. Synthetic data only (made-up names).

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { World, hasGit } from "../helpers.ts";
import { Tree } from "../../src/core/tree.ts";
import { addHouse, houseByRef, houseRows, listRow } from "../../src/core/houses.ts";
import { houseRowKey } from "../../src/core/streets.ts";
import { STROM_APP_URL } from "../../src/core/stromapp.ts";
import { appModule } from "../strom-app-src.ts";
import { owners } from "../../src/core/participants.ts";
import type { House, Place } from "../../src/core/model.ts";

const opts = { skip: !hasGit, timeout: 240_000 };
const open = (w: World) => Tree.open(w.cwd, w.env);

/**
 * The Lhotáks abroad: Barolo and Alba both "Itálie, <municipality>" no. 1, a place record of Itálie (L0001) the first
 * parts named; Lhota (L0002) no. 16 written "Lhota, okres Horní" twice and "Lhota" once; Лхота after its state.
 */
async function abroad(w: World) {
  await w.withTree("Lhotákovi");
  await w.ok(["place", "add", "Itálie", "--kind", "country"]); // L0001
  await w.ok(["place", "add", "Lhota", "--kind", "village"]); // L0002
  const person = async (name: string) => (await w.ok(["person", "add", name, "--json"])).json.person.id as string;
  const kapradin = await person("Kapradin /Lhoták/");
  const mlhoslav = await person("Mlhoslav /Lhoták/");
  const ozubec = await person("Ozubec /Lhoták/");
  const fact = async (who: string, kind: string, date: string, place: string, house: string) =>
    (await w.ok(["event", "add", who, kind, "--date", date, "--place", place, "--house", house, "--json"])).json.event.id as string;
  await fact(kapradin, "BIRT", "1850", "Itálie, Barolo", "1");
  await fact(mlhoslav, "BIRT", "1852", "Itálie, Alba".normalize("NFD"), "čp. 1");
  await fact(ozubec, "BIRT", "1801", "Lhota, okres Horní", "16");
  await fact(ozubec, "DEAT", "1870", "Lhota, okres Horní", "16");
  await fact(kapradin, "RESI", "1880", "Lhota", "16");
  await fact(mlhoslav, "RESI", "1890", "Россия, Лхота", "5");
  return { kapradin, mlhoslav, ozubec };
}

/** Records as an older strom made them (one operation, one commit): its key the first part of the place. */
function oldRecords(w: World, of: { place: string; house: string }[]): string[] {
  const tree = open(w);
  return tree.withTreeLock(() => {
    const ids = of.map((x) => addHouse(tree, tree.get<Place>(x.place)!, x.house, { name: `U ${x.house}`, nameBy: "user" }).id);
    tree.commit("Houses as an older strom made them");
    return ids;
  });
}

test("the key of a house is the whole place of its facts, as the app's: two municipalities of one state are two houses (1219)", opts, async () => {
  const w = new World();
  try {
    const p = await abroad(w);
    const rows = (await w.ok(["house", "list", "--json"])).json.houses as { key: string; keys?: string[]; persons: number }[];
    const by = Object.fromEntries(rows.map((r) => [r.key, r]));
    assert.deepEqual(Object.keys(by).sort(), ["italie alba|1", "italie barolo|1", "lhota okres horni|16", "россия лхота|5"], JSON.stringify(rows));
    // one place record, two forms of it: one house, its key the form most written, the other form's and the old key taken too
    assert.deepEqual(by["lhota okres horni|16"]!.keys?.sort(), ["lhota|16"]);
    assert.equal(by["lhota okres horni|16"]!.persons, 2);
    assert.deepEqual(by["italie barolo|1"]!.keys, ["italie|1"]);
    assert.equal(by["россия лхота|5"]!.key, houseRowKey("Россия, Лхота", "5"));
    // as the app computes it (its own code, where its sources are here): every fact's house one of the rows
    const app = await appModule<{ houseOfFact: (f: { place?: string; house?: string }, ctx: unknown) => { town: string; house: string } | null; houseIdOf: (t: string, h: string) => string }>("houses.ts");
    if (app) {
      const ctx = { known: () => undefined, offer: () => false };
      const ids = new Set<string>();
      for (const o of owners(open(w))) for (const e of o.events) {
        const h = app.houseOfFact({ place: e.place, house: e.house }, ctx);
        if (h) ids.add(app.houseIdOf(h.town, h.house));
      }
      for (const id of ids) assert.ok(rows.some((r) => r.key === id || r.keys?.includes(id)), `${id} of the app`);
      assert.ok(ids.has("italie barolo|1") && ids.has("italie alba|1"));
    }
    // the old key: of one house its row, of two the question which (never a guess)
    const old = await w.ok(["house", "show", "Lhota|16", "--json"]);
    assert.equal(old.json.house.key, "lhota okres horni|16");
    assert.deepEqual(old.json.house.persons.sort(), [p.kapradin, p.ozubec].sort());
    const two = await w.run(["house", "show", "Itálie|1", "--json"]);
    assert.equal(two.json.code, "house.ambiguous", JSON.stringify(two.json));
    assert.match(two.json.hint, /italie barolo\|1/u);
    assert.equal((await w.ok(["house", "show", "Itálie, Alba|čp. 1".normalize("NFD"), "--json"])).json.house.persons[0], p.mlhoslav);
    // the bridge's /houses/<key>: the same function, the row's keys with it
    const tree = open(w);
    const all = houseRows(tree);
    assert.equal(houseByRef(tree, "lhota|16", all).key, "lhota okres horni|16");
    assert.deepEqual(listRow(houseByRef(tree, "lhota okres horni|16", all), {}).keys, ["lhota|16"]);
  } finally {
    w.cleanup();
  }
});

test("a record an older strom made keeps every fact it held; its old key finds it; the file for the app writes the new key (1219)", opts, async () => {
  const w = new World();
  try {
    const p = await abroad(w);
    // as an older strom made them: Itálie no. 1 (both Barolo and Alba were "italie|1"), Lhota no. 16
    const [italie, lhota] = oldRecords(w, [
      { place: "L0001", house: "1" },
      { place: "L0002", house: "16" },
    ]);
    const before = open(w).list<House>("house").map((h) => JSON.stringify(h));
    const rows = (await w.ok(["house", "list", "--json"])).json.houses as { id?: string; key: string; keys?: string[]; persons: number }[];
    // nothing torn off: the record of Itálie still holds both, the other house of the old key stays with it
    const it = rows.find((r) => r.id === italie)!;
    assert.equal(it.persons, 2, JSON.stringify(rows));
    assert.ok(!rows.some((r) => !r.id && r.key.startsWith("italie")), "no house of Itálie apart from its record");
    assert.ok(it.keys?.includes("italie|1"));
    const shown = await w.ok(["house", "show", italie!, "--json"]);
    // its own place record (Itálie) names neither municipality: both held by its old key, both said
    assert.deepEqual(shown.json.house.joined.sort(), ["italie alba|1", "italie barolo|1"]);
    assert.deepEqual(shown.json.house.persons.sort(), [p.kapradin, p.mlhoslav].sort());
    const text = (await w.ok(["house", "show", italie!], { env: { STROM_LANG: "en" } })).out;
    assert.match(text, /^Held with it, of another place \(split only on request\)\n {2}italie (alba|barolo)\|1$/mu, text);
    assert.match((await w.ok(["house", "show", italie!], { env: { STROM_LANG: "cs" } })).out, /Drženo s ním, jiné místo/u);
    // the record of Lhota: its facts, its new key, its old key finds it
    const lh = rows.find((r) => r.id === lhota)!;
    assert.equal(lh.key, "lhota okres horni|16");
    assert.equal((await w.ok(["house", "show", "lhota|16", "--json"])).json.house.id, lhota);
    // reading changed nothing
    assert.deepEqual(open(w).list<House>("house").map((h) => JSON.stringify(h)), before);

    // the file for the app: the whole place, the new key (the app's id of the house)
    const out = path.join(w.dir, "for-app.ged");
    await w.ok(["export", "gedcom", "--living", "full", "--for", "strom", "--images-for", "none", "--out", out], { env: { STROM_APP_VERSION: "3.33.0", STROM_APP_URL } });
    const ged = fs.readFileSync(out, "utf8");
    assert.match(ged, /^1 PLAC Lhota, okres Horní\n1 _NUM 16\n(?:.*\n)*?1 _STROM_KEY lhota okres horni\|16$/mu, ged);
    assert.doesNotMatch(ged, /_STROM_KEY lhota\|16$/mu);
    // a record that holds more houses: its place and its key of one of them (the app's id of the same house)
    assert.match(ged, /^1 PLAC Itálie, Alba\n1 _NUM 1\n(?:.*\n)*?1 _STROM_KEY italie alba\|1$/mu, ged);
    // a file of the app with the old key (written before): the same house, nothing new made — the file for the app as an
    // app wrote it back, its house of Lhota as an older strom gave it and renamed by the person
    const app = path.join(w.dir, "app.ged");
    const oldGed = ged.replace("1 PLAC Lhota, okres Horní\n1 _NUM 16\n1 NAME U 16\n", "1 PLAC Lhota\n1 _NUM 16\n1 NAME Na Kopci\n")
      .replace("_STROM_KEY lhota okres horni|16", "_STROM_KEY lhota|16")
      .replace(/^1 SOUR .*$/mu, "1 SOUR STROM\n2 VERS 3.40.0");
    assert.notEqual(oldGed, ged);
    assert.match(oldGed, /_STROM_KEY lhota\|16$/mu);
    fs.writeFileSync(app, oldGed);
    const sync = (await w.ok(["sync", app, "--json"])).json;
    const changes = (sync.changes as { kind: string; action: string; house?: { id?: string; key?: string } }[]).filter((c) => c.kind.startsWith("house."));
    assert.deepEqual(changes.map((c) => `${c.kind}:${c.action}`), ["house.name:user"], JSON.stringify(sync.changes));
    assert.equal(changes[0]!.house?.id ?? lhota, lhota, JSON.stringify(changes[0]));
  } finally {
    w.cleanup();
  }
});
