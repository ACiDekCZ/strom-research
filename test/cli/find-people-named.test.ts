// strom find and the people so named (1204, spec 165 U3 after a test with a real agent): with --type person every
// namesake shows, those so named in any of their names (a variant too) before those with the name only in their text
// (a story, a note); without --type only the order inside the people's group changes; the bridge's GET /find keeps
// its order; the agent's brief looks a name up with --type person. Made-up names only (Lhoták, Lhota).

import { test } from "node:test";
import assert from "node:assert/strict";
import { World, hasGit } from "../helpers.ts";
import { Tree } from "../../src/core/tree.ts";
import { findForApp, findIndex, findRecords, matchQuery, FIND_ORDER } from "../../src/core/find.ts";

const opts = { skip: !hasGit, timeout: 240_000 };

const GIVEN = ["Anna", "Marie", "Jan", "Václav", "Petr", "Karel", "Žofie", "Ludmila", "Jiří", "Tomáš", "Božena", "František", "Růžena"];

test("strom find --type person: every namesake, a variant before the name only in a story; without --type only the people's order changes", opts, async () => {
  const w = new World();
  try {
    await w.withTree();
    await w.ok(["research", "new", "Předci Josefa", "--new-person", "Josef /Lhoták/", "--sex", "M", "--born", "ABT 1885", "--born-place", "Lhota"]);
    // first in the files: a person with the name only in a story, one only in a note, one with it only as a variant
    await w.ok(["person", "add", "Marie /Dvořáková/"]); // P0002
    await w.ok(["event", "add", "P2", "BIRT", "--date", "1890", "--place", "Lhota"]);
    const ev = (await w.ok(["person", "show", "P2", "--json"])).json;
    const birth = (ev.events ?? ev.person?.events ?? []).find((e: { kind: string }) => e.kind === "BIRT").id;
    await w.ok(["story", "set", "P2", "--text", "Za kmotra jí šel soused Lhoták, obuvník ve Lhotě č. 3.", "--fact", birth]);
    await w.ok(["person", "add", "Karel /Svoboda/"]); // P0003
    await w.ok(["note", "add", "P3", "Učil se u mistra Lhotáka."]);
    await w.ok(["person", "add", "Johann /Lhotak/".normalize("NFD")]); // P0004: the name without its accent
    await w.ok(["person", "add", "Josef /Lhotka/"]); // P0005
    await w.ok(["name", "add", "P5", "Josef /Lhoták/".normalize("NFD")]); // a variant only
    for (const given of GIVEN) await w.ok(["person", "add", `${given} /Lhoták/`]); // P0006–P0018
    await w.ok(["source", "add", "Matrika Lhota N 1880–1890", "--kind", "baptism", "--transcript", "Josephus Lhoták molitor."]);

    const named = ["P0001", "P0004", ...GIVEN.map((_, i) => `P${String(i + 6).padStart(4, "0")}`)];
    const people = (await w.ok(["find", "Lhoták", "--type", "person", "--no-files"])).out;
    const ids = (people.match(/^ {2}(P\d{4}) /gmu) ?? []).map((l) => l.trim());
    assert.equal(ids.length, 18, people);
    // the people so named (their main name, file order), then the variant, then those with it only in their text
    assert.deepEqual(ids.slice(0, 15), named);
    assert.equal(ids[15], "P0005");
    assert.match(people, /^ {2}P0005 +Josef Lhotka +name: Josef Lhoták/mu);
    assert.deepEqual(ids.slice(16).sort(), ["P0002", "P0003"]);
    assert.match(people, /^ {2}P0002 .* story: /mu);
    assert.match(people, /^ {2}P0003 .* note: /mu);
    // the same through any script and accent: a name typed decomposed, without accents
    assert.equal((await w.ok(["find", "Lhoták".normalize("NFD"), "--type", "person", "--no-files"])).out, people);
    assert.equal((await w.ok(["find", "lhotak", "--type", "person", "--no-files"])).out, people);

    // without --type: five people as before (now the namesakes), the rest through --type, the other groups untouched
    const all = (await w.ok(["find", "Lhoták", "--no-files"])).out;
    assert.match(all, /^osoby · 18$/mu);
    assert.deepEqual((all.match(/^ {2}(P\d{4}) /gmu) ?? []).map((l) => l.trim()), named.slice(0, 5));
    assert.match(all, /^ {2}… dalších 13: strom find Lhoták --type person$/mu);
    assert.match(all, /^prameny · 1\n {2}S0001 +Matrika Lhota N 1880–1890 +transcript: Josephus Lhoták molitor\.$/mu);

    // only the order of the people changes: every other record keeps its place, the people are the same ones;
    // the bridge's GET /find keeps the order of the search itself
    const tree = Tree.open(w.cwd, w.env);
    for (const q of ["Lhoták", "lhota", "Josef Lhoták"]) {
      const before = matchQuery(findIndex(tree), q, FIND_ORDER).map((m) => m.entry);
      const after = findRecords(tree, [q]).hits;
      assert.equal(after.length, before.length, q);
      before.forEach((e, i) => {
        if (e.type !== "person") assert.equal(after[i]!.id, e.id, `${q}: ${e.id} keeps its place`);
        else assert.equal(after[i]!.type, "person", `${q}: a person's place stays a person's`);
      });
      assert.deepEqual(after.filter((h) => h.type === "person").map((h) => h.id).sort(), before.filter((e) => e.type === "person").map((e) => e.id).sort());
      const app = findForApp(tree, { q, types: [...FIND_ORDER], limit: 50 }).hits.filter((h) => h.type === "person").map((h) => h.id);
      assert.deepEqual(app, before.filter((e) => e.type === "person").map((e) => e.id), `${q}: GET /find as it was`);
    }
  } finally {
    w.cleanup();
  }
});
