// strom query over a tree in memory (audit 16. 12., points 5–7): a year within a span FROM–TO finds it, BET … AND
// reaching beyond the years asked is found as only maybe; the ancestors are all there are, however many generations
// (each once — a shared ancestor, a loop of mistaken links); a count without the relations, sources and order is the
// same count as the full rows. Made-up people (Lhoták, Lhota).

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { dateInYears } from "../../src/core/gdate.ts";
import { findFacts, findStories, groupRows, kinSet, type FactQuery } from "../../src/core/query.ts";
import type { AnyRecord, Event, Family, Person, Source, Status } from "../../src/core/model.ts";
import type { Tree } from "../../src/core/tree.ts";

const AT = "2026-12-01T10:00:00.000Z";
const root = fs.mkdtempSync(path.join(os.tmpdir(), "strom-query-years-"));
process.on("exit", () => fs.rmSync(root, { recursive: true, force: true }));

/** As much of a tree as strom query reads: its records, its language, a folder with no list of occupations. */
function fakeTree(records: AnyRecord[]): Tree {
  const byId = new Map(records.map((r) => [r.id, r]));
  return { lang: "cs", version: 1, root, list: (type: string) => records.filter((r) => r.type === type), get: (id: string) => byId.get(id) } as unknown as Tree;
}

let ev = 0;
const fact = (kind: string, date: string | undefined, o: { status?: Status; cite?: string[]; place?: string; retracted?: boolean; value?: string } = {}): Event =>
  ({
    id: `E${String(++ev).padStart(4, "0")}`,
    kind,
    ...(date ? { date } : {}),
    ...(o.place ? { place: o.place } : {}),
    ...(o.value ? { value: o.value } : {}),
    status: o.status ?? "probable",
    citations: (o.cite ?? []).map((source) => ({ source })),
    ...(o.retracted ? { retracted: { at: AT, reason: "misread" } } : {}),
  }) as Event;
const person = (id: string, given: string, events: Event[] = [], extra: Partial<Person> = {}): Person =>
  ({ id, type: "person", created: AT, updated: AT, names: [{ given, surname: "Lhoták" }], sex: "M", events, notes: [], ...extra }) as Person;
const family = (id: string, partners: string[], children: string[], events: Event[] = []): Family =>
  ({ id, type: "family", created: AT, updated: AT, partners, children: children.map((person) => ({ person, relation: "birth" })), events, notes: [] }) as Family;
const pid = (n: number) => `P${String(n).padStart(4, "0")}`;

/** A direct line of n people: P0001 the person, P0002 the father, … each the child of the next. */
function line(n: number, events: (i: number) => Event[] = () => []): AnyRecord[] {
  const out: AnyRecord[] = [];
  for (let i = 1; i <= n; i++) out.push(person(pid(i), `Jan${i}`, events(i)));
  for (let i = 1; i < n; i++) out.push(family(`F${String(i).padStart(4, "0")}`, [pid(i + 1)], [pid(i)]));
  return out;
}

const q = (o: Partial<FactQuery> = {}): FactQuery => ({ of: "P0001", kin: "all", ...o });

