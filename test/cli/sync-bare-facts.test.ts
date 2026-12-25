// strom sync (1130): what the Strom app cannot carry back is no edit of the user's — an unedited tree comes back with no
// change. A fact of nothing (no date, place, value or source the app is given — a residence or a birth the research
// knows only that it was, its sources the sync's own, which the app is never given) the app leaves out of what it sends;
// a graduation it keeps as education; a couple's residence with a value it keeps with the value in its note. None of it
// is "no longer in it" nor a new fact, and the research keeps every such fact as it is.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { World } from "../helpers.ts";
import { Tree } from "../../src/core/tree.ts";
import type { Family, Person } from "../../src/core/model.ts";
import { opts } from "./sync.helpers.ts";

/** The Strom app's version the research was told of (it reads the facts' status, a couple's residence). */
const APP = "3.34.0";

/**
 * Lhotákovi: Vojtěch's residence and birth known only to have been (no date, no place, no source), Ludmila's dated, a
 * graduation of Ondřej's, a residence of Vojtěch's and Ludmila's couple with a value.
 */
async function lhotakovi(): Promise<{ w: World; ged: string }> {
  const w = new World();
  const { ged } = await w.ready("lhotakovi", async () => {
    await w.withTree("Lhotákovi");
    await w.ok(["lang", "cs"]);
    await w.ok(["config", "set", "strom.version", APP]);
    await w.ok(["source", "add", "Soupis obyvatel Lhoty 1871", "--kind", "census"]); // S1
    await w.ok(["person", "add", "Vojtěch /Lhoták/", "--sex", "M"]); // P1
    await w.ok(["event", "add", "P1", "RESI"]); // a fact of nothing: a lead
    await w.ok(["event", "add", "P1", "BIRT"]);
    await w.ok(["person", "add", "Ludmila /Lhotáková/", "--sex", "F"]); // P2
    await w.ok(["event", "add", "P2", "RESI", "--date", "1871", "--place", "Lhota", "--cite", "S1"]);
    await w.ok(["event", "add", "P2", "BIRT", "--date", "1850", "--place", "Lhota"]);
    await w.ok(["person", "add", "Ondřej /Lhoták/", "--sex", "M"]); // P3
    await w.ok(["event", "add", "P3", "GRAD", "--date", "1890", "--place", "Lhota", "--cite", "S1"]);
    await w.ok(["event", "add", "P3", "EDUC", "--date", "1880", "--place", "Lhota"]); // an education of the app's own kind beside it
    await w.ok(["family", "add", "--partner", "P1", "--partner", "P2"]); // F1
    await w.ok(["event", "add", "F1", "RESI", "--value", "Lhota čp. 12", "--date", "1875", "--cite", "S1"]);
    const ged = path.join(w.dir, "strom.ged");
    await w.ok(["export", "gedcom", "--living", "full", "--for", "strom", "--images-for", "none", "--out", ged]);
    return { ged };
  });
  return { w, ged };
}

/** Each of a record's facts of this tag (its lines up to the next of level 1). */
const facts = (rec: string, tag: string) => rec.match(new RegExp(`^1 ${tag}\\b.*\\r?\\n(?:[2-9] .*\\r?\\n)*`, "gm")) ?? [];

/**
 * The file as the Strom app sends it back unedited: its own HEAD, a fact with nothing it keeps (no DATE, PLAC, value or
 * SOUR) left out, a graduation sent as education — as the app's parser and exporter do (checked against the app 3.34).
 */
function asApp(t: string): string {
  const recs = t.split(/(?=^0 )/m).map((r) => {
    let out = r;
    for (const tag of ["RESI", "BIRT"])
      for (const f of facts(r, tag)) if (!/^(?:1 \S+ (?!Y\r?$)\S|2 (?:DATE|PLAC|SOUR|NOTE) )/m.test(f)) out = out.replace(f, "");
    return out.replace(/^1 GRAD\b/m, "1 EDUC");
  });
  const head = /^1 SOUR STROM_RESEARCH\r?\n2 VERS .*\r?\n2 NAME .*\r?\n/m;
  assert.match(t, head);
  return recs.join("").replace(head, `1 SOUR STROM\n2 VERS ${APP}\n2 NAME Strom\n`);
}

