// What goes along with a task handed over (spec 201 U2b, core/taskcut.ts): the records its work needs, for each kind of
// what a task is about, never the whole research, with no link to a record left behind; for another person the living
// protected, their images left here. Made-up names only (Lhoták, Lhota).

import { test } from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { World, hasGit } from "../helpers.ts";
import { Tree } from "../../src/core/tree.ts";
import type { AnyRecord } from "../../src/core/model.ts";
import { RECORD_TYPES } from "../../src/core/model.ts";
import { cutTask, type CutOptions, type TaskCut } from "../../src/core/taskcut.ts";
import { leftovers, sentences, textsOf } from "../../src/core/tasktexts.ts";
import { recordRefs, validateRecord } from "../../src/core/validate.ts";

const opts = { skip: !hasGit };
const AT = "2026-01-02T03:04:05.000Z";
type Raw = Record<string, unknown>;
const sha = (s: string) => crypto.createHash("sha256").update(s).digest("hex");

const event = (id: string, kind: string, date: string, source?: string, more: Raw = {}): Raw => ({ id, kind, date, status: source ? "proven" : "possible", citations: source ? [{ source, confidence: "high" }] : [], ...more });
const person = (given: string, surname: string, sex: string, born?: number, died?: number, more: Raw = {}): Raw => ({
  names: [{ given, surname }], sex, notes: [],
  events: [...(born ? [event("E0001", "BIRT", String(born))] : []), ...(died ? [event("E0002", "DEAT", String(died))] : [])],
  ...more,
});
const family = (partners: string[], children: string[], more: Raw = {}): Raw => ({ partners, children: children.map((p) => ({ person: p, relation: "birth" })), events: [], notes: [], ...more });
const source = (title: string, more: Raw = {}): Raw => ({ kind: "baptism", title, information: "primary", form: "original", notes: [], ...more });
const book = (title: string, more: Raw = {}): Raw => ({ title, kinds: ["baptism"], places: ["L0001"], access: "online-free", calibration: [], notes: [], ...more });
const task = (subject: string[], where: string[], more: Raw = {}): Raw => ({ level: "link", priority: 3, what: "Křest Vojtěcha Lhotáka", where, why: "chybí", doneWhen: "nalezen", state: "open", origin: "user", subject, notes: [], ...more });
const search = (of: string, books: string[], more: Raw = {}): Raw => ({ question: "Křest", task: of, recordsets: books, scope: {}, method: "page-by-page", result: "negative", findings: [], by: "main", notes: [], ...more });
const image = (name: string, more: Raw = {}): Raw => ({ sha: sha(name), file: `media/${sha(name).slice(0, 2)}/${sha(name).slice(2, 4)}/${sha(name)}.jpg`, mime: "image/jpeg", size: name.length, notes: [], ...more });

