// A new person of the result of a task who may be one of this research (spec 201 U5b): the person says they are one
// (`--same`) and what came with them is laid beside the one here — nothing that stands here is written over, nobody is
// there twice. On one's own computer nobody has to say it at once: the person is written and the question is open in the
// research, once. Made-up names only (Lhoták, Lhota).

import { test } from "node:test";
import assert from "node:assert/strict";
import { hasGit } from "../helpers.ts";
import { AT, event, family, person, source, task, type Raw } from "./task-cut.helpers.ts";
import { fact, filled, list, now, numbers, of, offered, results, short, sound, untouched, type Offer } from "./task-accept.helpers.ts";
import type { Conflict, Family, Hypothesis, Person, Task } from "../../src/core/model.ts";
import { theirsOf, theirsView } from "../../src/core/theirs.ts";
import type { Tree } from "../../src/core/tree.ts";

const opts = { skip: !hasGit };

/** Prokop is here with a year alone; there he was found again: where he was born, what he did, whose son he is, his couple, work about him. */
const work: Offer = {
  before: (r) => {
    r.P0021 = person("Prokop", "Lhoták", "M", 1853);
  },
  there: (r) => {
    r.S900001 = source("Křest Prokopa", { recordset: "B0001", folio: "12", media: ["M0001"] });
    r.P900001 = person("Prokop", "Lhoták", "M", undefined, undefined, {
      events: [event("E900001", "BIRT", "1853", "S900001", { place: "Lhota" }), event("E900002", "OCCU", "1880", "S900001", { value: "kovář" })],
    });
    list(r.F0001!, "children").push({ person: "P900001", relation: "birth" });
    r.F900001 = family(["P900001"], []);
    r.T900001 = task(["P900001"], ["B0001"], { what: "Dohledat svatbu P900001" });
  },
};
const prokops = (t: Tree): string[] => t.list<Person>("person").filter((p) => p.names[0]!.given === "Prokop").map((p) => p.id);

test("said to be one of here: nobody comes twice, what was missing is filled in, every link leads to the one here", opts, async () => {
  const x = await offered(work);
  try {
    const plan = x.plan();
    assert.deepEqual(plan.items.map((i) => [i.sort, i.id, i.like]), [["possible", "P900001", "P0021"], ["task", "T900001", undefined]]);
    // the task is written too, though its number of the person, and so its key, is another one once they are joined
    const r = x.accept({}, { same: numbers(plan, "possible"), take: "all" });
    const t = now(x);
    const ids = results(t)[0]!.ids!;
    assert.equal(ids.P900001, "P0021");
    assert.deepEqual(prokops(t), ["P0021"]);
    assert.ok(!r.created.some((id) => id.startsWith("P")));
    const born = fact(t, "P0021");
    assert.deepEqual([born.date, born.place, born.citations.map((c) => c.source)], ["1853", "Lhota", [ids.S900001]]);
    assert.deepEqual([fact(t, "P0021", "OCCU").value, t.get<Person>("P0021")!.events.length], ["kovář", 2]);
    assert.deepEqual(t.get<Family>("F0001")!.children.map((c) => c.person), ["P0001", "P0021"]);
    assert.deepEqual(t.get<Family>(ids.F900001!)!.partners, ["P0021"]);
    const made = t.get<Task>(ids.T900001!)!;
    assert.deepEqual([made.subject, made.what], [["P0021"], "Dohledat svatbu P0021"]);
    assert.equal(r.left, 0);
    await sound(x);
    // known to a later result: nothing of it a second time, what is new of them is
    assert.deepEqual([short(x.plan({ seq: 2 })), x.plan({ seq: 2 }).facts, filled(x.plan({ seq: 2 })), x.plan({ seq: 2 }).fresh], [[], [], [], []]);
    const more: Partial<Offer> = {
      seq: 2,
      there: (r) => {
        work.there(r);
        list(r.P900001!, "events").push(event("E900003", "DEAT", "1920", "S900001"));
        of(r.P900001!, "OCCU").place = "Lhota";
      },
    };
    const next = x.plan(more);
    assert.deepEqual([short(next), next.facts.map((f) => [f.id, f.fact.kind]), filled(next)], [[], [["P0021", "DEAT"]], ["P0021 events.place Lhota"]]);
    x.accept(more);
    assert.deepEqual([prokops(now(x)), fact(now(x), "P0021", "DEAT").date, fact(now(x), "P0021", "OCCU").place], [["P0021"], "1920", "Lhota"]);
    await sound(x);
  } finally {
    x.w.cleanup();
  }
});