test("a date within the years: a year it names, a span FROM–TO meeting them, BET … AND within them; reaching beyond them only maybe; a one-sided date by its year", () => {
  const span = "FROM 1900 TO 1910";
  // before, on the edges, inside, after
  assert.equal(dateInYears(span, 1899, 1899), undefined);
  assert.equal(dateInYears(span, 1900, 1900), "certain");
  assert.equal(dateInYears(span, 1905, 1905), "certain");
  assert.equal(dateInYears(span, 1910, 1910), "certain");
  assert.equal(dateInYears(span, 1911, 1911), undefined);
  assert.equal(dateInYears(span, 1890, 1899), undefined);
  assert.equal(dateInYears(span, 1895, 1902), "certain");
  assert.equal(dateInYears(span, 1911, 1920), undefined);
  assert.equal(dateInYears("FROM MAR 1900 TO 12 JUN 1910", 1905, 1905), "certain", "months and days");
  assert.equal(dateInYears("FROM 1910 TO 1900", 1905, 1905), "certain", "the later end first");
  assert.equal(dateInYears("from 1900 to 1910", 1905, 1905), "certain", "as typed in lower case");
  const bet = "BET 1900 AND 1910";
  assert.equal(dateInYears(bet, 1899, 1899), undefined);
  assert.equal(dateInYears(bet, 1900, 1900), "possible");
  assert.equal(dateInYears(bet, 1905, 1905), "possible");
  assert.equal(dateInYears(bet, 1910, 1910), "possible");
  assert.equal(dateInYears(bet, 1900, 1910), "certain", "within the years whole");
  assert.equal(dateInYears(bet, 1890, 1920), "certain");
  assert.equal(dateInYears(bet, 1911, 1920), undefined);
  // a one-sided date: only the year it names (how far it reaches is not said)
  for (const d of ["FROM 1900", "TO 1900", "BEF 1900", "AFT 1900", "ABT 1900"]) {
    assert.equal(dateInYears(d, 1900, 1900), "certain", d);
    assert.equal(dateInYears(d, 1905, 1905), undefined, d);
    assert.equal(dateInYears(d, 1895, 1895), undefined, d);
  }
  // a plain date, a date it cannot read as a span (a phrase): the years it names
  assert.equal(dateInYears("24 JUN 1905", 1905, 1905), "certain");
  assert.equal(dateInYears("1905", 1900, 1910), "certain");
  assert.equal(dateInYears("BET ABT 1900 AND 1910", 1910, 1910), "certain");
  assert.equal(dateInYears("", 1905, 1905), undefined);
});

test("a residence FROM 1900 TO 1910 of 51 people: a year inside finds all 51, as the edges do — in the rows, the count and the people of a story query (audit 5)", () => {
  const records: AnyRecord[] = [];
  for (let i = 1; i <= 51; i++)
    records.push(person(pid(i), `Jan${i}`, [fact("RESI", "FROM 1900 TO 1910", { place: "Lhota" })], i === 7 ? { story: { status: "final", text: "Žil ve mlýně v Lhotě.", facts: [], at: AT, by: "user" } } : {}));
  const tree = fakeTree(records);
  const count = (from: number, to = from) => {
    const full = findFacts(tree, q({ years: { from, to } }));
    const lean = findFacts(tree, q({ years: { from, to } }), { detail: false });
    assert.equal(lean.rows.length, full.rows.length, `${from}-${to}`);
    assert.equal(lean.people, full.people);
    assert.equal(full.possible, 0, "a span lived through: certain");
    return full.rows.length;
  };
  assert.equal(count(1899), 0);
  assert.equal(count(1900), 51);
  assert.equal(count(1905), 51);
  assert.equal(count(1910), 51);
  assert.equal(count(1911), 0);
  assert.equal(count(1890, 1899), 0);
  assert.equal(count(1903, 1907), 51);
  assert.equal(count(1911, 1950), 0);
  // the people of a story query: those with a fact in the years
  assert.deepEqual(
    findStories(tree, q({ years: { from: 1905, to: 1905 } }), ["mlýn"]).rows.map((r) => r.person.id),
    ["P0007"],
  );
  assert.deepEqual(findStories(tree, q({ years: { from: 1911, to: 1911 } }), ["mlýn"]).rows, []);
});