/** Four generations about Vojtěch (P0001), a line that has nothing to do with him (P0020…), a living granddaughter (P0010). */
const RECORDS: Record<string, Raw> = {
  P0001: person("Vojtěch", "Lhoták", "M", undefined, 1910, {
    events: [
      event("E0001", "BIRT", "1850", "S0001", { place: "Lhota", participants: [{ person: "P0012", role: "witness" }, { person: "P0010", role: "witness" }] }),
      event("E0002", "DEAT", "1910"),
    ],
    story: { text: "Vyprávění o Vojtěchovi.", status: "draft", facts: ["E0001"], at: AT, by: "agent" },
  }),
  P0002: person("Matěj", "Lhoták", "M", 1820, 1880),
  P0003: person("Dorota", "Lhotáková", "F", 1825, 1890),
  P0004: person("Šimon", "Lhoták", "M", 1790, 1850, { notes: [{ at: AT, by: "user", text: "Poznámka k dědovi." }] }),
  P0005: person("Barbora", "Lhotáková", "F", 1795, 1860),
  P0006: person("Rozálie", "Zkušební", "F", 1855, 1920),
  P0007: person("Kryštof", "Zkušební", "M", 1825, 1890),
  P0008: person("Anežka", "Lhotáková", "F", 1880, 1950),
  P0009: person("Hynek", "Vymyšlený", "M", 1878, 1945),
  P0010: person("Jitka", "Vymyšlená", "F", 1990),
  P0012: person("Tobiáš", "Svědek", "M", 1800, 1870, { notes: [{ at: AT, by: "user", text: "Poznámka ke svědkovi." }] }),
  P0013: person("Alžběta", "Vymyšlená", "F", 1905, 1970),
  P0020: person("Cizí", "Nesouvisející", "M", 1840, 1900, { events: [event("E0001", "BIRT", "1840", "S0002")] }),
  F0001: family(["P0002", "P0003"], ["P0001"]),
  F0002: family(["P0004", "P0005"], ["P0002"], { notes: [{ at: AT, by: "user", text: "Poznámka k prarodičům." }] }),
  F0003: family(["P0001", "P0006"], ["P0008"], { events: [event("E0001", "MARR", "1878", "S0003")] }),
  F0004: family(["P0009", "P0008"], ["P0010", "P0013"]),
  F0005: family(["P0007"], ["P0006"]),
  S0001: source("Křest 1850", { recordset: "B0001", media: ["M0001"] }),
  S0002: source("Křest 1840", { recordset: "B0001", media: ["M0002"] }),
  S0003: source("Svatba 1878", { kind: "marriage", media: ["M0003", "M0004"] }),
  S0004: source("List 1990", { kind: "letter", media: ["M0005"] }),
  B0001: book("Lhota N 1850–1870", { repository: "R0001" }),
  B0002: book("Lhota O 1870–1890", { repository: "R0001" }),
  B0003: book("Jinde N 1700–1720", { places: ["L0003"] }),
  R0001: { name: "Zkušební archiv", automation: "unknown", notes: [] },
  L0001: { names: [{ name: "Lhota" }], parent: "L0002", jurisdictions: [], notes: [] },
  L0002: { names: [{ name: "Zkušební okres" }], jurisdictions: [], notes: [] },
  L0003: { names: [{ name: "Jinde" }], jurisdictions: [], notes: [] },
  M0001: image("jedna", { recordset: "B0001", image: 5 }),
  M0002: image("dva", { recordset: "B0001", image: 6 }),
  M0003: image("rodinná fotografie"),
  M0004: image("svatba", { recordset: "B0002", image: 9 }),
  M0005: image("list"),
  T0001: task(["P0001"], ["B0001"]),
  T0002: task([], ["B0001"], { what: "Přečíst obrázek 5", awaits: undefined }),
  T0003: task(["L0001"], ["matriky Lhoty"], { what: "Najít knihy Lhoty" }),
  T0004: task(["S0002"], ["B0001"], { what: "Přečíst křest" }),
  T0005: task([], ["někde v matrikách"], { what: "Něco najít" }),
  T0006: task(["G0001"], ["matriky"], { what: "Celá linie", research: "G0001" }),
  T0007: task(["P0010"], ["B0001"], { what: "Doplnit narození Jitky Vymyšlené" }),
  T0008: task(["P0012"], ["B0001"], { what: "Křest svědka" }),
  G0001: { name: "Lhotákovi", focus: "P0001", direction: "ancestors", question: "Předci Vojtěcha", state: "active", priority: 3, limits: {}, notes: [] },
  Q0001: search("T0001", ["B0002"]),
  Q0002: search("T0008", ["B0001"], { scope: { surnames: ["Nesouvisející"] } }),
  Q0003: search("T0008", ["B0001"], { scope: { surnames: ["Lhoták"] } }),
  K0001: { scope: "recordset", target: "B0001", rule: "Rejstřík je vzadu.", notes: [] },
  K0002: { scope: "recordset", target: "B0003", rule: "Kniha začíná uprostřed.", notes: [] },
};

const TYPE = new Map(Object.entries(RECORD_TYPES).map(([type, x]) => [(x as { prefix: string }).prefix, type]));