test("where the two differ the value of here stays, the user's or not; what only came up by joining them waits, no conflict of it", opts, async () => {
  for (const origin of [undefined, { by: "user" }]) {
    const x = await offered({
      before: (r) => {
        r.P0021 = person("Prokop", "Lhoták", "M", 1854);
        Object.assign(of(r.P0021, "BIRT"), origin ? { origin } : {});
      },
      there: (r) => {
        work.there(r);
        // the same person under another writing of the surname: a name more
        list(r.P900001!, "names")[0]!.surname = "Lhotak";
      },
    });
    try {
      const plan = x.plan();
      const r = x.accept({}, { same: numbers(plan, "possible"), take: "all" });
      let t = now(x);
      const p = t.get<Person>("P0021")!;
      assert.deepEqual([fact(t, "P0021").date, fact(t, "P0021").origin, p.names.map((n) => n.surname)], ["1854", origin, ["Lhoták", "Lhotak"]]);
      assert.deepEqual([r.conflicts, r.noted, t.list<Conflict>("conflict").length], [[], 0, 0]);
      // it waits: the same file shows it, here with nothing the person said of it yet
      assert.ok(results(t)[0]!.left!.some((k) => k.includes("events.date")));
      const again = x.plan();
      assert.equal(again.items.length, r.left);
      // and whatever is said yes to then, it is a conflict
      x.accept({}, { take: "all" });
      t = now(x);
      assert.deepEqual([fact(t, "P0021").date, t.list<Conflict>("conflict").map((c) => [c.subject[0], c.edit?.date])], ["1854", [["P0021", "1853"]]]);
      assert.deepEqual(prokops(t), ["P0021"]);
      await sound(x);
    } finally {
      x.w.cleanup();
    }
  }
});

test("one's own computer, nothing said: the person is written and whether they are one is asked in the research, once", opts, async () => {
  const x = await offered({ ...work, to: "own" });
  try {
    const r = x.accept();
    let t = now(x);
    const id = results(t)[0]!.ids!.P900001!;
    assert.deepEqual([r.asked, prokops(t)], [1, ["P0021", id]]);
    const asked = (t: Tree) => t.list<Hypothesis>("hypothesis").map((h) => [h.state, h.subject, h.variants.flatMap((v) => v.links ?? [])]);
    const once = [["open", [id, "P0021"], [{ kind: "same", persons: [id, "P0021"] }]]];
    assert.deepEqual(asked(t), once);
    await sound(x);
    x.accept();
    x.accept({ seq: 2 });
    t = now(x);
    assert.deepEqual([asked(t), prokops(t)], [once, ["P0021", id]]);
    assert.deepEqual(short(x.plan({ seq: 3 })), []);
    await sound(x);
  } finally {
    x.w.cleanup();
  }
});

test("a number of --same that joins nobody new with one of here: refused, not a byte written", opts, async () => {
  const x = await offered({
    ...work,
    before: (r) => {
      work.before!(r);
      r.P0022 = person("Prokop", "Lhoták", "M", 1852);
    },
  });
  const wrong = { code: "task.accept-number" };
  try {
    const plan = x.plan();
    const [a, b] = numbers(plan, "possible") as [number, number];
    assert.deepEqual(plan.items.filter((i) => i.sort === "possible").map((i) => i.like), ["P0021", "P0022"]);
    untouched(x, () => {
      // one person two of here
      assert.throws(() => x.accept({}, { same: [a, b] }), wrong);
      // another kind of number, a yes that is none for a person
      assert.throws(() => x.accept({}, { same: numbers(plan, "task") }), wrong);
      assert.throws(() => x.accept({}, { take: [a] }), wrong);
    });
    // nothing said of them: taken in as a new person, both are of here from then on
    x.accept();
    const later = x.plan({ seq: 2 });
    const both = numbers(later, "possible");
    assert.equal(both.length, 2, short(later).join("\n"));
    untouched(x, () => assert.throws(() => x.accept({ seq: 2 }, { same: [both[0]!] }), (e: { code?: string; hint?: string }) => e.code === "task.accept-number" && /strom person merge/u.test(e.hint ?? "")));
  } finally {
    x.w.cleanup();
  }
});

