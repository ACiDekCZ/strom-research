// Two windows of the Strom app on one state of the research (spec 170 K1.1, spec 030): what the person said of a house
// is weighed against the state the copy was given (_STROM_HEAD), as a person's facts are — window A renames the house
// and moves its point, window B (the same state given, the house untouched, a birth year changed) sends its copy
// after: the name and point of A stand, never set back by B. Each window its own tree of the app, and both one tree of
// the app (B's base is then A's send). Found by the check of 1205-170-dum (finding 1): "A0001 name …" set back.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { World, hasGit } from "../helpers.ts";
import { post } from "./sync.helpers.ts";
import { Tree } from "../../src/core/tree.ts";
import type { House } from "../../src/core/model.ts";
import { STROM_APP_BETA_URL } from "../../src/core/stromapp.ts";

const opts = { skip: !hasGit || process.platform === "win32", timeout: 240_000 };
const app = { Origin: "https://beta.stromapp.info" };

const ged = (lines: string[]) => [...lines, "0 TRLR", ""].join("\n");
const head0 = ["0 HEAD", "1 SOUR STROM", "2 VERS 3.40.0", "1 GEDC", "2 VERS 5.5.1", "1 CHAR UTF-8"];
// Kapradin Lhoták (*1820 Dolní Lhota no. 9, †1890 no. 16), his son Mlhoslav (*1848 no. 9, †1910 no. 16)
const people = [
  "0 @I1@ INDI", "1 NAME Kapradin /Lhoták/", "1 SEX M",
  "1 BIRT", "2 DATE 1820", "2 PLAC Dolní Lhota", "2 ADDR čp. 9", "1 DEAT", "2 DATE 1890", "2 PLAC Dolní Lhota", "2 ADDR čp. 16", "1 FAMS @F1@",
  "0 @I2@ INDI", "1 NAME Mlhoslav /Lhoták/", "1 SEX M",
  "1 BIRT", "2 DATE 1848", "2 PLAC Dolní Lhota", "2 ADDR čp. 9", "1 DEAT", "2 DATE 1910", "2 PLAC Dolní Lhota", "2 ADDR čp. 16", "1 FAMC @F1@",
  "0 @F1@ FAM", "1 HUSB @I1@", "1 CHIL @I2@",
];
// the person's name of no. 16 (with an emoji and a dash), joined to no. 9, their point of it
const houses = [
  "0 @H1@ _HOUSE", "1 PLAC Dolní Lhota", "1 _NUM čp. 16", "1 NAME U Lhotáků – mlýn 🏠", "1 _SAME @H2@",
  "1 _LOC", "2 LATI N49.5", "2 LONG E15.25", "2 _HOW manual", "1 _STROM_KEY dolni lhota|16",
  "0 @H2@ _HOUSE", "1 PLAC Dolní Lhota", "1 _NUM čp. 9", "1 _STROM_KEY dolni lhota|9",
];

/** No agent on this computer: the research mirrors what the app sends. */
function noAgent(w: World): void {
  w.env.PATH = [path.dirname(process.execPath), "/usr/bin", "/bin"].join(path.delimiter);
}

/** A window's copy as it sends it: the app's file (its HEAD's 1 SOUR STROM), its own tree of the app, its mark of the state. */
const window = (text: string, tree: string, sent: string) =>
  text.replace(/^1 SOUR STROM_RESEARCH\r?\n(?:2 .*\r?\n)*/mu, "1 SOUR STROM\n2 VERS 3.40.0\n").replace(/^(1 _STROM_HEAD .*\r?\n)/mu, `$11 _STROM_APP_TREE ${tree}\n1 _STROM_SENT ${sent}\n`);

const sixteen = (w: World) => Tree.open(w.cwd, w.env).list<House>("house").find((h) => !h.retracted && !h.town && (h.house === "čp. 16" || h.house === "16"))!;

for (const same of [false, true]) {
  const which = same ? "one tree of the app in both" : "each its own tree of the app";
  test(`two windows (${which}): B changed nothing of the house — A's name and point stand (finding 1)`, opts, async () => {
    const w = new World();
    await w.withTree("Lhotákovi");
    const file = path.join(w.dir, "app.ged");
    fs.writeFileSync(file, ged([...head0, ...people, ...houses]));
    await w.ok(["intake", file]);
    noAgent(w);
    const before = sixteen(w);
    assert.deepEqual({ name: before.name, nameBy: before.nameBy, lat: before.location?.lat }, { name: "U Lhotáků – mlýn 🏠", nameBy: "user", lat: 49.5 });
    // the copy both windows were given (an app that reads all the lines of spec 170: a beta copy)
    const out = path.join(w.dir, "given.ged");
    await w.ok(["export", "gedcom", "--living", "full", "--for", "strom", "--images-for", "none", "--out", out], { env: { STROM_APP_VERSION: "3.40.0", STROM_APP_URL: STROM_APP_BETA_URL } });
    const given = fs.readFileSync(out, "utf8");
    assert.match(given, /^1 NAME U Lhotáků – mlýn 🏠$/mu);
    assert.match(given, /^2 LATI N49\.5$/mu);
    const info = (await w.ok(["live", "start", "--json"])).json;
    try {
      // window A: the house renamed, its point moved
      const a = await post(`${info.url}/sync`, window(given.replace("1 NAME U Lhotáků – mlýn 🏠", "1 NAME Nový název ✨").replace("2 LATI N49.5", "2 LATI N49.75"), "treeA", "a1"), app);
      assert.equal(a.status, 200, a.body);
      const renamed = sixteen(w);
      assert.deepEqual({ name: renamed.name, lat: renamed.location?.lat }, { name: "Nový název ✨", lat: 49.75 });
      // window B: the same state given, the house as it was, Kapradin born a year later
      const b = await post(`${info.url}/sync`, window(given.replace("2 DATE 1820", "2 DATE 1821"), same ? "treeA" : "treeB", "b1"), app);
      assert.equal(b.status, 200, b.body);
      assert.doesNotMatch(b.body, /"kind":"house\./u, b.body);
      const after = sixteen(w);
      assert.deepEqual({ name: after.name, nameBy: after.nameBy, lat: after.location?.lat, same: after.same?.length }, { name: "Nový název ✨", nameBy: "user", lat: 49.75, same: 1 });
      // B's own edit is the person's still: the year came in
      const births = ((await w.ok(["person", "show", "P1", "--json"])).json.person.events as { kind: string; date?: string; retracted?: unknown }[]).filter((e) => e.kind === "BIRT" && !e.retracted);
      assert.ok(births.some((e) => e.date === "1821"), JSON.stringify(births));
      // a window that renames the house itself (from the state given) is still the person's word
      const c = await post(`${info.url}/sync`, window(given.replace("1 NAME U Lhotáků – mlýn 🏠", "1 NAME Lhotákovic"), same ? "treeA" : "treeC", "c1"), app);
      assert.equal(c.status, 200, c.body);
      assert.equal(sixteen(w).name, "Lhotákovic");
    } finally {
      await w.ok(["live", "stop"]);
    }
    w.cleanup();
  });
}
