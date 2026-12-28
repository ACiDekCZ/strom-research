// What the user takes off in the Strom app of a field a send may leave out (spec 1222): `1 _STROM_FIELDS contact,…` says
// which of them this send carries (D1) — one missing was taken off, by the same rule as a fact: away with its history
// where it is surely this copy's and no record's, else the person's question. A field the send does not name says
// nothing; an app before the line is read as ever. `_STROM_MERGED` (D2): people joined into one are no deletion, nor
// is anything of the family they stood in. `_STROM_WITNESSES` (D4): the witnesses of a couple the app keeps no marriage
// of — one taken off goes, one more is added, a marriage is never made of them. Made-up names only.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { World, hasGit } from "../helpers.ts";
import { Tree } from "../../src/core/tree.ts";
import { STROM_APP_BETA_URL } from "../../src/core/stromapp.ts";
import { receiveTree } from "../../src/core/sync.ts";
import type { Conflict, Family, House, Person, Place, Source } from "../../src/core/model.ts";

const opts = { skip: !hasGit, timeout: 180_000 };
const PERSON = { tty: true };
const APP = { STROM_APP_VERSION: "99.0.0", STROM_APP_URL: STROM_APP_BETA_URL };
const FROM_APP = { env: { STROM_FOR_APP: "1", ...APP } };
const ALL = "contact,titles,source.fields,citation.main,media.date,houses,place.map";

const open = (w: World) => Tree.open(w.cwd, w.env);
const person = (w: World, id: string) => open(w).get<Person>(id)!;
const house = (w: World, n: string) => open(w).list<House>("house").find((h) => !h.retracted && !h.town && h.house.endsWith(n))!;
const place = (w: World) => open(w).list<Place>("place").find((p) => !p.retracted && p.names[0]!.name === "Lhota")!;
const sourceOf = (w: World, title: string) => open(w).list<Source>("source").find((s) => !s.retracted && s.title.startsWith(title))!;
const waits = (w: World) => open(w).list<Conflict>("conflict").filter((x) => x.state === "open" && !x.retracted);
const said = (r: any) => (r.changes as any[]).map((c) => `${c.kind} ${c.action}`).sort();
const main = (w: World) => person(w, "P0001").events.find((e) => e.kind === "BIRT")!.citations.some((c) => c.main);

let n = 0;
/** The research as the app is given it, in one tree of the app, as the app sends it back. */
async function given(w: World): Promise<string> {
  const out = path.join(w.dir, `given-${++n}.ged`);
  await w.ok(["export", "gedcom", "--living", "full", "--for", "strom", "--images-for", "none", "--out", out], { env: APP });
  return fs.readFileSync(out, "utf8").replace(/^1 SOUR STROM_RESEARCH\r?\n(?:2 .*\r?\n)*/mu, "1 SOUR STROM\n2 VERS 99.0.0\n").replace(/^(1 _STROM_HEAD .*\r?\n)/mu, "$11 _STROM_APP_TREE treeA\n");
}
const head = (text: string, lines: string) => text.replace(/^(1 _STROM_APP_TREE .*\r?\n)/mu, `$1${lines}\n`);
const receive = (w: World, text: string) => receiveTree(w.cwd, w.env, head(text, `1 _STROM_SENT s${++n}`), { plan: false });
/** What a send would change (nothing written). */
const plan = async (w: World, text: string): Promise<any> => (await w.ok(["sync", receive(w, text).file, "--json"], FROM_APP)).json;
async function send(w: World, text: string): Promise<any> {
  const r = receive(w, text);
  return { ...(await w.ok(["sync", r.file, "--apply", "--json"], FROM_APP)).json, intake: r.intake };
}
const fields = (text: string, words = ALL) => head(text, `1 _STROM_FIELDS ${words}`);
const since = (text: string, intake: string) => head(text, `1 _STROM_SINCE ${intake}`);
/** A line (and what is under it) out of every record that has it. */
function without(text: string, line: RegExp): string {
  const out: string[] = [];
  let level = Infinity;
  let hit = false;
  for (const l of text.split("\n")) {
    const at = Number(l.split(" ")[0]);
    if (at > level) continue;
    level = Infinity;
    if (line.test(l)) {
      hit = true;
      level = at;
      continue;
    }
    out.push(l);
  }
  assert.ok(hit, `${line} in the file`);
  return out.join("\n");
}
const inRecord = (text: string, xref: string, edit: (r: string) => string) => {
  const out = text.split(/\n(?=0 )/u).map((r) => (r.startsWith(`0 @${xref}@ `) ? edit(r) : r)).join("\n");
  assert.ok(out !== text, `an edit of ${xref}`);
  return out;
};
const add = (text: string, xref: string, lines: string) => inRecord(text, xref, (r) => `${r.replace(/\n+$/u, "")}\n${lines}`);