test("BET … AND reaching beyond the years: found, marked only maybe and counted so; within them whole: certain; nothing found before is lost (audit 5)", () => {
  const tree = fakeTree([
    person("P0001", "Jan", [fact("BIRT", "BET 1900 AND 1910"), fact("BAPM", "1905"), fact("RESI", "FROM 1900"), fact("DEAT", "BEF 1950")]),
    person("P0002", "Josef", [fact("BIRT", "BET 1895 AND 1899")]),
  ]);
  const at = (from: number, to = from) => findFacts(tree, q({ years: { from, to } }));
  const inside = at(1905);
  assert.deepEqual(
    inside.rows.map((r) => [r.fact.kind, !!r.maybe]),
    [
      ["BIRT", true],
      ["BAPM", false],
    ],
  );
  assert.equal(inside.possible, 1);
  // on an edge: found as before (the year is written), only maybe now
  assert.deepEqual(
    at(1900).rows.map((r) => [r.fact.kind, !!r.maybe]),
    [
      ["BIRT", true],
      ["RESI", false],
    ],
  );
  const whole = at(1900, 1910);
  assert.equal(whole.possible, 0, "within the years whole");
  assert.deepEqual(whole.rows.map((r) => r.fact.kind).sort(), ["BAPM", "BIRT", "RESI"]);
  assert.equal(at(1899).rows.length, 1, "Josef's");
  assert.equal(at(1899).possible, 1);
  // a one-sided date: the year it names, not beyond
  assert.deepEqual(at(1920).rows, []);
  assert.deepEqual(at(1950).rows.map((r) => r.fact.kind), ["DEAT"]);
});

test("the ancestors are all there are: 49, 50 and 51 generations, each once — the side branches of the last one too (audit 6)", () => {
  for (const n of [49, 50, 51]) {
    const records = line(n, (i) => [fact("BIRT", String(2000 - 25 * i))]);
    // a brother of the last ancestor's child: a side branch under the top
    records.push(person("P0900", "Petr"));
    (records.find((r) => r.id === `F${String(n - 1).padStart(4, "0")}`) as Family).children.push({ person: "P0900", relation: "birth" });
    const tree = fakeTree(records);
    const anc = kinSet(tree, "P0001", "ancestors");
    assert.equal(anc.people.size, n, `${n} generations`);
    assert.equal(anc.line.get(pid(n)), n, "the last one's generation");
    assert.ok(kinSet(tree, "P0001", "blood").people.has("P0900"), `${n}: the side branch of the top`);
    const rows = findFacts(tree, q({ kin: "ancestors" })).rows;
    assert.equal(rows.length, n);
    assert.equal(new Set(rows.map((r) => r.person.id)).size, n);
    assert.equal(rows.at(-1)!.line, n, "the line in order of generation, the last one last");
  }
});

test("a shared ancestor of several lines and a loop of mistaken links: each person once, the walk ends (audit 6)", () => {
  // P0001's parents P0002 and P0003 are cousins: both lines meet in P0006
  const shared = fakeTree([
    ...["P0001", "P0002", "P0003", "P0004", "P0005", "P0006"].map((id) => person(id, id, [fact("BIRT", "1900")])),
    family("F0001", ["P0002", "P0003"], ["P0001"]),
    family("F0002", ["P0004"], ["P0002"]),
    family("F0003", ["P0005"], ["P0003"]),
    family("F0004", ["P0006"], ["P0004", "P0005"]),
  ]);
  const anc = kinSet(shared, "P0001", "ancestors");
  assert.deepEqual([...anc.people].sort(), ["P0001", "P0002", "P0003", "P0004", "P0005", "P0006"]);
  assert.equal(anc.line.get("P0006"), 4);
  const rows = findFacts(shared, q({ kin: "blood" })).rows;
  assert.equal(rows.length, 6);
  assert.equal(new Set(rows.map((r) => r.fact.id)).size, 6);
  // a mistaken loop: P0003 a parent of P0001 and P0001 a parent of P0003
  const loop = fakeTree([
    ...["P0001", "P0002", "P0003"].map((id) => person(id, id, [fact("BIRT", "1900")])),
    family("F0001", ["P0002"], ["P0001"]),
    family("F0002", ["P0003"], ["P0002"]),
    family("F0003", ["P0001"], ["P0003"]),
  ]);
  for (const kin of ["ancestors", "blood", "family"] as const) {
    const set = kinSet(loop, "P0001", kin);
    assert.deepEqual([...set.people].sort(), ["P0001", "P0002", "P0003"], kin);
    assert.equal(findFacts(loop, q({ kin })).rows.length, 3, kin);
  }
});

