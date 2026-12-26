// What taking in the result of a task would do (spec 201 U5, core/taskplan.ts): each case of a result beside the
// research as it is now, field by field; nothing is written. Made-up names only (Lhoták, Lhota).

import { test } from "node:test";
import assert from "node:assert/strict";
import { hasGit } from "../helpers.ts";
import { AT, event, family, image, person, search, source, task, type Raw } from "./task-cut.helpers.ts";
import { filled, handedWorld, offered, RESULT, short } from "./task-accept.helpers.ts";
import { wentOut } from "../../src/core/taskbase.ts";
import { emptyPlan, planResult } from "../../src/core/taskplan.ts";
import { handedOver, openResult } from "../../src/core/taskresultin.ts";
import type { Event, Hypothesis, Task } from "../../src/core/model.ts";

const opts = { skip: !hasGit };
const list = (r: Raw, name: string): Raw[] => r[name] as Raw[];
/** The fact of a kind. */
const of = (r: Raw, kind: string): Raw => list(r, "events").find((e) => e.kind === kind)!;
const cite = (id: string): Raw => ({ source: id });
const scan = (r: Record<string, Raw>, content = "nový sken") => (r.M900001 = image(content, { recordset: "B0001", image: 7 }));
const found = (r: Record<string, Raw>, more: Raw = {}) => (r.S900001 = source("Křest Matěje", { recordset: "B0001", media: ["M900001"], folio: "12", ...more }));

test("nothing done there is an empty plan, however the lines of a text end", opts, async () => {
  const x = await offered({ before: (r) => (r.S0001!.transcript = "První řádek\nPříjmení Lhoták"), there: () => {} });
  assert.ok(emptyPlan(x.plan()));
  assert.ok(emptyPlan(x.plan({ there: (r) => (r.S0001!.transcript = "První řádek\r\nPříjmení Lhoták".normalize("NFD")) })));
  assert.equal(x.plan().hash, x.plan().hash);
  assert.match(x.plan().hash, /^[0-9a-f]{8}$/u);
});

test("what is empty here and went empty is filled in; new records go together, a search without a find too", opts, async () => {
  const x = await offered({
    there: (r) => {
      scan(r);
      found(r);
      r.Q900001 = search("T0001", ["B0001"]);
      Object.assign(of(r.P0002!, "BIRT"), { place: "Lhota", citations: [cite("S900001")] });
      list(r.P0002!, "events").push(event("E900001", "OCCU", "1845", "S900001", { value: "kovář" }));
      list(r.F0001!, "children").push({ person: "P900001", relation: "birth" });
      r.P900001 = person("Tobiáš", "Lhoták", "M");
      list(r.S0001!, "notes").push({ at: AT, by: "research", text: "Druhá strana nečitelná." });
      r.B0001!.callNumber = "N 12";
    },
  });
  const p = x.plan();
  assert.deepEqual(short(p), []);
  assert.deepEqual(p.fresh.map((r) => r.id), ["M900001", "P900001", "Q900001", "S900001"]);
  assert.deepEqual(filled(p), ["B0001 callNumber N 12", "F0001 children", "P0002 events.citations", "P0002 events.place Lhota", "S0001 notes"]);
  assert.deepEqual(p.added.find((e) => e.field === "events.place")!.cites, [cite("S900001")]);
  assert.deepEqual(p.facts.map((f) => [f.id, f.fact.kind]), [["P0002", "OCCU"]]);
});