/** Josef (P1, born in no. 9 by S1, died in no. 16), Anna (P2), Karel (P3), F1 with a marriage of nothing but its witness; all else the user's from the app. */
async function setUp(): Promise<{ w: World; text: string }> {
  const w = new World();
  const text = await w.ready("setUp", async () => {
    await w.withTree("Lhotákovi");
    await w.ok(["lang", "cs"]);
    await w.ok(["source", "add", "Narození Josefa Lhotáka 1812", "--kind", "birth", "--transcript", "Josef, syn Jana Lhotáka."]);
    for (const [name, sex] of [["Josef /Lhoták/", "M"], ["Anna /Lhotecká/", "F"], ["Karel /Lhoták/", "M"]] as const) await w.ok(["person", "add", name, "--sex", sex], PERSON);
    await w.ok(["event", "add", "P1", "BIRT", "--date", "1812", "--place", "Lhota", "--house", "9", "--cite", "S1"], PERSON);
    await w.ok(["event", "add", "P1", "DEAT", "--date", "1880", "--place", "Lhota", "--house", "16"], PERSON);
    await w.ok(["event", "add", "P3", "DEAT", "--date", "1890", "--place", "Lhota", "--house", "21"], PERSON);
    await w.ok(["family", "add", "--partner", "P1", "--partner", "P2", "--child", "P3"], PERSON);
    await w.ok(["event", "add", "F1", "MARR", "--with", "witness:Václav Lhotský"], PERSON);
    let t = await given(w);
    t = t.replace(/\n2 PLAC Lhota(?=\n)/gu, "\n2 PLAC Lhota\n3 MAP\n4 LATI N49.5\n4 LONG E15.25");
    t = inRecord(t, "P0001", (r) => r.replace("\n1 SEX M", "\n2 NPFX Ing.\n1 SEX M\n1 EMAIL josef@@example.org").replace("\n2 SOUR @S0001@", "\n2 SOUR @S0001@\n3 _STROM_MAIN Y").replace(/(\n1 DEAT)/u, "$1\n2 SOUR @S9@"));
    t = t.replace(/\n0 TRLR/u, `
0 @S9@ SOUR
1 TITL Úmrtní list Josefa Lhotáka
1 TEXT Josef Lhoták zemřel.
1 _STROM_FOLIO 12
0 @H1@ _HOUSE
1 PLAC Lhota
1 _NUM čp. 9
1 NAME U Lhotáků
1 _SAME @H2@
1 _NOTSAME lhota|21
1 _LOC
2 LATI N49.51
2 LONG E15.26
2 _HOW manual
1 _HIDE_LOC Y
0 @H2@ _HOUSE
1 PLAC Lhota
1 _NUM čp. 16
0 TRLR`);
    await send(w, t);
    await new Promise((ok) => setTimeout(ok, 1100));
    // the app loaded the research and sent one edit of its own: from then on strom knows what this copy has
    const loaded = add(await given(w), "P0002", "1 OCCU švadlena");
    const r = await send(w, fields(loaded));
    assert.deepEqual(said(r), ["fact.new add"], JSON.stringify(r.changes));
    return since(loaded, r.intake);
  });
  return { w, text };
}

