// strom find in groups by type (spec 165 U3): each record with the field it was found in, a group of more than five
// cut with its --type, --type of several types, a text in quotation marks found as written, the research's files said
// as a line to strom grep, --json with its old keys and the new ones (field, groups, files).

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { World, hasGit } from "../helpers.ts";
import { parseQuery } from "../../src/core/find.ts";

const opts = { skip: !hasGit };

async function world(): Promise<World> {
  const w = new World();
  await w.ready("world", async () => {
    await w.withTree();
    await w.ok(["research", "new", "Předci Josefa", "--new-person", "Josef /Lhoták/", "--sex", "M", "--born", "ABT 1885", "--born-place", "Lhota"]);
  });
  return w;
}

test("strom find: groups by type, the field found in, a group cut at five with its --type, the files to strom grep", opts, async () => {
  const w = await world();
  await w.ok(["event", "add", "P1", "OCCU", "--value", "mlynář v Lhotě"]);
  for (const given of ["Anna", "Marie", "Jan", "Václav", "Petr", "Karel"]) await w.ok(["person", "add", `${given} /Lhoták/`]);
  await w.ok(["note", "add", "P2", "Dcera mlynáře z Lhoty, " + "o jejím dětství se nedochovalo nic ".repeat(4) + "a víc o ní nevíme."]);
  await w.ok(["source", "add", "Matrika Lhota N 1880–1890", "--kind", "baptism", "--transcript", "Josephus Lhoták molitor (mlynář). Roku 1832 mlýn vyhořel."]);
  await w.ok(["story", "set", "P1", "--text", "Roku 1832 mlýn vyhořel a Josef ho během jediného léta postavil znovu.", "--fact", "E1"]);
  fs.mkdirSync(path.join(w.cwd, "notes"), { recursive: true });
  fs.writeFileSync(path.join(w.cwd, "notes", "mlyn.md"), "Mlynář Lhoták\nstížnost na vodní právo, 1838\nmlýn a mlynář\n");

  const r = (await w.ok(["find", "mlynar"])).out;
  assert.match(r, /^osoby · 2\n {2}P0001 +Josef Lhoták .* occupation: mlynář v Lhotě$/mu);
  assert.match(r, /^ {2}P0002 +Anna Lhoták .* note: Dcera mlynáře z Lhoty, .*…$/mu, "a long note cut with an ellipsis");
  assert.match(r, /^prameny · 1\n {2}S0001 +Matrika Lhota N 1880–1890 +transcript: Josephus Lhoták molitor/mu);
  assert.match(r, /^nalezeno: 3 · 2 druhy · také v souborech: 1 soubor: strom grep mlynar$/mu);
  // the people first, the groups in their fixed order
  assert.ok(r.indexOf("osoby ·") < r.indexOf("prameny ·"));

  // more than five: five shown, the rest through its type
  const many = (await w.ok(["find", "lhotak", "--no-files"])).out;
  assert.match(many, /^osoby · 7$/mu);
  assert.match(many, /^ {2}… dalších 2: strom find lhotak --type person$/mu);
  assert.equal((many.match(/^ {2}P\d{4} /gmu) ?? []).length, 5);
  assert.doesNotMatch(many, /také v souborech/u, "--no-files: the files not looked at");
  // one type: all of it; several: comma-separated or repeated, each group cut as before
  const people = (await w.ok(["find", "lhotak", "--type", "person"])).out;
  assert.equal((people.match(/^ {2}P\d{4} /gmu) ?? []).length, 7);
  assert.doesNotMatch(people, /dalších/u);
  const two = (await w.ok(["find", "lhotak", "--type", "person,source", "--no-files"])).out;
  assert.equal(two, (await w.ok(["find", "lhotak", "--type", "person", "--type", "source", "--no-files"])).out);
  assert.match(two, /^prameny · 1$/mu);
  assert.doesNotMatch(two, /^rodiny ·/mu);
  assert.match(two, /^nalezeno: 8 · 2 druhy$/mu);
  // the groups and the counts in the research's language (P5, win142b6); in English as before
  const en = (await w.ok(["find", "mlynar"], { env: { STROM_LANG: "en" } })).out;
  assert.match(en, /^person · 2$/mu);
  assert.match(en, /^3 found in 2 types · also in 1 file: strom grep mlynar$/mu);
  const bad = await w.run(["find", "lhotak", "--type", "person,people"]);
  assert.equal(bad.code, 2);
  assert.match(bad.err, /unknown type "people"[\s\S]*person, family, house/u);

  // --json: the old keys as they were, the new ones beside them
  const j = (await w.ok(["find", "mlynar", "--json"])).json;
  assert.equal(j.total, 3);
  assert.deepEqual(Object.keys(j.hits[0]).sort(), ["field", "id", "label", "snippet", "type"]);
  assert.deepEqual(j.groups, [
    { type: "person", total: 2 },
    { type: "source", total: 1 },
  ]);
  assert.deepEqual(j.files, { count: 1, lines: 2 });
  assert.equal(j.hits.find((h: { id: string }) => h.id === "P0001").field, "occupation");
  assert.equal((await w.ok(["find", "mlynar", "--json", "--no-files"])).json.files, undefined);

  // nothing in the records, the text in the files
  assert.equal((await w.ok(["find", "vodní právo"])).out.trim(), 'v záznamech nic · v souborech: 1 soubor: strom grep "vodní právo"');
  assert.equal((await w.ok(["find", "mlynarka"])).out.trim(), "nic nenalezeno: mlynarka");
  w.cleanup();
});