test("a value nobody touched here is a change to say yes to, with its source; each field by itself", opts, async () => {
  const x = await offered({
    there: (r) => {
      scan(r);
      found(r);
      Object.assign(of(r.P0002!, "BIRT"), { date: "12 MAR 1821", status: "proven", citations: [cite("S900001")] });
      list(r.P0002!, "names")[0]!.given = "Matyáš";
    },
    here: (r) => {
      // another value of the same person, and the same one the same way
      of(r.P0002!, "DEAT").date = "1881";
      list(r.P0002!, "notes").push({ at: AT, by: "user", text: "Zde." });
    },
  });
  const p = x.plan();
  assert.deepEqual(short(p).map((s) => s.replace(/ E\d+/u, "")), ["1 change P0002 names.given Matěj → Matyáš", "2 change P0002 events.date 1820 → 12 MAR 1821"]);
  assert.deepEqual(p.items[1]!.cites, [cite("S900001")]);
  assert.deepEqual(p.items[1]!.status, { from: "possible", to: "proven" });
  assert.deepEqual(filled(p), []);
});

test("both changed it: the same way nothing, otherwise a conflict; what went and is not known for sure too", opts, async () => {
  const there = (r: Record<string, Raw>) => void Object.assign(of(r.P0002!, "BIRT"), { date: "1821", place: "Horní Lhota" });
  const x = await offered({ there, here: (r) => void Object.assign(of(r.P0002!, "BIRT"), { date: "1821", place: "Lhotka" }) });
  assert.deepEqual(short(x.plan()).map((s) => s.replace(/ E\d+/u, "")), ["1 both P0002 events.place Lhotka → Horní Lhota"]);
  const y = await offered({ there });
  assert.deepEqual(y.plan({ unsure: ["P0002"] }).items.map((i) => [i.sort, i.field]), [["both", "events.date"]]);
});

test("a fact a person has once comes as a change of the one here, never as a second one; the very same adds its source", opts, async () => {
  const x = await offered({
    there: (r) => {
      scan(r);
      found(r);
      list(r.P0002!, "events").push(event("E900001", "BIRT", "1819", "S900001"), event("E900002", "DEAT", "1880", "S900001"));
    },
  });
  const p = x.plan();
  assert.deepEqual(p.facts, []);
  assert.deepEqual(short(p).map((s) => s.replace(/ E\d+/u, "")), ["1 change P0002 events.date 1820 → 1819"]);
  assert.equal(p.items[0]!.fact, x.tree.get<{ events: Event[] } & Task>("P0002")!.events[0]!.id);
  assert.deepEqual(p.items[0]!.cites!.map((c) => c.source), ["S900001"]);
  assert.deepEqual(filled(p), ["P0002 events.citations"]);
  // added here meanwhile, another one there
  const y = await offered({
    there: (r) => void list(r.P0012!, "events").push(event("E900001", "BURI", "1871")),
    here: (r) => void list(r.P0012!, "events").push(event("E0990", "BURI", "1872")),
  });
  assert.deepEqual(short(y.plan()), ["1 both P0012 events.date E0990 1872 → 1871"]);
});

test("taken back here meanwhile, a fact or a whole record: said, not written; merged: compared with the one it is now", opts, async () => {
  const retracted = { at: AT, reason: "jiný člověk" };
  const x = await offered({
    there: (r) => {
      of(r.P0002!, "BIRT").date = "1821";
      r.P0003!.sex = "U";
      of(r.P0005!, "BIRT").date = "1796";
    },
    here: (r) => {
      Object.assign(of(r.P0002!, "BIRT"), { status: "retracted", retracted });
      r.P0003!.retracted = retracted;
      Object.assign(r.P0005!, { retracted, mergedInto: "P0020" });
      list(r.P0020!, "events").push(structuredClone(of(r.P0005!, "BIRT")));
      list(r.P0005!, "events").splice(0, 1);
    },
  });
  assert.deepEqual(x.plan().items.map((i) => [i.sort, i.id, i.field]), [["change", "P0020", "events.date"], ["gone", "P0002", "events"], ["gone", "P0003", ""]]);
});