const OFF: { what: string; gone: string; off: (t: string) => string; there: (w: World) => boolean }[] = [
  { what: "an e-mail", gone: "contact.email", off: (t) => { const x = t.replace(/\n1 RESI\n2 EMAIL josef@@example\.org/u, ""); assert.ok(x !== t); return x; }, there: (w) => !!person(w, "P0001").contact?.emails?.length },
  { what: "a title", gone: "name.title", off: (t) => without(t, /^2 NPFX/u), there: (w) => !!person(w, "P0001").names[0]!.prefix },
  { what: "the main citation", gone: "fact.main", off: (t) => without(t, /^3 _STROM_MAIN/u), there: main },
  { what: "the folio of a source of theirs", gone: "source.changed", off: (t) => without(t, /^1 _STROM_FOLIO/u), there: (w) => !!sourceOf(w, "Úmrtní list").folio },
  { what: "the position of a place", gone: "field.gone", off: (t) => without(t, /^3 MAP/u), there: (w) => !!place(w).coords },
  { what: "the name of a house", gone: "field.gone", off: (t) => without(t, /^1 NAME U Lhotáků/u), there: (w) => !!house(w, "9").name },
  { what: "two houses joined", gone: "field.gone", off: (t) => without(t, /^1 _SAME/u), there: (w) => !!house(w, "16").same?.length && !!house(w, "9").same?.length },
  { what: "a house told from another", gone: "field.gone", off: (t) => without(t, /^1 _NOTSAME/u), there: (w) => !!house(w, "9").notSameAs?.length },
  { what: "the position of a house", gone: "field.gone", off: (t) => without(t, /^1 _LOC/u), there: (w) => !!house(w, "9").location },
  { what: "a house's position left out of the outputs", gone: "field.gone", off: (t) => without(t, /^1 _HIDE_LOC/u), there: (w) => !!house(w, "9").hideLocation },
];

for (const c of OFF)
  test(`taken off in the app: ${c.what} — away with its history, an undo puts it back, the same copy leaves it`, opts, async () => {
    const { w, text } = await setUp();
    try {
      assert.equal(c.there(w), true, "it is there");
      const file = fields(c.off(text));
      const r = await send(w, file);
      assert.deepEqual((r.changes as any[]).map((x) => x.kind), [c.gone], JSON.stringify(r.changes));
      assert.equal(c.there(w), false, JSON.stringify(r));
      assert.deepEqual(waits(w), []);
      assert.equal((await w.run(["check"])).code, 0);
      await new Promise((ok) => setTimeout(ok, 1100));
      await w.ok(["sync", "undo", r.input], PERSON);
      assert.equal(c.there(w), true, "the undo puts it back");
      await send(w, file);
      assert.equal(c.there(w), true, "never away again by itself");
    } finally {
      w.cleanup();
    }
  });

test("which fields the send carries decides: none named says nothing, an app before the line is read as ever, an unedited copy changes nothing", opts, async () => {
  const { w, text } = await setUp();
  try {
    const off = OFF.reduce((t, c) => c.off(t), text);
    assert.deepEqual((await plan(w, fields(text))).changes, [], "unedited");
    assert.deepEqual((await plan(w, fields(off, "future.word"))).changes, [], "none of them named");
    assert.deepEqual(said(await plan(w, fields(off, "contact, houses"))), ["contact.email remove", ...Array(5).fill("field.gone remove")].sort());
    // an app before the line: no place, no house taken for deleted
    assert.deepEqual(said(await plan(w, off)).filter((x) => x.startsWith("field.gone")), []);
    // no house in the file at all, the word there: all of them
    const none = text.split(/\n(?=0 )/u).filter((r) => !/^0 @\w+@ _HOUSE/u.test(r)).join("\n");
    assert.equal(said(await plan(w, fields(none))).filter((x) => x === "field.gone remove").length, 5);
    assert.deepEqual((await plan(w, none)).changes, []);
    // a place no fact is at any more lost no position
    const moved = text.replace(/\n2 PLAC Lhota\n3 MAP\n4 LATI [^\n]*\n4 LONG [^\n]*/gu, "\n2 PLAC Lhotka");
    assert.deepEqual(said(await plan(w, fields(moved))).filter((x) => x.startsWith("field.gone")), []);
    // what it would do is said to a person
    const human = await w.ok(["sync", receive(w, fields(off)).file], { env: APP });
    assert.match(human.out, /Lhota čp\. 9: název domu — U Lhotáků; v aplikaci Strom odebráno/iu, human.out);
    assert.doesNotMatch(human.out, /ui\.|undefined/u, human.out);
  } finally {
    w.cleanup();
  }
});

