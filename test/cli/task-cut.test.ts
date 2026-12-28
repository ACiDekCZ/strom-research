// What goes along with a task handed over (spec 201 U2b, core/taskcut.ts): the records its work needs, for each kind of
// what a task is about, never the whole research, with no link to a record left behind; for another person the living
// protected, their images left here. Made-up names only (Lhoták, Lhota).

import { test } from "node:test";
import assert from "node:assert/strict";
import { hasGit } from "../helpers.ts";
import type { Tree } from "../../src/core/tree.ts";
import type { AnyRecord } from "../../src/core/model.ts";
import { cutTask, type CutOptions, type TaskCut } from "../../src/core/taskcut.ts";
import { leftovers, sentences, textsOf } from "../../src/core/tasktexts.ts";
import { recordRefs, validateRecord } from "../../src/core/validate.ts";
import { AT, book, event, family, image, person, source, task, world, type Raw } from "./task-cut.helpers.ts";

const opts = { skip: !hasGit };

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

test("the record a living person's own fact stands on: every text naming them is shown, a dead namesake or not", opts, async () => {
  const x = await world((r) => {
    (r.P0010!.names as Raw[])[0]!.given = "Žofie";
    (r.P0013!.names as Raw[])[0]!.given = "Žofie";
    Object.assign(r.P0010!, { events: [event("E0091", "BIRT", "1950", undefined, { citations: [{ source: "S0001" }] })] });
    Object.assign(r.S0001!, {
      title: "Narození Žofie Vymyšlené", locator: "sken 4",
      transcript: "Dítě: Žofie, manželská dcera, porodní bába zkoušená z vedlejší obce, svědků bylo pět. Otec: Vymyšlený, kovář",
      translation: "Žofie Vymyšlená, dcera kováře; počasí v zápisu není",
    });
    r.P0002!.notes = [{ at: AT, by: "user", text: "Žofie Vymyšlená zemřela mladá." }];
  });
  const c = cut(x, "T0001");
  const texts = textsOf(c.records);
  const { names } = leftovers(x.tree, texts, c.living);
  assert.deepEqual(names.filter((n) => n.id === "S0001").map((n) => [n.path, n.of]), [["title", ["P0010"]], ["transcript", ["P0010"]], ["translation", ["P0010"]]]);
  // the place is the name itself; elsewhere the name is the dead one's as before
  assert.ok(names.every((n) => /^(?:Žofie|Vymyšlen)/u.test(texts.find((t) => t.id === n.id && t.path === n.path)!.text.slice(n.from, n.to))), JSON.stringify(names));
  assert.ok(!names.some((n) => n.id === "P0002"));
});

test("what may still name a living person knows a given name in another language of the registers; a dead one bears it too", opts, async () => {
  const left = async (sister: string) => {
    const x = await world((r) => {
      (r.P0010!.names as Raw[])[0]!.given = "Kateřina";
      (r.P0013!.names as Raw[])[0]!.given = sister;
      r.P0002!.notes = [{ at: AT, by: "user", text: "Catharina, nejmladší z rodiny Vymyšlených." }];
    });
    const c = cut(x, "T0001");
    return leftovers(x.tree, textsOf(c.records), c.living).names.filter((n) => n.id === "P0002").map((n) => n.of);
  };
  assert.deepEqual(await left("Alžběta"), [["P0010"]]);
  assert.deepEqual(await left("Katharina"), []);
});