test("two new people alike are not one of here together: the second number is refused", opts, async () => {
  const x = await offered({
    ...work,
    there: (r) => {
      work.there(r);
      r.P900002 = person("Prokop", "Lhoták", "M", 1854) as Raw;
      list(r.P900002, "events")[0]!.id = "E900009";
    },
  });
  try {
    const plan = x.plan();
    assert.equal(numbers(plan, "possible").length, 2, short(plan).join("\n"));
    untouched(x, () => assert.throws(() => x.accept({}, { same: numbers(plan, "possible") }), { code: "task.accept-number" }));
  } finally {
    x.w.cleanup();
  }
});

const CITED = [{ source: "S900001", locator: "fol. 12" }];
const OWN = "Podle babičky uměl číst i psát a měl hospodu.";
const THEIR = "Zapsáno u křtu, kmotrem byl mlynář z Lhoty.";
/** Prokop is here with a note of the research's own; there the same name with its source, a note and a fact of theirs. */
const named: Offer = {
  before: (r) => {
    r.P0021 = person("Prokop", "Lhoták", "M", 1853, undefined, { notes: [{ at: AT, by: "user", text: OWN }] });
    of(r.P0021, "BIRT").note = OWN;
  },
  there: (r) => {
    work.there(r);
    Object.assign(list(r.P900001!, "names")[0]!, { citations: CITED, status: "proven" });
    Object.assign(r.P900001!, { notes: [{ at: AT.replace("T03", "T04"), by: "user", text: THEIR }] });
    of(r.P900001!, "OCCU").note = THEIR;
  },
};

test("what stood here at the person joined stays of here: only what came with the result is theirs", opts, async () => {
  const x = await offered(named);
  try {
    x.accept({}, { same: numbers(x.plan(), "possible"), take: "all" });
    let t = now(x);
    assert.deepEqual(results(t)[0]!.joined, ["P0021"]);
    const theirs = theirsOf(t)!;
    assert.deepEqual([theirs.of("P0021"), theirs.of(fact(t, "P0021").id), theirs.of(fact(t, "P0021", "OCCU").id)?.name], [undefined, undefined, t.get<Task>("T0001")!.handovers![0]!.to]);
    const read = theirsView(t).get<Person>("P0021")!;
    const said = (texts: string[]): string[] => texts.map((s) => (s === OWN || s === THEIR ? "as it is" : s.includes("“") ? "quoted" : s));
    assert.deepEqual(said(read.notes.map((n) => n.text)), ["as it is", "quoted"]);
    assert.deepEqual(said([fact(theirsView(t), "P0021").note!, fact(theirsView(t), "P0021", "OCCU").note!]), ["as it is", "quoted"]);
    // the next result, the same one again: nothing of here becomes theirs
    x.accept({}, { take: "all" });
    x.accept({ ...named, seq: 2 });
    t = now(x);
    assert.deepEqual([theirsOf(t)!.of("P0021"), theirsView(t).get<Person>("P0021")!.notes[0]!.text], [undefined, OWN]);
    await sound(x);
  } finally {
    x.w.cleanup();
  }
});

test("the same name with its source, of a person joined: one name, the source filled into it, once", opts, async () => {
  for (const at of [undefined, "decomposed", "a second name"] as const) {
    const x = await offered({
      ...named,
      before: (r) => {
        named.before!(r);
        if (at === "a second name") list(r.P0021!, "names").unshift({ given: "Prokop", surname: "Lhotka", kind: "alias" });
      },
      there: (r) => {
        named.there(r);
        if (at === "decomposed") list(r.P900001!, "names")[0]!.surname = "Lhoták".normalize("NFD");
      },
    });
    try {
      x.accept({}, { same: numbers(x.plan(), "possible"), take: "all" });
      const t = now(x);
      const source1 = results(t)[0]!.ids!.S900001;
      const names = t.get<Person>("P0021")!.names;
      assert.deepEqual(names.map((n) => [n.surname, n.citations?.map((c) => c.source), n.status]), [...(at === "a second name" ? [["Lhotka", undefined, undefined]] : []), ["Lhoták", [source1], "proven"]], String(at));
      assert.deepEqual([short(x.plan({ ...named, seq: 2 })), filled(x.plan({ ...named, seq: 2 }))], [[], []]);
      await sound(x);
    } finally {
      x.w.cleanup();
    }
  }
});