test("strom find: a text in quotation marks found as written in one field; several arguments each with its groups", opts, async () => {
  const w = await world();
  await w.ok(["source", "add", "Matrika Lhota N 1880–1890", "--kind", "baptism", "--transcript", "Roku 1832 mlýn vyhořel."]);
  await w.ok(["story", "set", "P1", "--text", "Roku 1832 mlýn  vyhořel a Josef ho postavil znovu.", "--fact", "E1"]);
  await w.ok(["note", "add", "P1", "vyhořel dům, mlýn zůstal"]);
  const ids = async (...q: string[]) => (await w.ok(["find", ...q, "--json", "--no-files"])).json.hits.map((h: { id: string }) => h.id).sort();
  assert.deepEqual(await ids('"mlýn vyhořel"'), ["P0001", "S0001"]);
  assert.deepEqual(await ids("„mlyn vyhorel“"), ["P0001", "S0001"], "Czech quotation marks, no accents");
  assert.deepEqual(await ids("“mlýn vyhořel”"), ["P0001", "S0001"]);
  assert.deepEqual(await ids('"mlýn vyho'), ["P0001", "S0001"], "an unclosed mark: to the end");
  assert.deepEqual(await ids('"vyhořel mlýn"'), [], "the words in another order are no text as written");
  assert.deepEqual(await ids("vyhořel mlýn"), ["P0001", "S0001"], "without the marks: all the words, in any order");
  assert.deepEqual(await ids('"dům, mlýn" josef'), ["P0001"], "a text and a word in one record");
  const p = (await w.ok(["find", '"mlýn vyhořel"', "--no-files", "--type", "person"])).out;
  assert.match(p, /^ {2}P0001 +Josef Lhoták .* story: Roku 1832 mlýn {1,2}vyhořel/mu, "the field with the text, not the first with a word");

  // several arguments: each its own groups and count, the rest said
  const r = (await w.ok(["find", '"mlýn vyhořel"', "lhota", "nikde", "--no-files"])).out;
  assert.match(r, /^"mlýn vyhořel"\nosoby · 1\n {2}P0001 [^\n]*\nprameny · 1\n {2}S0001 [^\n]*\nnalezeno: 2 · 2 druhy\nlhota\n/mu);
  assert.match(r, /^nic nenalezeno: nikde$/mu);
  const j = (await w.ok(["find", '"mlýn vyhořel"', "lhota", "nikde", "--json", "--no-files"])).json;
  assert.deepEqual(j.missing, ["nikde"]);
  assert.deepEqual(j.queries[0], { query: '"mlýn vyhořel"', total: 2, groups: [{ type: "person", total: 1 }, { type: "source", total: 1 }] });
  assert.equal(j.hits[0].query, '"mlýn vyhořel"');
  w.cleanup();
});

test("strom find: decomposed input, any script, a person's whole name as one text", opts, async () => {
  const w = await world();
  await w.ok(["person", "add", "Иван /Мельник/"]);
  const ids = async (q: string) => (await w.ok(["find", q, "--json", "--no-files"])).json.hits.map((h: { id: string }) => h.id);
  assert.deepEqual(await ids("Josef Lhoták".normalize("NFD")), ["P0001"]);
  assert.deepEqual(await ids('"Josef Lhoták"'.normalize("NFD")), ["P0001"]);
  assert.deepEqual(await ids("мельник"), ["P0002"]);
  assert.deepEqual(await ids('"иван мельник"'), ["P0002"]);
  assert.deepEqual(await ids('"josef lhotak"'), ["P0001"]);
  const r = (await w.ok(["find", "мельник", "--no-files"])).out;
  assert.match(r, /^ {2}P0002 +Иван Мельник +name: Иван Мельник$/mu);
  w.cleanup();
});

test("parseQuery: words, texts in quotation marks of any language, an unclosed mark, the text for strom grep", () => {
  assert.deepEqual(parseQuery('mlynar "čp. 12" Lhota'), { query: 'mlynar "čp. 12" Lhota', words: ["mlynar", "lhota"], phrases: ["cp. 12"], plain: 'mlynar čp. 12 Lhota' });
  assert.deepEqual(parseQuery("„Dolní Lhota“").phrases, ["dolni lhota"]);
  assert.deepEqual(parseQuery("“Dolní  Lhota”").phrases, ["dolni lhota"]);
  assert.deepEqual(parseQuery('"Dolní Lho').phrases, ["dolni lho"]);
  assert.deepEqual(parseQuery('""').phrases, []);
  assert.deepEqual(parseQuery("Lhóta").words, ["lhota"]);
});