test("taken back there: proposed with its reason, never done; a link that is missing too, unless nobody there saw it", opts, async () => {
  const x = await offered({ there: () => {} });
  const birth = x.tree.get<{ events: Event[] } & Task>("P0003")!.events[0]!.id;
  const removed = [{ id: birth, of: "P0003", reason: "jiná Dorota" }, { id: "F0002", reason: "omyl" }, { id: "P0004", reason: "", into: "P0002" }, { id: "S900001", reason: "" }, { id: "T0001", reason: "done" }];
  const p = x.plan({ removed, there: (r) => (r.S0001!.media = []) });
  assert.deepEqual(p.items.map((i) => [i.sort, i.id, i.field, i.reason ?? i.into]), [["back", "F0002", "", "omyl"], ["back", "P0003", "events", "jiná Dorota"], ["back", "P0004", "", "P0002"], ["back", "S0001", "media", undefined]]);
  assert.deepEqual(x.plan({ leftOut: ["source.media"], there: (r) => (r.S0001!.media = []) }).items, []);
});

test("what the person gave or confirmed is a conflict whatever is said yes to", opts, async () => {
  const x = await offered({
    before: (r) => {
      of(r.P0002!, "BIRT").origin = { by: "user" };
      of(r.P0003!, "BIRT").confirmed = { at: AT, by: "user" };
      r.P0004!.sexOrigin = { by: "user" };
      list(r.P0005!, "names")[0]!.origin = { by: "user" };
      of(r.P0006!, "BIRT").origin = { by: "user" };
    },
    there: (r) => {
      scan(r);
      found(r);
      of(r.P0002!, "BIRT").date = "1821";
      of(r.P0003!, "BIRT").date = "1826";
      r.P0004!.sex = "F";
      list(r.P0005!, "names")[0]!.given = "Bára";
      // filled in on a record: it says more, nothing otherwise
      Object.assign(of(r.P0006!, "BIRT"), { place: "Lhota", citations: [cite("S900001")] });
      of(r.P0002!, "DEAT").place = "Lhota";
    },
  });
  const p = x.plan();
  assert.deepEqual(p.items.map((i) => [i.sort, i.id, i.field]), [["user", "P0002", "events.date"], ["user", "P0003", "events.date"], ["user", "P0004", "sex"], ["user", "P0005", "names.given"]]);
  assert.deepEqual(filled(p), ["P0002 events.place Lhota", "P0006 events.citations", "P0006 events.place Lhota"]);
});

test("a text that went shortened, a value that did not go: words for a note, never written over the one here", opts, async () => {
  const x = await offered({
    before: (r) => (r.S0001!.title = "Křest 1850, kmotra Jitka Vymyšlená"),
    there: (r) => {
      assert.doesNotMatch(String(r.S0001!.title), /Jitka/u);
      r.S0001!.title = "Křest Vojtěcha 1850";
    },
  });
  const p = x.plan();
  assert.deepEqual(p.items, []);
  assert.deepEqual(p.notes.map((n) => [n.why, n.id, n.field, n.to]), [["short", "S0001", "title", "Křest Vojtěcha 1850"]]);
});

test("a new person like one here is asked about, one of another life is not", opts, async () => {
  const x = await offered({
    there: (r) => {
      r.P900001 = person("Cizí", "Nesouvisející", "M", 1841);
      r.P900002 = person("Cizí", "Nesouvisející", "M", 1790);
      r.P900003 = person("Hedvika", "Zcelajiná", "F", 1841);
    },
  });
  const p = x.plan();
  assert.deepEqual(p.items.map((i) => [i.sort, i.id, i.like]), [["possible", "P900001", "P0020"]]);
  assert.equal(p.fresh.length, 3);
});