test("a fact of nothing the app leaves out, a graduation it sends as education, a couple's residence's value in its note: no change, nothing lost", opts, async () => {
  const { w, ged } = await lhotakovi();
  try {
    const t = fs.readFileSync(ged, "utf8");
    const app = asApp(t);
    const p1 = app.split(/(?=^0 )/m).find((r) => /^1 REFN P0001\r?$/m.test(r))!;
    assert.deepEqual([facts(p1, "RESI").length, facts(p1, "BIRT").length], [0, 0], "the app sends no fact of nothing");
    assert.match(app, /^1 EDUC\r?\n(?:[2-9] .*\r?\n)*2 DATE 1890/m, "the graduation as education");
    assert.match(app, /^1 RESI\r?\n(?:[2-9] .*\r?\n)*2 NOTE Lhota čp\. 12/m, "the couple's residence, its value in the note");
    const file = path.join(w.dir, "z-aplikace.ged");
    fs.writeFileSync(file, app);
    const r = await w.ok(["sync", file, "--json"]);
    assert.deepEqual(r.json.changes, [], JSON.stringify(r.json.changes));
    // written: nothing comes of it, nothing taken away
    await w.ok(["sync", file, "--apply", "--json"]);
    const tree = Tree.open(w.cwd, w.env);
    const kinds = (id: string) => tree.get<Person>(id)!.events.filter((e) => !e.retracted).map((e) => e.kind).sort();
    assert.deepEqual(kinds("P0001"), ["BIRT", "RESI"], "the facts of nothing kept");
    assert.deepEqual(kinds("P0003"), ["EDUC", "GRAD"], "no education added beside the graduation");
    assert.equal(tree.get<Family>("F0001")!.events.find((e) => e.kind === "RESI")?.note, undefined, "no note of its value written");
  } finally {
    w.cleanup();
  }
});

test("a fact the app was given and the user deleted is still no longer in it; a fact of nothing the app was given with a source is too", opts, async () => {
  const { w } = await lhotakovi();
  try {
    await w.ok(["event", "add", "P0003", "RESI", "--cite", "S0001"]); // nothing but its source: the app keeps it
    await w.ok(["event", "add", "P0002", "RESI", "--date", "1880", "--place", "Lhota"]); // kept: the file's people carry residences
    const g2 = path.join(w.dir, "strom2.ged");
    await w.ok(["export", "gedcom", "--living", "full", "--for", "strom", "--images-for", "none", "--out", g2]);
    const recs = asApp(fs.readFileSync(g2, "utf8")).split(/(?=^0 )/m);
    const i3 = recs.findIndex((r) => /^1 REFN P0003\r?$/m.test(r));
    const i2 = recs.findIndex((r) => /^1 REFN P0002\r?$/m.test(r));
    // the user deleted Ondřej's residence (of nothing but its source) and Ludmila's dated one
    for (const i of [i2, i3]) for (const f of facts(recs[i]!, "RESI")) if (i === i3 || /2 DATE 1871/.test(f)) recs[i] = recs[i]!.replace(f, "");
    const file = path.join(w.dir, "z-aplikace.ged");
    fs.writeFileSync(file, recs.join(""));
    const r = await w.ok(["sync", file, "--json"]);
    const gone = (r.json.changes as { kind: string; person?: string; was?: { kind: string } }[]).filter((c) => c.kind === "fact.gone").map((c) => `${c.person} ${c.was?.kind}`).sort();
    assert.deepEqual(gone, ["P0002 RESI", "P0003 RESI"], JSON.stringify(r.json.changes));
  } finally {
    w.cleanup();
  }
});

test("a fact of nothing the app keeps (a death, a burial known only to have been) the user deleted is no longer in it", opts, async () => {
  const { w } = await lhotakovi();
  try {
    await w.ok(["event", "add", "P0001", "DEAT"]); // the app keeps it: DEAT Y
    await w.ok(["event", "add", "P0001", "BURI"]); // the app keeps it: an event of its own
    await w.ok(["event", "add", "P0002", "DEAT", "--date", "1910", "--place", "Lhota"]); // kept: the file's people carry deaths
    await w.ok(["event", "add", "P0002", "BURI", "--date", "1910", "--place", "Lhota"]); // and burials
    const g2 = path.join(w.dir, "strom2.ged");
    await w.ok(["export", "gedcom", "--living", "full", "--for", "strom", "--images-for", "none", "--out", g2]);
    const recs = asApp(fs.readFileSync(g2, "utf8")).split(/(?=^0 )/m);
    const i1 = recs.findIndex((r) => /^1 REFN P0001\r?$/m.test(r));
    assert.equal(facts(recs[i1]!, "DEAT").length, 1, "the app sends the death of nothing");
    assert.equal(facts(recs[i1]!, "BURI").length, 1, "the app sends the burial of nothing");
    // the user deleted both in the app
    for (const tag of ["DEAT", "BURI"]) for (const f of facts(recs[i1]!, tag)) recs[i1] = recs[i1]!.replace(f, "");
    const file = path.join(w.dir, "z-aplikace.ged");
    fs.writeFileSync(file, recs.join(""));
    const r = await w.ok(["sync", file, "--json"]);
    const gone = (r.json.changes as { kind: string; person?: string; was?: { kind: string } }[]).filter((c) => c.kind === "fact.gone").map((c) => `${c.person} ${c.was?.kind}`).sort();
    assert.deepEqual(gone, ["P0001 BURI", "P0001 DEAT"], JSON.stringify(r.json.changes));
  } finally {
    w.cleanup();
  }
});