test("what another window wrote since, and what the research changed: asked about, kept or taken on the person's word", opts, async () => {
  const { w } = await setUp();
  try {
    const before = await given(w);
    await new Promise((ok) => setTimeout(ok, 1100));
    // window A, on the same state: another e-mail and another name of the house
    const a = await send(w, fields(add(before, "P0002", "1 EMAIL anna@@example.org").replace("1 NAME U Lhotáků", "1 NAME Na Lhotě")));
    assert.deepEqual(said(a), ["contact.email add", "house.name user"], JSON.stringify(a.changes));
    // window B, the same tree of the app, never loaded either: the house's name taken off, no e-mail of Anna's
    const b = await send(w, fields(since(before.replace("\n1 NAME U Lhotáků", ""), a.intake)));
    assert.deepEqual(said(b), ["field.gone conflict", "field.gone conflict"], JSON.stringify(b.changes));
    assert.equal(house(w, "9").name, "Na Lhotě");
    assert.equal(person(w, "P0002").contact?.emails?.length, 1);
    const [mail, name] = [waits(w).find((x) => x.gone?.what === "contact")!, waits(w).find((x) => x.gone?.what === "house")!];
    assert.equal(mail.subject[0], "P0002");
    assert.equal(name.subject[0], "P0001", "asked at a person of the house");
    assert.match(name.title, /název domu/iu);
    // asked once
    const again = await send(w, fields(since(add(before.replace("\n1 NAME U Lhotáků", ""), "P0003", "1 OCCU mlynář"), a.intake)));
    assert.deepEqual(said(again), ["fact.new add"], JSON.stringify(again.changes));
    assert.deepEqual([...again.waiting].sort(), [mail.id, name.id].sort());
    await w.ok(["conflict", "resolve", name.id, "--take", "user", "--reasoning", "omyl"], PERSON);
    assert.equal(house(w, "9").name, undefined);
    await w.ok(["conflict", "resolve", name.id, "--take", "research", "--reasoning", "přece ano", "--reason", "platí"], PERSON);
    assert.equal(house(w, "9").name, "Na Lhotě", "back when it is decided again");
    await w.ok(["conflict", "resolve", mail.id, "--take", "research", "--reasoning", "platí"], PERSON);
    const kept = await send(w, fields(since(add(before.replace("\n1 NAME U Lhotáků", ""), "P0003", "1 OCCU tesař"), a.intake)));
    assert.ok(!said(kept).some((x) => x.startsWith("field.gone")), JSON.stringify(kept.changes));
  } finally {
    w.cleanup();
  }
});

test("the location of a source the research read: asked about, never taken off by itself", opts, async () => {
  const { w } = await setUp();
  try {
    await w.ok(["source", "edit", "S0001", "--folio", "34"], PERSON);
    const text = await given(w);
    assert.match(text, /^1 _STROM_FOLIO 34$/mu);
    const r = await send(w, fields(without(text, /^1 _STROM_FOLIO 34/u)));
    assert.deepEqual(said(r), ["field.gone conflict"], JSON.stringify(r.changes));
    assert.equal(sourceOf(w, "Narození").folio, "34");
    const [x] = waits(w);
    assert.deepEqual([x!.gone?.what, x!.gone?.details, x!.subject[0]], ["source", ["folio"], "P0001"]);
    await w.ok(["conflict", "resolve", x!.id, "--take", "user", "--reasoning", "omyl"], PERSON);
    assert.equal(sourceOf(w, "Narození").folio, undefined);
  } finally {
    w.cleanup();
  }
});

const family = (w: World, id: string) => open(w).get<Family>(id)!;

test("people joined into one in the app: a partner and a child of a family are no deletion, no second couple is made", opts, async () => {
  const { w } = await setUp();
  try {
    for (const [name, sex] of [["Anna /Lhotská/", "F"], ["Karel /Lhotský/", "M"]] as const) await w.ok(["person", "add", name, "--sex", sex], PERSON); // P0004, P0005
    const text = await given(w);
    const joined = text.split(/\n(?=0 )/u).filter((r) => !/^0 @P000[23]@ /u.test(r)).join("\n").replaceAll("@P0002@", "@P0004@").replaceAll("@P0003@", "@P0005@");
    const file = fields(add(add(joined, "P0004", "1 FAMS @F0001@"), "P0005", "1 FAMC @F0001@"));
    const r = await send(w, head(file, "1 _STROM_MERGED P2\n2 _INTO P4\n1 _STROM_MERGED P0003\n2 _INTO P0005"));
    assert.ok(!said(r).some((x) => /family\.new|(?:child|partner|couple|fact)\.gone|person\.gone (?:remove|conflict)|child\.new|partner\.new/u.test(x)), JSON.stringify(r.changes));
    assert.deepEqual(waits(w), []);
    assert.deepEqual([family(w, "F0001").partners, family(w, "F0001").children.map((x) => x.person)], [["P0001", "P0002"], ["P0003"]]);
    assert.ok(!person(w, "P0002").retracted && !person(w, "P0003").retracted);
    // the mark names nobody of the file: not believed, the people missing are asked about as ever
    const p = await plan(w, head(file, "1 _STROM_MERGED P0002\n2 _INTO P0077"));
    assert.ok(said(p).some((x) => x === "person.gone conflict"), JSON.stringify(p.changes));
  } finally {
    w.cleanup();
  }
});