test("what is here already goes under its number here: a scan by its content, a source on it, a place, an archive, a couple", opts, async () => {
  const x = await offered({
    before: (r) => {
      Object.assign(r.S0002!, { date: "5 MAY 1840", transcript: "Lhota, dne 5. května, Cizí syn Nesouvisejícího" });
      r.F0009 = family(["P0020", "P0012"], []);
      r.L0009 = { names: [{ name: "Обухов" }], jurisdictions: [], notes: [] };
    },
    there: (r) => {
      r.M900001 = image("dva", { recordset: "B0001", image: 6 });
      r.S900001 = source("Nesouvisející 1840", { recordset: "B0001", media: ["M900001"], date: "5 MAY 1840", transcript: "Lhota dne 5. května Cizí syn Nesouvisejícího, kovář", folio: "6" });
      r.S900002 = source("Jiný křest", { recordset: "B0001", media: ["M900001"], date: "7 MAY 1840", transcript: "Lhota, dne 7. května, Hedvika" });
      r.L900001 = { names: [{ name: "ОБУХОВ" }], jurisdictions: [], notes: [] };
      r.R900001 = { name: "ZKUSEBNI ARCHIV", automation: "unknown", notes: [] };
      list(r.P0002!, "events").push(event("E900001", "OCCU", "1840", "S900001", { value: "kovář" }));
    },
  });
  const p = x.plan();
  assert.deepEqual(p.known, [{ id: "L900001", is: "L0009" }, { id: "M900001", is: "M0002" }, { id: "R900001", is: "R0001" }, { id: "S900001", is: "S0002" }]);
  assert.deepEqual(p.fresh.map((r) => r.id), ["S900002"]);
  assert.deepEqual((p.fresh[0] as { media?: string[] }).media, ["M0002"]);
  assert.equal(p.facts[0]!.fact.citations[0]!.source, "S0002");
  assert.deepEqual(filled(p), ["S0002 folio 6"]);
  assert.deepEqual(p.notes.map((n) => [n.why, n.id, n.field]), [["reading", "S0002", "transcript"]]);
});

test("a conclusion without a scan of its source comes as a lead from another person, as it is from the own computer", opts, async () => {
  const there = (r: Record<string, Raw>) => {
    found(r, { media: undefined });
    list(r.P0002!, "events").push(event("E900001", "OCCU", "1845", "S900001", { value: "kovář" }));
    r.P900001 = person("Hedvika", "Zcelajiná", "F", undefined, undefined, { events: [event("E900002", "BIRT", "1840", "S900001")] });
    Object.assign(of(r.P0003!, "BIRT"), { status: "probable", citations: [cite("S900001")] });
  };
  const x = await offered({ there, absent: ["M900001"] });
  const p = x.plan();
  assert.deepEqual(p.lowered.map((l) => [l.id, l.from]), [["P0003", "probable"], ["P0002", "proven"], ["P900001", "proven"]].sort());
  assert.equal(p.facts[0]!.fact.status, "lead");
  assert.deepEqual(p.absent, ["M900001"]);
  const y = await offered({ there, to: "own" });
  const q = y.plan();
  assert.deepEqual(q.lowered, []);
  assert.equal(q.facts[0]!.fact.status, "proven");
});