async function world(change: (r: Record<string, Raw>) => void = () => {}): Promise<{ tree: Tree; shared: string }> {
  const w = new World();
  await w.withTree("Lhotákovi");
  const tree = Tree.open(w.cwd, w.env);
  const all = structuredClone(RECORDS);
  change(all);
  // a fact has a number of its own in the whole research
  let n = 0;
  for (const r of Object.values(all)) {
    const now = new Map(((r.events ?? []) as Raw[]).map((e) => [e.id, (e.id = `E${String(++n).padStart(4, "0")}`)]));
    const story = r.story as { facts: string[] } | undefined;
    if (story) story.facts = story.facts.map((id) => now.get(id)!);
  }
  const wrong: string[] = [];
  tree.withTreeLock(() => {
    for (const [id, r] of Object.entries(all)) {
      const rec = JSON.parse(JSON.stringify({ id, type: TYPE.get(id[0]!), created: AT, updated: AT, ...r })) as AnyRecord;
      wrong.push(...validateRecord(rec).map((e) => `${id} ${e.path} ${e.message}`));
      tree.put(rec, { op: "import", targets: [id], summary: id });
    }
  });
  assert.deepEqual(wrong, []);
  const shared = path.join(w.home, "shared");
  for (const r of Object.values(all)) {
    if (typeof r.sha !== "string" || typeof r.file !== "string") continue;
    fs.mkdirSync(path.dirname(path.join(shared, r.file)), { recursive: true });
    fs.writeFileSync(path.join(shared, r.file), "x");
  }
  return { tree, shared };
}

/** The cut, with what holds of every one: valid records, each once, no link to one that stays. */
function cut(x: { tree: Tree; shared: string }, id: string, o: Partial<CutOptions> = {}): TaskCut & { ids: string[] } {
  const c = cutTask(x.tree, id, { audience: "other", shared: x.shared, ...o });
  const ids = c.records.map((r) => r.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const r of c.records) {
    assert.deepEqual(validateRecord(r), [], r.id);
    for (const ref of recordRefs(r)) assert.ok(ids.includes(ref.id), `${r.id} ${ref.path} → ${ref.id}`);
  }
  return { ...c, ids };
}
const get = <T = Record<string, any>>(c: TaskCut, id: string): T => c.records.find((r) => r.id === id) as T;
const of = (c: { ids: string[] }, prefix: string) => c.ids.filter((x) => x.startsWith(prefix));