/** The marriage of nothing but its witnesses as the app sends it: no MARR, the witnesses under the couple. */
const unmarried = (t: string, lines: string) => add(without(t, /^1 MARR/u), "F0001", lines);
const names = (w: World) => family(w, "F0001").events.filter((e) => e.kind === "MARR" && !e.retracted).flatMap((e) => (e.participants ?? []).map((x) => x.name ?? x.person));

test("the witnesses of a couple with no marriage: as given nothing, one taken off goes, one more is added, no marriage is made", opts, async () => {
  const { w, text } = await setUp();
  try {
    assert.deepEqual(names(w), ["Václav Lhotský"]);
    const same = "1 _STROM_WITNESSES Y\n2 _WITN Václav Lhotský\n3 RELA Witness";
    assert.deepEqual((await plan(w, fields(unmarried(text, same)))).changes, [], "as given");
    const more = unmarried(text, `${same}\n2 ASSO @P0003@\n3 RELA Witness`);
    const r = await send(w, fields(more));
    assert.deepEqual(said(r), ["fact.part add"], JSON.stringify(r.changes));
    assert.deepEqual(names(w), ["Václav Lhotský", "P0003"]);
    // a copy of that send: one of them taken off
    await new Promise((ok) => setTimeout(ok, 1100));
    const loaded = unmarried(await given(w), `${same}\n2 ASSO @P0003@\n3 RELA Witness`);
    const u = await send(w, fields(add(loaded, "P0003", "1 OCCU mlynář")));
    assert.deepEqual(said(u), ["fact.new add"], JSON.stringify(u.changes));
    const gone = await send(w, fields(since(add(unmarried(await given(w), "1 _STROM_WITNESSES Y\n2 _WITN Václav Lhotský\n3 RELA Witness"), "P0002", "1 OCCU pradlena"), u.intake)));
    assert.ok(said(gone).includes("fact.part remove") || said(gone).includes("fact.part conflict"), JSON.stringify(gone.changes));
    assert.ok(!said(gone).some((x) => /fact\.gone|couple/u.test(x)), JSON.stringify(gone.changes));
  } finally {
    w.cleanup();
  }
});

test("witnesses of a couple the research has no marriage of: said, no marriage made; a dated marriage taken off beside them is asked about", opts, async () => {
  const { w } = await setUp();
  try {
    await w.ok(["event", "retract", family(w, "F0001").events[0]!.id, "--reason", "omyl"], PERSON);
    const lines = "1 _STROM_WITNESSES Y\n2 _WITN Matěj Lhotský\n3 RELA Witness";
    const text = add(await given(w), "F0001", lines);
    const r = await send(w, fields(text));
    assert.deepEqual(said(r).filter((x) => x.startsWith("fact")), ["fact.part report"], JSON.stringify(r.changes));
    assert.equal((r.changes as any[]).find((x) => x.kind === "fact.part").code, "witness.noMarriage");
    assert.deepEqual(family(w, "F0001").events.filter((e) => !e.retracted), []);
    await w.ok(["event", "add", "F1", "MARR", "--date", "1835", "--place", "Lhota", "--with", "witness:Matěj Lhotský"], PERSON);
    const dated = await send(w, fields(add(without(await given(w), /^1 MARR/u), "F0001", lines)));
    assert.deepEqual(said(dated).filter((x) => x.startsWith("fact")), ["fact.gone conflict"], JSON.stringify(dated.changes));
    assert.equal(family(w, "F0001").events.filter((e) => !e.retracted).length, 1);
  } finally {
    w.cleanup();
  }
});