test("a count without the relations, sources and order is the full rows' count: family facts of two partners, several citations, facts taken back, disproven (audit 7)", () => {
  const src = (id: string, title: string) => ({ id, type: "source", created: AT, updated: AT, kind: "baptism", title, information: "primary", form: "original" }) as unknown as Source;
  const tree = fakeTree([
    src("S0001", "Křty Lhota"),
    src("S0002", "Oddací Lhota"),
    person("P0001", "Eva", [fact("BIRT", "1990", { cite: ["S0001", "S0002", "S0001"], place: "Lhota" }), fact("OCCU", "2015", { value: "mlynářka", retracted: true })]),
    person("P0002", "Jan", [fact("OCCU", "1985", { value: "mlynář", cite: ["S0001"], place: "Lhota" }), fact("OCCU", "1980", { value: "mlynář", status: "disproven" })]),
    person("P0003", "Marie", [fact("OCCU", "BET 1984 AND 1990", { value: "mlynářka", place: "Horní Lhota" })]),
    person("P0004", "Tomáš", [fact("BIRT", "1992")], { retracted: { at: AT, reason: "misread" } } as Partial<Person>),
    person("P0005", "Ondřej", [fact("OCCU", "1800", { value: "mlynář" })]),
    family("F0001", ["P0002", "P0003"], ["P0001", "P0004"], [fact("MARR", "1985", { cite: ["S0002"], place: "Lhota" }), fact("RESI", "FROM 1980 TO 1995", { place: "Lhota" })]),
  ]);
  const queries: FactQuery[] = [
    q(),
    q({ kin: "blood" }),
    q({ kin: "family" }),
    q({ years: { from: 1985, to: 1985 } }),
    q({ values: ["mlynar"] }),
    q({ source: "S0001" }),
    q({ source: "Oddací" }),
    q({ statuses: ["disproven"] }),
    q({ place: "Lhota", kinds: ["MARR", "RESI"] }),
  ];
  for (const query of queries) {
    const full = findFacts(tree, query);
    const lean = findFacts(tree, query, { detail: false });
    const label = JSON.stringify(query);
    assert.equal(lean.rows.length, full.rows.length, label);
    assert.equal(lean.people, full.people, label);
    assert.equal(lean.possible, full.possible, label);
    assert.deepEqual(lean.elsewhere, full.elsewhere, label);
    for (const by of ["place", "decade"] as const) {
      const counts = (a: typeof full) => groupRows(a.rows, by, () => undefined).groups.map((g) => [g.key, g.people, g.facts]);
      assert.deepEqual(counts(lean), counts(full), `${label} by ${by}`);
    }
  }
  // the count's rows: no relation worked out, no source looked up (the full rows have them)
  const full = findFacts(tree, q({ kin: "family" }));
  assert.ok(full.rows.some((r) => r.relation) && full.rows.some((r) => r.sources.length));
  assert.ok(findFacts(tree, q({ kin: "family" }), { detail: false }).rows.every((r) => !r.relation && !r.sources.length));
  // the family's facts for each partner, a fact taken back and a person taken back never
  assert.equal(findFacts(tree, q({ kinds: ["MARR"] }), { detail: false }).rows.length, 2);
  assert.equal(findFacts(tree, q({ years: { from: 1985, to: 1985 } })).possible, 1, "Marie's BET");
  assert.ok(!findFacts(tree, q(), { detail: false }).rows.some((r) => r.person.id === "P0004" || r.fact.retracted));
});