test("a person: they and their near kin whole, the next by name, the rest of the tree stays", opts, async () => {
  const x = await world();
  const c = cut(x, "T0001");
  assert.deepEqual(c.whole, ["P0001", "P0002", "P0003", "P0006", "P0008"]);
  assert.deepEqual(c.named, ["P0004", "P0005", "P0007", "P0009", "P0012"]);
  assert.deepEqual(c.stubs, ["P0013"]);
  assert.deepEqual(c.hidden, ["P0010"]);
  assert.ok(!c.ids.includes("P0020"));
  assert.deepEqual(c.about, []);
  // by name: birth and death, no note, no source; a stand-in nothing but the name
  assert.deepEqual(get(c, "P0004").notes, []);
  assert.deepEqual(get(c, "P0004").events.map((e: { kind: string }) => e.kind), ["BIRT", "DEAT"]);
  assert.deepEqual(get(c, "P0013").events, []);
  // a family of the next ring says who belongs to it, no more
  assert.deepEqual(get(c, "F0002").notes, []);
  // the story goes with a task of a story alone
  assert.equal(get(c, "P0001").story, undefined);
  // the living: nobody's name, not in the events of the dead either
  assert.doesNotMatch(JSON.stringify(c.records), /Jitk|Vymyšlená","sex":"F","events":\[\{/u);
  // the book, its archive, its place with what lies above; a lesson of this book; what was looked for
  assert.deepEqual(of(c, "B"), ["B0001", "B0002"]);
  assert.deepEqual(of(c, "R"), ["R0001"]);
  assert.deepEqual(of(c, "L"), ["L0001", "L0002"]);
  assert.deepEqual(of(c, "K"), ["K0001"]);
  assert.deepEqual(of(c, "Q"), ["Q0001", "Q0003"]);
  assert.deepEqual(of(c, "S"), ["S0001", "S0003"]);
  // its own research, asking what the task asks
  assert.equal(get(c, "G0001").question, "Křest Vojtěcha Lhotáka");
  assert.equal(get(c, "G0001").focus, "P0001");
  assert.equal(c.task.research, "G0001");
  // the family's photograph stays unless added; a scan goes
  assert.deepEqual(c.files.map((f) => f.id), ["M0001", "M0004"]);
  assert.deepEqual(c.left.map((f) => [f.id, f.why]), [["M0003", "family"]]);
  const more = cut(x, "T0001", { with: ["M0003"], without: ["M0004"] });
  assert.deepEqual(more.files.map((f) => f.id), ["M0001", "M0003"]);
  assert.deepEqual(more.left.map((f) => [f.id, f.why]), [["M0004", "without"]]);
  assert.throws(() => cut(x, "T0001", { with: ["M0999"] }), { code: "task.hand-with" });
});

test("the same research gives the same records; nothing is written", opts, async () => {
  const x = await world();
  const before = JSON.stringify(x.tree.get("P0001"));
  assert.equal(JSON.stringify(cut(x, "T0001").records), JSON.stringify(cut(x, "T0001").records));
  assert.equal(JSON.stringify(x.tree.get("P0001")), before);
  assert.deepEqual(x.tree.get<AnyRecord & { story?: unknown }>("P0001")!.story !== undefined, true);
});

test("a person without a family: they alone", opts, async () => {
  const c = cut(await world(), "T0008");
  assert.deepEqual([c.whole, c.named, c.stubs, c.hidden, of(c, "F")], [["P0012"], [], [], [], []]);
});

test("the person's own computer: the living whole, every image", opts, async () => {
  const c = cut(await world(), "T0001", { audience: "own" });
  assert.deepEqual([c.hidden, c.about, c.left], [[], [], []]);
  assert.match(JSON.stringify(c.records), /Jitka/u);
  assert.deepEqual(c.files.map((f) => f.id), ["M0001", "M0003", "M0004"]);
});

test("a book alone: it, its archive, whom its sources are about by name — no living one, not even as a number", opts, async () => {
  const x = await world((r) => {
    r.P0010!.events = [event("E0001", "BIRT", "1990", "S0002")];
  });
  const c = cut(x, "T0002");
  assert.deepEqual([c.whole, c.named, c.hidden], [[], ["P0001", "P0020"], []]);
  assert.deepEqual([of(c, "B"), of(c, "R"), of(c, "K")], [["B0001"], ["R0001"], ["K0001"]]);
  assert.deepEqual(of(c, "Q"), ["Q0002", "Q0003"]);
  assert.deepEqual(c.files, []);
});

test("a book whose images the task waited for: those, but not one that shows somebody living", opts, async () => {
  const x = await world((r) => {
    r.T0002!.awaits = { recordset: "B0001", images: "5-6", folder: "inbox" };
    r.P0010!.events = [event("E0001", "BIRT", "1990", "S0002")];
  });
  const c = cut(x, "T0002");
  assert.deepEqual(c.files.map((f) => f.id), ["M0001"]);
  assert.deepEqual(c.left.map((f) => [f.id, f.why]), [["M0002", "living"]]);
});

test("a place: it, what lies above, its books — nobody of the tree", opts, async () => {
  const c = cut(await world(), "T0003");
  assert.deepEqual([of(c, "L"), of(c, "B"), of(c, "P"), of(c, "F")], [["L0001", "L0002"], ["B0001", "B0002"], [], []]);
  assert.equal(c.task.research, undefined);
});

test("a source: its book, its scan, who stands on it by name", opts, async () => {
  const c = cut(await world(), "T0004");
  assert.deepEqual([of(c, "S"), of(c, "P"), c.named], [["S0002"], ["P0020"], ["P0020"]]);
  assert.deepEqual(c.files.map((f) => f.id), ["M0002"]);
});

test("a task that names no record, or a whole line alone, is refused with what to add", opts, async () => {
  const x = await world();
  for (const id of ["T0005", "T0006"]) assert.throws(() => cut(x, id), { code: "task.hand-nothing" });
});

test("whom it is about merged into another: that one; taken back: refused", opts, async () => {
  const x = await world((r) => {
    r.P0012!.mergedInto = "P0001";
    r.P0010!.retracted = { at: AT, by: "user", reason: "omyl" };
  });
  const c = cut(x, "T0008");
  assert.deepEqual(c.task.subject, ["P0001"]);
  assert.ok(!c.ids.includes("P0012"));
  assert.throws(() => cut(x, "T0007"), { code: "task.hand-gone" });
});

test("a living person for another: not refused, told whom it is about, nothing of them goes", opts, async () => {
  const x = await world();
  const c = cut(x, "T0007");
  assert.deepEqual(c.about, ["P0010"]);
  assert.doesNotMatch(JSON.stringify(c.records), /Jitk|1990/u);
  assert.deepEqual(cut(x, "T0007", { audience: "own" }).about, []);
});

test("a story: the person's as it stands goes with a task to write it", opts, async () => {
  const x = await world((r) => {
    r.T0001!.level = "narrate";
    r.T0001!.kind = "story";
  });
  assert.equal(get(cut(x, "T0001"), "P0001").story?.text, "Vyprávění o Vojtěchovi.");
});

test("a conflict: whom it is about whole, the conflict with it", opts, async () => {
  const x = await world((r) => {
    r.X0001 = { title: "Dvě data křtu", subject: ["P0001"], claims: [{ source: "S0001", value: "1850" }, { source: "S0002", value: "1851" }], state: "open", notes: [] };
    r.T0001!.subject = ["X0001"];
  });
  const c = cut(x, "T0001");
  assert.ok(c.whole.includes("P0001"));
  assert.deepEqual([of(c, "X"), of(c, "S")], [["X0001"], ["S0001", "S0002", "S0003"]]);
});

test("a hypothesis about a living person stays, the dead of the task go without it", opts, async () => {
  const x = await world((r) => {
    r.H0001 = { question: "Je Jitka Vymyšlená vnučka?", subject: ["P0010", "P0001"], variants: [{ label: "A", claim: "ano", support: [], against: [] }, { label: "B", claim: "ne", support: [], against: [] }], state: "open", notes: [] };
  });
  const c = cut(x, "T0001");
  assert.deepEqual(of(c, "H"), []);
  assert.deepEqual(of(cut(x, "T0001", { audience: "own" }), "H"), ["H0001"]);
});

test("a house: it, its place, who held it by name — a living resident is not told of", opts, async () => {
  const x = await world((r) => {
    r.A0001 = {
      place: "L0001", house: "5", numbers: [], timeline: [], maps: [], passed: [], manual: [], unknown: [], archiveOnly: [], notes: [], links: [],
      holders: [{ id: "h1", name: "Matěj Lhoták", person: "P0002", how: "inheritance", certainty: "high", sources: [{ source: "S0002" }], origin: "user" }],
      residents: [{ id: "r1", name: "Jitka Vymyšlená", person: "P0010", role: "other", certainty: "high", sources: [], origin: "user" }],
    };
    r.T0002!.subject = ["A0001"];
    r.T0002!.where = ["dům 5"];
  });
  const c = cut(x, "T0002");
  assert.deepEqual([of(c, "A"), of(c, "L"), c.named, c.hidden, of(c, "S")], [["A0001"], ["L0001", "L0002"], ["P0002"], [], ["S0002"]]);
  assert.doesNotMatch(JSON.stringify(c.records), /Jitk/u);
});

test("whoever is out of the cut is named, not linked, where they took part", opts, async () => {
  const x = await world((r) => {
    (r.P0006!.events as Raw[])[0]!.participants = [{ person: "P0020", role: "godparent" }];
  });
  const c = cut(x, "T0001");
  assert.deepEqual(get(c, "P0006").events[0].participants, [{ name: "Cizí Nesouvisející", role: "godparent" }]);
});

test("what may still name a living person is shown with its place; a dead namesake is told apart", opts, async () => {
  const x = await world((r) => {
    r.P0002!.notes = [{ at: AT, by: "user", text: "Vnučka J. a P. Vymyšlených psala. Telefon: 777 123 456. Dům Vymyšlených stojí dál." }];
  });
  const c = cut(x, "T0001");
  const texts = textsOf(c.records);
  assert.ok(sentences(texts).some((t) => t.id === "P0002" && t.path === "notes.1.text"));
  const l = leftovers(x.tree, texts, c.living);
  assert.deepEqual(l.names.filter((n) => n.id === "P0002").map((n) => [n.path, n.of]), [["notes.1.text", ["P0010"]]]);
  assert.equal(l.surnames.length, 1);
  assert.equal(l.surnames[0]!.dead, true); // her dead father and sister bore it too
  assert.ok(l.surnames[0]!.at.some((p) => p.id === "P0002" && /Dům Vymyšlených/u.test(p.words)));
  assert.deepEqual(l.phones.map((p) => p.id), ["P0002"]);
});