test("a transcript or a page of a source, a citation of a person or a couple: always a question — taken off or kept on the person's word", opts, async () => {
  const { w } = await setUp();
  try {
    await w.ok(["source", "edit", "S0001", "--locator", "s. 34", "--folio", "12"], PERSON);
    await w.ok(["event", "retract", family(w, "F0001").events[0]!.id, "--reason", "omyl"], PERSON);
    // the person's name and the couple themselves cite the source (written by a send, as the app has it)
    let text = await given(w);
    const own = await send(w, fields(add(add(text, "P0003", "1 SOUR @S0001@"), "F0001", "1 SOUR @S0001@")));
    assert.deepEqual(said(own), ["family.cite add", "person.cite add"], JSON.stringify(own.changes));
    await new Promise((ok) => setTimeout(ok, 1100));
    text = await given(w);
    assert.match(text, /^1 _STROM_LOCATOR s\. 34$/mu);
    const cites = () => [person(w, "P0003").names.flatMap((x) => x.citations ?? []).length, family(w, "F0001").citations?.length ?? 0];
    const src = sourceOf(w, "Narození");
    assert.deepEqual(cites(), [1, 1]);
    const off = inRecord(inRecord(inRecord(text, "F0001", (r) => without(r, /^1 SOUR @S0001@/u)), "P0003", (r) => without(r, /^[12] SOUR @S0001@/u)), src.id, (r) => without(without(r, /^1 TEXT/u), /^1 _STROM_LOCATOR/u));
    assert.deepEqual((await plan(w, fields(text))).changes, [], "unedited");
    assert.ok(!said(await plan(w, off)).some((x) => x.startsWith("field.gone")), "an app before the line: nothing asked");
    const r = await send(w, fields(off));
    assert.deepEqual(said(r), Array(4).fill("field.gone conflict"), JSON.stringify(r.changes));
    assert.equal(sourceOf(w, "Narození").transcript, src.transcript);
    assert.deepEqual(cites(), [1, 1]);
    const by = (what: string, detail?: string) => waits(w).find((x) => x.gone?.what === what && (!detail || x.gone.details?.[0] === detail))!;
    const [t, p, c] = [by("source", "text"), by("source", "page"), waits(w).find((x) => x.gone?.ref === "P0003")!];
    const f = waits(w).find((x) => x.gone?.ref === "F0001")!;
    assert.equal(f.gone?.what, "cite");
    assert.match(t.title, /Přepis pramene/iu);
    assert.equal(c.subject[0], "P0003");
    for (const x of [t, p, c, f]) await w.ok(["conflict", "resolve", x.id, "--take", "user", "--reasoning", "omyl"], PERSON);
    const now = sourceOf(w, "Narození");
    assert.deepEqual([now.transcript, now.locator, ...cites()], [undefined, undefined, 0, 0]);
    assert.equal((await w.run(["check"])).code, 0, (await w.run(["check"])).out);
    for (const x of [t, p, c, f]) await w.ok(["conflict", "resolve", x.id, "--take", "research", "--reasoning", "přece ano", "--reason", "platí"], PERSON);
    const back = sourceOf(w, "Narození");
    assert.deepEqual([back.transcript, back.locator, ...cites()], [src.transcript, "s. 34", 1, 1]);
  } finally {
    w.cleanup();
  }
});

test("two houses told apart, then joined in the app: the join stands in place of the word before, an undo puts that back", opts, async () => {
  const { w, text } = await setUp();
  try {
    const key = (number: string) => text.split(/\n(?=0 )/u).find((x) => /^0 @\w+@ _HOUSE/u.test(x) && x.includes(`\n1 _STROM_KEY lhota|${number}`))?.match(/^0 @(\w+)@/u)?.[1] ?? assert.fail(`house ${number} in the file`);
    const r = await send(w, fields(inRecord(text, key("9"), (h) => h.replace(/\n1 _NOTSAME [^\n]*/u, `\n1 _SAME @${key("21")}@`))));
    assert.deepEqual(said(r), ["house.same add"], JSON.stringify(r.changes));
    const [nine, other] = [house(w, "9"), house(w, "21")];
    assert.ok(nine.same?.includes(other.id) || other.same?.includes(nine.id), "joined");
    assert.deepEqual([nine.notSameAs, other.notSameAs], [undefined, undefined]);
    await w.ok(["sync", "undo", r.input], PERSON);
    assert.ok(house(w, "9").notSameAs?.includes(other.id), "told apart as before");
  } finally {
    w.cleanup();
  }
});
