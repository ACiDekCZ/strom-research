// An exhumation (spec 196 K5.1): an event of its own whose TYPE names one (the Strom app writes 1 EVEN + 2 TYPE in its
// language) is after a death by its nature — strom check says no after-death of it; another event of its own after the
// death ("Přenesení ostatků") still warns; "1 EVEN Exhumace" with no TYPE is an exhumation too (§F, as the app reads it). Taken in from
// a file, sent from the app and given back: the label unchanged. Made-up people (Lhoták, Lhota).

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { World, hasGit } from "../helpers.ts";

const opts = { skip: !hasGit };
const AGENT = { env: { CLAUDECODE: "1" } };
const BETA = "https://beta.stromapp.info/run/";
/** A write of the Strom app's through the bridge (the person's), from its beta copy. */
const APP = { STROM_FOR_APP: "1", STROM_APP_URL: BETA };
/** The export the beta of the app is given. */
const BETA_APP = { STROM_APP_URL: BETA, STROM_APP_VERSION: "3.26.0-beta.2" };

type Ev = { id: string; kind: string; label?: string; date?: string };

async function events(w: World, id: string): Promise<Ev[]> {
  return (await w.ok(["person", "show", id, "--json"])).json.person.events;
}

/** strom check's after-death warnings: the event of each. */
async function afterDeath(w: World): Promise<string[]> {
  return (await w.run(["check", "--json"], AGENT)).json.findings
    .filter((f: { code: string }) => f.code === "after-death")
    .map((f: { id: string }) => f.id)
    .sort();
}

/** The research's Strom file (as the app's beta is given it). */
async function exported(w: World): Promise<string> {
  const out = path.join(w.dir, `export-${Date.now()}.ged`);
  await w.ok(["export", "gedcom", "--living", "full", "--for", "strom", "--out", out], { env: BETA_APP });
  return fs.readFileSync(out, "utf8").replace(/\r\n?/g, "\n");
}

const byLabel = (evs: Ev[], label: string) => evs.find((e) => e.kind === "EVEN" && e.label === label);

test("an exhumation taken in from a file: kept as EVEN + TYPE, no after-death of it (nor of 1 EVEN Exhumace with no TYPE), given back unchanged; another event of its own still warns", opts, async () => {
  const w = new World();
  try {
    await w.withTree("Lhotákovi");
    const file = path.join(w.dir, "lhotakovi.ged");
    fs.writeFileSync(
      file,
      [
        "0 HEAD", "1 GEDC", "2 VERS 5.5.1", "1 CHAR UTF-8",
        "0 @I1@ INDI", "1 NAME Jan /Lhoták/", "1 SEX M", "1 DEAT", "2 DATE 1900",
        "1 EVEN", "2 TYPE Exhumace", "2 DATE 1925", "2 PLAC Lhota",
        "1 EVEN", "2 TYPE Přenesení ostatků", "2 DATE 1926",
        "0 @I2@ INDI", "1 NAME Petr /Lhoták/", "1 SEX M", "1 DEAT", "2 DATE 1901",
        "1 EVEN Exhumace", "2 DATE 1927",
        "0 TRLR", "",
      ].join("\n"),
    );
    await w.ok(["intake", file], AGENT);
    const jan = await events(w, "P0001");
    const exhumation = byLabel(jan, "Exhumace")!;
    assert.ok(exhumation && exhumation.date === "1925", JSON.stringify(jan));
    const moved = byLabel(jan, "Přenesení ostatků")!;
    const valueOnly = byLabel(await events(w, "P0002"), "Exhumace")!;
    assert.ok(valueOnly, "1 EVEN Exhumace with no TYPE keeps its value as the label");
    assert.deepEqual(await afterDeath(w), [moved.id], "neither exhumation is an after-death");
    const text = await exported(w);
    assert.match(text, /\n1 EVEN\n(?:[2-9] .*\n)*?2 TYPE Exhumace\n(?:[2-9] .*\n)*?2 DATE 1925\n/u);
    assert.match(text, /\n1 EVEN\n(?:[2-9] .*\n)*?2 TYPE Přenesení ostatků\n/u);
  } finally {
    w.cleanup();
  }
});

test("an exhumation the app sends (its language's label, decomposed as typed on a Mac): stored as EVEN + TYPE, no after-death, given back unchanged", opts, async () => {
  const w = new World();
  try {
    await w.withTree("Lhotákovi");
    await w.ok(["research", "new", "Předci Jana", "--new-person", "Jan /Lhoták/", "--sex", "M"]); // P1
    await w.ok(["event", "add", "P1", "DEAT", "--date", "1900", "--place", "Lhota"]);
    let text = await exported(w);
    const head = /^1 SOUR STROM_RESEARCH\n2 VERS .*\n2 NAME .*\n/m;
    assert.match(text, head);
    text = text.replace(head, "1 SOUR STROM\n2 VERS 3.26.0-beta.2\n2 NAME Strom\n");
    // the user added in the app: an exhumation (Czech UI) and a moving of the remains, both after the death
    const indi = /^0 @[^@]+@ INDI\n/m;
    assert.match(text, indi);
    text = text.replace(indi, (line) => `${line}1 EVEN\n2 TYPE ${"Exhumace".normalize("NFD")}\n2 DATE 1925\n1 EVEN\n2 TYPE Přenesení ostatků\n2 DATE 1926\n`);
    const file = path.join(w.dir, "z-aplikace.ged");
    fs.writeFileSync(file, text);
    await w.ok(["sync", file, "--apply"], { env: APP });
    const evs = await events(w, "P1");
    const exhumation = byLabel(evs, "Exhumace")!;
    assert.ok(exhumation && exhumation.date === "1925", JSON.stringify(evs));
    const moved = byLabel(evs, "Přenesení ostatků")!;
    assert.ok(moved, JSON.stringify(evs));
    assert.deepEqual(await afterDeath(w), [moved.id]);
    assert.match(await exported(w), /\n1 EVEN\n(?:[2-9] .*\n)*?2 TYPE Exhumace\n(?:[2-9] .*\n)*?2 DATE 1925\n/u);
  } finally {
    w.cleanup();
  }
});