test("never from another person: what they confirmed, decided, a lesson, a finished story, the state of other tasks", opts, async () => {
  const variants = [{ label: "A", claim: "křest ve Lhotě", support: [], against: [] }, { label: "B", claim: "křest jinde", support: [], against: [] }];
  const hypothesis = (more: Raw = {}): Raw => ({ question: "Kde byl křest?", subject: ["P0001"], variants, state: "open", notes: [], ...more });
  const decided = { state: "decided", chosen: "A", decision: "Lhota podle matriky", decidedAt: AT };
  const there = (r: Record<string, Raw>) => {
    Object.assign(r.H0001!, decided);
    r.H900001 = hypothesis({ question: "Jiná?", ...decided });
    r.K900001 = { scope: "recordset", target: "B0001", rule: "Rejstřík vpředu.", notes: [] };
    r.T900001 = task(["P0001"], ["B0001"], { what: "Dohledat svatbu" });
    list(r.P0002!, "events").push(event("E900001", "OCCU", "1845", undefined, { value: "kovář", confirmed: { at: AT, by: "user" }, origin: { by: "user" } }));
    r.P0002!.story = { text: "Nové vyprávění.", status: "final", facts: [], at: AT, by: "agent" };
    Object.assign(r.T0001!, { result: "nalezeno", notes: [{ at: AT, by: "research", text: "Projito." }] });
  };
  const before = (r: Record<string, Raw>) => (r.H0001 = hypothesis());
  const x = await offered({ before, there });
  const p = x.plan();
  assert.deepEqual(p.notes.map((n) => [n.why, n.id]), [["decision", "H0001"], ["decision", "H900001"], ["lesson", "K900001"]]);
  assert.deepEqual(p.fresh.map((r) => [r.id, (r as Hypothesis).state, (r as Hypothesis).decision]), [["H900001", "open", undefined]]);
  assert.deepEqual(p.items.map((i) => [i.sort, i.id, i.field]), [["task", "T900001", ""]]);
  assert.deepEqual(filled(p), ["P0002 story"]);
  assert.deepEqual([p.facts[0]!.fact.confirmed, p.facts[0]!.fact.origin], [undefined, undefined]);
  assert.equal(p.work.result, "nalezeno");
  assert.equal(p.work.notes.length, 1);
  // the own computer: the decision and the lesson come, the task is still asked about
  const y = await offered({ before, there, to: "own" });
  const q = y.plan();
  assert.deepEqual(q.notes, []);
  assert.deepEqual(q.fresh.map((r) => r.id), ["H900001", "K900001"]);
  assert.deepEqual(q.items.map((i) => [i.sort, i.id, i.field]), [["change", "H0001", "decision"], ["task", "T900001", ""]]);
});

test("a fact of this research that did not go with the task is no fact of its result", opts, async () => {
  const x = await offered({ there: (r) => void list(r.P0002!, "events").push(event("E0777", "OCCU", "1845", undefined, { value: "kovář" })) });
  assert.throws(() => x.plan(), { code: "task.accept-bad" });
});

/** A result taken in, as strom will write it: its number on the hand-over, what it wrote. */
const taken = (r: Record<string, Raw>, more: Raw, seq = 1) => {
  const h = list(r.T0001!, "handovers").at(-1)!;
  h.results = [...((h.results as Raw[] | undefined) ?? []), { id: `00000000-0000-4000-8000-00000000000${seq}`, seq, at: AT, ...more }];
};

test("the same result again: only what was left; a later one: only what is new since; an earlier one refused; taken back: as at first", opts, async () => {
  const first = (r: Record<string, Raw>) => {
    scan(r);
    found(r);
    of(r.P0002!, "BIRT").date = "1821";
    of(r.P0003!, "BIRT").date = "1826";
  };
  const x = await offered({ there: first });
  const p = x.plan();
  assert.equal(p.items.length, 2);
  const git = await import("../../src/core/git.ts");
  const head = git.head(x.tree.root);
  x.write((r) => {
    r.M0901 = image("nový sken", { recordset: "B0001", image: 7 });
    r.S0901 = source("Křest Matěje", { recordset: "B0001", media: ["M0901"], folio: "12" });
    of(r.P0002!, "BIRT").date = "1821";
    taken(r, { head, ids: { M900001: "M0901", S900001: "S0901" }, left: [p.items[1]!.key] });
  });
  const again = x.plan();
  assert.equal(again.again?.at, AT);
  assert.deepEqual(again.fresh, []);
  assert.deepEqual(again.items.map((i) => [i.n, i.sort, i.id, i.before]), [[1, "change", "P0003", true]]);

  const second = (r: Record<string, Raw>) => {
    first(r);
    r.S900001!.transcript = "Lhota 1821";
    of(r.P0002!, "BIRT").date = "12 MAR 1821";
    r.S900002 = source("Druhý křest", { recordset: "B0001", folio: "13" });
    list(r.S900002, "notes").push({ at: AT, by: "research", text: "Srovnat s S900001." });
  };
  const later = x.plan({ there: second, seq: 2 });
  assert.deepEqual(later.since, { seq: 1, at: AT });
  assert.deepEqual(later.fresh.map((r) => r.id), ["S900002"]);
  assert.equal((later.fresh[0] as unknown as { notes: { text: string }[] }).notes[0]!.text, "Srovnat s S0901.");
  assert.deepEqual(filled(later), ["S0901 transcript Lhota 1821"]);
  assert.deepEqual(later.items.map((i) => [i.sort, i.id, i.from, i.to, i.before]), [["change", "P0002", "1821", "12 MAR 1821", undefined], ["change", "P0003", "1825", "1826", true]]);

  // changed here since the first one was taken in: the first one's value is nothing new
  x.write((r) => void (of(r.P0002!, "BIRT").date = "1822"));
  assert.deepEqual(x.plan({ seq: 2 }).items.map((i) => i.id), ["P0003"]);

  x.write((r) => taken(r, { head: git.head(x.tree.root) }, 2));
  assert.throws(() => x.plan(), { code: "task.accept-older" });
  x.write((r) => {
    for (const y of list(r.T0001!, "handovers").at(-1)!.results as Raw[]) y.undone = { at: AT, by: "user" };
    r.S0901!.retracted = r.M0901!.retracted = { at: AT, reason: "vráceno" };
  });
  const anew = x.plan();
  assert.equal(anew.again, undefined);
  assert.deepEqual(anew.fresh.map((r) => r.id), ["M900001", "S900001"]);
});

