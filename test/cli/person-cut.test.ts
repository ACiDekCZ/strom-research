// strom export gedcom --person (spec 093 U5): a person's family tree — the cut of the Strom app's "Person's family tree"
// (its gift-tree.ts giftCutIds), shared with the app as a table of cases over one small made-up tree (CUT_CASES, the
// same table in the app's docs/ZADANI_VYZKUM_093-export-for.md): each depth, the stepchildren, half-siblings, an adopted
// and a foster child, partners of partners and partners' ancestors left out, an island left out. The file opens on the
// person, its living protected (initials by default; --for-self: the person, partner and children in full), tied to
// nothing of the research, written only with --out outside the research folder; the research's data unchanged; an
// unknown person or a misused option a clear error. Who is living goes by a fixed clock (2026).

import { after, test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { World, hasGit } from "../helpers.ts";
import { fixedClock } from "../fixed-clock.ts";

const opts = { skip: !hasGit };
const clock = fixedClock();
after(() => clock.stop());

/** The made-up tree: key, name, sex, born, died. The keys name the people in the table; IDs go P0001… in this order. */
const PEOPLE: [string, string, string, string, string?][] = [
  ["gggf", "Bořek /Lhoták/", "M", "1830", "1890"],
  ["ggu", "Kuba /Lhoták/", "M", "1860", "1930"], // a sibling of the great-grandfather
  ["ggu-son", "Mikeš /Lhoták/", "M", "1890", "1960"],
  ["ggf", "Vavra /Lhoták/", "M", "1858", "1920"],
  ["gu", "Ignác /Lhoták/", "M", "1888", "1950"], // a sibling of the grandfather
  ["gu-son", "Dobek /Lhoták/", "M", "1915", "1990"],
  ["gu-grandson", "Radek /Lhoták/", "M", "1945"], // a second cousin of the father's generation, living
  ["gf", "Hynek /Lhoták/", "M", "1890", "1960"],
  ["gm", "Lída /Lhotáková/", "F", "1892", "1970"],
  ["uncle", "Tibor /Lhoták/", "M", "1920", "1999"],
  ["uncle-wife", "Bóža /Lhotáková/", "F", "1922", "2005"],
  ["uncle-wife-father", "Ondra /Kos/", "M", "1895", "1960"], // a partner's ancestor: never
  ["cousin", "Zdík /Lhoták/", "M", "1950"],
  ["cousin-wife", "Jiřka /Lhotáková/", "F", "1952"],
  ["cousin-son", "Kvido /Lhoták/", "M", "1980"],
  ["uncle-adopted", "Vojta /Lhoták/", "M", "1955"], // adopted: descends
  ["uncle-foster", "Béďa /Hrách/", "M", "1958"], // foster: does not
  ["father", "Svaťa /Lhoták/", "M", "1918", "1990"],
  ["mother", "Anča /Lhotáková/", "F", "1920", "2000"],
  ["father-2nd", "Herma /Bláha/", "F", "1925", "1995"], // the father's second partner
  ["half-sister", "Libka /Lhotáková/", "F", "1950"],
  ["sister", "Bětka /Lhotáková/", "F", "1946"],
  ["sister-husband", "Přema /Lhota/", "M", "1944"],
  ["sister-son", "Čenda /Lhota/", "M", "1970"],
  ["me", "Jarek /Lhoták/", "M", "1948"], // the person the file is for
  ["wife", "Květa /Lhotáková/", "F", "1950"],
  ["wife-father", "Radim /Mráz/", "M", "1920", "1990"], // a partner's ancestor: never
  ["wife-ex", "Olda /Šustr/", "M", "1945"], // a partner of a partner: never
  ["stepson", "Vilda /Šustr/", "M", "1968"],
  ["stepson-wife", "Dáša /Šustr/", "F", "1966"],
  ["stepson-son", "Eli /Šustr/", "M", "1990"],
  ["son", "Řehoř /Lhoták/", "M", "1975"],
  ["son-wife", "Iveta /Lhotáková/", "F", "1974"],
  ["grandson", "Ťapka /Lhoták/", "M", "2000"],
  ["ex", "Ema /Rybář/", "F", "1949"], // divorced: in the tree, not in the household
  ["island", "Oto /Vrba/", "M", "1900", "1970"], // linked to nobody: never
];

/** The families: partners, children, the children's relation. */
const FAMILIES: { partners: string[]; children: string[]; relation?: string; divorced?: boolean }[] = [
  { partners: ["gggf"], children: ["ggu", "ggf"] },
  { partners: ["ggu"], children: ["ggu-son"] },
  { partners: ["ggf"], children: ["gu", "gf"] },
  { partners: ["gu"], children: ["gu-son"] },
  { partners: ["gu-son"], children: ["gu-grandson"] },
  { partners: ["gf", "gm"], children: ["uncle", "father"] },
  { partners: ["uncle-wife-father"], children: ["uncle-wife"] },
  { partners: ["uncle", "uncle-wife"], children: ["cousin"] },
  { partners: ["uncle"], children: ["uncle-adopted"], relation: "adopted" },
  { partners: ["uncle"], children: ["uncle-foster"], relation: "foster" },
  { partners: ["cousin", "cousin-wife"], children: ["cousin-son"] },
  { partners: ["father", "mother"], children: ["sister", "me"] },
  { partners: ["father", "father-2nd"], children: ["half-sister"] },
  { partners: ["sister-husband", "sister"], children: ["sister-son"] },
  { partners: ["wife-father"], children: ["wife"] },
  { partners: ["wife-ex", "wife"], children: ["stepson"] },
  { partners: ["stepson", "stepson-wife"], children: ["stepson-son"] },
  { partners: ["me", "wife"], children: ["son"] },
  { partners: ["son", "son-wife"], children: ["grandson"] },
  { partners: ["me", "ex"], children: [], divorced: true },
];

const ALWAYS = ["me", "wife", "ex", "son", "son-wife", "grandson", "stepson", "stepson-wife", "stepson-son", "sister", "sister-husband", "sister-son", "half-sister", "father", "mother", "father-2nd", "gf", "gm", "uncle", "uncle-wife", "ggf", "gu", "gggf", "ggu"];

/** The shared table: who is in the cut of "me" at each depth (the app's giftCutIds gives the same, checked 1 Dec 2026). */
export const CUT_CASES: { depth: string; people: string[] }[] = [
  { depth: "none", people: ALWAYS },
  { depth: "cousins", people: [...ALWAYS, "cousin", "cousin-wife", "cousin-son", "uncle-adopted"] },
  { depth: "second", people: [...ALWAYS, "cousin", "cousin-wife", "cousin-son", "uncle-adopted", "gu-son", "gu-grandson"] },
  { depth: "all", people: [...ALWAYS, "cousin", "cousin-wife", "cousin-son", "uncle-adopted", "gu-son", "gu-grandson", "ggu-son"] },
];
/** Never in it at any depth. */
const NEVER = ["uncle-wife-father", "uncle-foster", "wife-father", "wife-ex", "island"];
/** In full in a file for "me" (--for-self): me, the wife (not the divorced one), the son. */
const HOUSEHOLD = ["me", "wife", "son"];

const idOf = (key: string) => `P${String(PEOPLE.findIndex((p) => p[0] === key) + 1).padStart(4, "0")}`;
const keyOf = new Map(PEOPLE.map((p, i) => [`P${String(i + 1).padStart(4, "0")}`, p[0]]));

async function lhotakovi(): Promise<World> {
  const w = new World();
  await w.ready("lhotakovi", async () => {
    await w.withTree("Lhotákovi");
    for (const [, name, sex, born, died] of PEOPLE) await w.ok(["person", "add", name, "--sex", sex, "--born", born, ...(died ? ["--died", died] : [])]);
    for (const f of FAMILIES) {
      const r = await w.ok(["family", "add", ...f.partners.flatMap((p) => ["--partner", idOf(p)]), ...f.children.flatMap((c) => ["--child", idOf(c)]), ...(f.relation ? ["--relation", f.relation] : []), "--json"]);
      if (f.divorced) await w.ok(["event", "add", r.json.id ?? r.json.family?.id, "DIV", "--date", "1972"]);
    }
  });
  return w;
}

/** The people of a GEDCOM file by their keys, and the first one (the person the file opens on). */
function peopleOf(text: string): { keys: string[]; first: string } {
  const xrefs = [...text.matchAll(/^0 @(P\d+)@ INDI$/gmu)].map((m) => m[1]!);
  return { keys: xrefs.map((x) => keyOf.get(x)!).sort(), first: keyOf.get(xrefs[0]!)! };
}

const git = (cwd: string, ...args: string[]) => execFileSync("git", args, { cwd, encoding: "utf8" });

test("strom export gedcom --person: the cut of the Strom app at each depth (the shared table), opening on the person", opts, async () => {
  const w = await lhotakovi();
  const away = path.join(w.dir, "pro Jarka");
  fs.mkdirSync(away);
  const head = git(w.cwd, "rev-parse", "HEAD").trim();
  const status = git(w.cwd, "status", "--porcelain");
  for (const c of CUT_CASES) {
    const file = path.join(away, `${c.depth}.ged`);
    const r = await w.ok(["export", "gedcom", "--person", idOf("me"), "--depth", c.depth, "--living", "full", "--out", file, "--json"]);
    const text = fs.readFileSync(file, "utf8");
    const got = peopleOf(text);
    assert.deepEqual(got.keys, [...c.people].sort(), c.depth);
    assert.equal(got.first, "me", c.depth);
    for (const k of NEVER) assert.ok(!got.keys.includes(k), `${c.depth}: ${k}`);
    assert.equal(r.json.person.people, c.people.length);
    // a tree of its own for the app: nothing ties it to the research
    assert.doesNotMatch(text, /_STROM_TREE|_STROM_HEAD|_STROM_LINKS|_STROM_ASOF/u);
  }
  // the default depth: second cousins; the person by name too; the Strom app's file the same people
  const named = path.join(away, "named.ged");
  const r = await w.ok(["export", "gedcom", "--person", "Jarek Lhoták", "--for", "strom", "--living", "full", "--out", named]);
  assert.match(r.out, new RegExp(`Rodokmen osoby Jarek Lhoták \\(P0025\\): ${CUT_CASES[2]!.people.length} osob · rodiny předků: po druhé bratrance`, "u"));
  const strom = fs.readFileSync(named, "utf8");
  assert.deepEqual(peopleOf(strom).keys, [...CUT_CASES[2]!.people].sort());
  assert.doesNotMatch(strom, /_STROM_TREE|_STROM_HEAD|_STROM_LINKS|_STROM_ASOF/u);
  assert.doesNotMatch(r.out, /strom export gedcom --living$/mu);
  // the research as it was: nothing committed, nothing changed
  assert.equal(git(w.cwd, "rev-parse", "HEAD").trim(), head);
  assert.equal(git(w.cwd, "status", "--porcelain"), status);
  w.cleanup();
});

test("strom export gedcom --person: the living protected by default; --for-self the person's household in full", opts, async () => {
  const w = await lhotakovi();
  const file = path.join(w.dir, "darek.ged");
  const r = await w.ok(["export", "gedcom", "--person", idOf("me"), "--out", file, "--json"], { env: { CLAUDECODE: "1" } });
  const text = fs.readFileSync(file, "utf8");
  // living in the cut: gu-grandson, cousin, cousin-wife, cousin-son, uncle-adopted, half-sister, sister, sister-husband,
  // sister-son, me, wife, ex, stepson, stepson-wife, stepson-son, son, son-wife, grandson
  assert.match(text, /^1 _STROM_PRIVACY initials\n2 _LIVING 18$/mu);
  assert.deepEqual(r.json.files[0].living, { mode: "initials", count: 18 });
  assert.equal(peopleOf(text).first, "me");
  assert.doesNotMatch(text, /Jarek|Květa|Řehoř|Bětka/u);
  assert.match(text, /1 NAME Svaťa \/Lhoták\//u); // the dead as they are

  const self = path.join(w.dir, "pro-sebe.ged");
  const s = await w.ok(["export", "gedcom", "--person", idOf("me"), "--for-self", "--living", "surname", "--out", self, "--json"]);
  const mine = fs.readFileSync(self, "utf8");
  assert.equal(s.json.person.self, true);
  assert.match(mine, /^1 _STROM_PRIVACY surname\n2 _LIVING 15$/mu);
  for (const k of HOUSEHOLD) assert.match(mine, new RegExp(`1 NAME ${PEOPLE.find((p) => p[0] === k)![1].replace(/\//g, "\\/")}`, "u"), k);
  // the divorced partner, the grandson, the sister: protected
  assert.doesNotMatch(mine, /Ema|Ťapka|Bětka/u);
  assert.match((await w.ok(["export", "gedcom", "--person", idOf("me"), "--for-self", "--out", path.join(w.dir, "x.ged")])).out, /soubor pro tuto osobu: ona sama, partner a děti plně/u);
  // the living the file holds counted with the household in full (1201 N2): 15 protected + 3 in full; omit — the 3 alone
  assert.deepEqual(s.json.files[0].living, { mode: "surname", count: 15, full: 3 });
  const said = await w.ok(["export", "gedcom", "--person", idOf("me"), "--for-self", "--living", "surname", "--out", path.join(w.dir, "y.ged")]);
  assert.match(said.out, /Ve výstupu je 18 žijících osob: 3 plně \(osoba, pro kterou soubor je, partner a děti\), ostatní: jen příjmení/u, said.out);
  const omit = await w.ok(["export", "gedcom", "--person", idOf("me"), "--for-self", "--living", "omit", "--out", path.join(w.dir, "z.ged"), "--json"]);
  assert.deepEqual(omit.json.files[0].living, { mode: "omit", count: 15, full: 3 });
  assert.match(fs.readFileSync(path.join(w.dir, "z.ged"), "utf8"), /^1 _STROM_PRIVACY omit\n2 _LIVING 15$/mu, "the header: the living protected alone");
  const en = await w.ok(["export", "gedcom", "--person", idOf("me"), "--for-self", "--living", "omit", "--out", path.join(w.dir, "z.ged")], { env: { CLAUDECODE: "1" } });
  assert.match(en.out, /The output includes 3 living people, in full \(the person the file is for, partner and children\); the others: leave out the living \(15 living people left out\)/u, en.out);
  w.cleanup();
});

test("strom export gedcom --person: only with --out outside the research folder; an unknown person and misused options said", opts, async () => {
  const w = await lhotakovi();
  const fail = async (args: string[], code: string) => {
    const r = await w.run(["export", "gedcom", ...args, "--json"]);
    assert.equal(r.code, 2, args.join(" "));
    assert.equal(JSON.parse(r.out).code, code, args.join(" "));
  };
  await fail(["--person", idOf("me")], "export.person.out");
  await fail(["--person", idOf("me"), "--out", path.join(w.cwd, "output", "jaromir.ged")], "export.person.in-tree");
  await fail(["--person", idOf("me"), "--out", path.join(w.cwd, "jaromir.ged"), "--living", "full"], "export.person.in-tree");
  await fail(["--person", "P0999", "--out", path.join(w.dir, "a.ged")], "record.none");
  await fail(["--person", "Nikdo Takový", "--out", path.join(w.dir, "a.ged")], "person.no-match");
  await fail(["--person", idOf("me"), "--depth", "deep", "--out", path.join(w.dir, "a.ged")], "export.person.depth");
  await fail(["--depth", "all", "--out", path.join(w.dir, "a.ged")], "export.person.alone");
  await fail(["--for-self", "--out", path.join(w.dir, "a.ged")], "export.person.alone");
  assert.ok(!fs.existsSync(path.join(w.cwd, "jaromir.ged")));
  assert.ok(!fs.existsSync(path.join(w.dir, "a.ged")));
  // in the person's language, with what to run next
  const cs = await w.run(["export", "gedcom", "--person", idOf("me")]);
  assert.match(cs.err + cs.out, /rodokmen osoby se zapisuje jen s --out, mimo složku výzkumu/u);
  assert.match(cs.err + cs.out, /strom export gedcom --person P0025 --out <soubor>/u);
  w.cleanup();
});

test("strom export gedcom --person --living omit: the cut without its living (151 P2); --for-self the household kept", opts, async () => {
  const w = await lhotakovi();
  const file = path.join(w.dir, "bez-zijicich.ged");
  const r = await w.ok(["export", "gedcom", "--person", idOf("me"), "--living", "omit", "--out", file, "--json"]);
  const text = fs.readFileSync(file, "utf8");
  // the dead of the cut (second cousins) alone; the 18 living left out, said in the header
  const dead = CUT_CASES[2]!.people.filter((k) => PEOPLE.find((p) => p[0] === k)![4]);
  assert.deepEqual(peopleOf(text).keys, [...dead].sort());
  assert.match(text, /^1 _STROM_PRIVACY omit\n2 _LIVING 18$/mu);
  assert.deepEqual(r.json.files[0].living, { mode: "omit", count: 18 });
  assert.equal(r.json.files[0].stats.persons, dead.length);
  assert.doesNotMatch(text, /Jarek|Květa|Bětka|Radek|_STROM_TREE/u);
  // no family of one or of nobody, no line pointing at a record not there
  const xrefs = new Set([...text.matchAll(/^0 (@[^@]+@)/gmu)].map((m) => m[1]));
  for (const m of text.matchAll(/^\d+ [A-Z0-9_]+ (@[^@\s]+@)$/gmu)) assert.ok(xrefs.has(m[1]), m[1]);
  for (const fam of text.split(/^(?=0 )/mu).filter((rec) => / FAM\n/u.test(rec))) assert.ok((fam.match(/^1 (?:HUSB|WIFE|CHIL) /gmu) ?? []).length >= 2, fam);
  // for the person: he, his wife and son in full; the other living left out
  const self = path.join(w.dir, "pro-sebe-bez.ged");
  await w.ok(["export", "gedcom", "--person", idOf("me"), "--for-self", "--living", "omit", "--out", self]);
  const mine = fs.readFileSync(self, "utf8");
  assert.deepEqual(peopleOf(mine).keys, [...dead, ...HOUSEHOLD].sort());
  assert.equal(peopleOf(mine).first, "me");
  assert.match(mine, /^1 _STROM_PRIVACY omit\n2 _LIVING 15$/mu);
  assert.match(mine, /1 NAME Jarek \/Lhoták\//u);
  w.cleanup();
});