test("the task done, dropped or taken back here meanwhile: said, the rest is offered the same", opts, async () => {
  const there = (r: Record<string, Raw>) => void (of(r.P0002!, "BIRT").date = "1821");
  const x = await offered({ there });
  const off = (state: string) => (r: Record<string, Raw>) => void ["waitingOn", "wait", "sent", "handed"].reduce((t, k) => (delete t[k], t), Object.assign(r.T0001!, { state }));
  assert.equal(x.plan().meanwhile, undefined);
  x.write((r) => {
    off("open")(r);
    list(r.T0001!, "handovers")[0]!.back = { at: AT, by: "user" };
  });
  assert.deepEqual([x.plan().meanwhile, x.plan().items.length], ["back", 1]);
  for (const state of ["done", "dropped"]) {
    x.write(off(state));
    assert.deepEqual([x.plan().meanwhile, x.plan().items.length], [state, 1]);
  }
});

test("the kept results of format 1 make the plan they made when the format was made", opts, async () => {
  for (const to of ["person", "own"] as const) {
    const { tree } = await handedWorld(to);
    const file = openResult(RESULT[to]);
    const h = handedOver(tree, file.manifest, []);
    const base = wentOut(tree, h, file.manifest);
    assert.ok([...Object.keys(file.manifest.changed), "P0001", "T0001", "S0002"].every((id) => !base.records.has(id) || base.sure(id)));
    const p = planResult(tree, h, file.manifest, file.take(h.audience, base.records), base);
    assert.deepEqual(
      [p.fresh.map((r) => r.id), p.facts.map((f) => `${f.id} ${f.fact.kind}`), filled(p), p.items.map((i) => `${i.sort} ${i.id} ${i.fact} ${i.reason}`), p.work.result, p.texts.map((t) => t.name), p.lowered.length + p.notes.length],
      to === "person" ? [["M900001", "Q900001", "S900001"], ["P0002 BAPM"], [], ["back P0003 E0005 jiná Dorota"], "nalezeno", [], 0] : [[], [], ["S0002 transcript Lhota, 5. Mai 1840."], [], "nalezeno", ["Lhota.md"], 0],
    );
  }
});

test("a history that does not hold how the task went cannot tell what is new: refused, nothing guessed", opts, async () => {
  const { tree } = await handedWorld("person", { head: "0".repeat(40) });
  const file = openResult(RESULT.person);
  assert.throws(() => wentOut(tree, handedOver(tree, file.manifest, []), file.manifest), { code: "task.accept-base" });
});
