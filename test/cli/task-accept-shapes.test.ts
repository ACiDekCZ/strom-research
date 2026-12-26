// The shapes of a value that the result of a task cannot write as any other (spec 201 U5b), all of it said yes to: a
// household's fact is one event of several people, an approved story is locked, a place is no part of itself, a child
// is of one couple by birth, a name of the person's own is no question of who somebody is. What cannot be written
// stays to be decided; nothing the person gave is written over. Made-up names only (Lhoták, Lhota).

import { test } from "node:test";
import assert from "node:assert/strict";
import { hasGit } from "../helpers.ts";
import { AT, event, source, type Raw } from "./task-cut.helpers.ts";
import { alive, fact, filled, list, now, of, offered, results, short, sound, type Offer, type Offered } from "./task-accept.helpers.ts";
import type { Conflict, Family, Person, Place } from "../../src/core/model.ts";

const opts = { skip: !hasGit };

/** Taken in with a yes to all of it; nothing of here gone, the research sound. */
async function taken(o: Offer, look: (x: Offered, r: ReturnType<Offered["accept"]>) => Promise<void> | void): Promise<void> {
  const x = await offered(o);
  try {
    const before = alive(now(x));
    const r = x.accept({}, { take: "all" });
    const after = new Set(alive(now(x)));
    assert.deepEqual(before.filter((id) => !after.has(id)), []);
    await sound(x);
    await look(x, r);
  } finally {
    x.w.cleanup();
  }
}

// ------------------------------------------------------------------------------------------------------ a household

const HOME = ["P0001", "P0002", "P0003", "P0020"];
/** Four of one census sheet, P0020 not among those the task went with; `there`: what was changed on the copies of the other three. */
const household = (there: Raw, before: (r: Record<string, Raw>) => void = () => {}): Offer => ({
  before: (r) => {
    for (const id of HOME) list(r[id]!, "events").push(event("E0001", "CENS", "1880", "S0001", { share: { id: "Hx7Lhota" } }));
    before(r);
  },
  there: (r) => {
    r.S900001 = source("Sčítání", { kind: "census", recordset: "B0001", folio: "12", media: ["M0001"] });
    for (const id of HOME.slice(0, 3)) {
      const e = of(r[id]!, "CENS");
      Object.assign(e, there);
      list(e, "citations").push({ source: "S900001" });
    }
  },
});
const copies = (x: Offered): unknown[] => HOME.map((id) => fact(now(x), id, "CENS")).map((e) => [e.date, e.place, e.citations.map((c) => c.source)]);

test("a fact of a household: changed or filled in, it is the same on every copy, of those who did not go with the task too", opts, async () => {
  for (const [there, is] of [[{ date: "1881" }, ["1881", undefined]], [{ place: "Lhota" }, ["1880", "Lhota"]]] as const)
    await taken(household(there), (x, r) => {
      const s = results(now(x))[0]!.ids!.S900001;
      assert.deepEqual(copies(x), HOME.map(() => [...is, ["S0001", s]]));
      assert.deepEqual([r.conflicts, r.left, short(x.plan({ seq: 2 })), filled(x.plan({ seq: 2 }))], [[], 0, [], []]);
    });
});

test("any copy of it the person's: no copy is written, one conflict of the whole event, decided for all of them", opts, async () => {
  const mine: [string, Raw, Raw][] = [
    ["given on a copy that did not go", { date: "1881" }, { origin: { by: "user" } }],
    ["confirmed on a copy that did not go", { date: "1881" }, { confirmed: { at: AT, by: "user" } }],
    ["filled in where they confirmed it", { place: "Lhota" }, { confirmed: { at: AT, by: "user" } }],
    ["another value of theirs on it", { place: "Lhota" }, { date: "1879", origin: { by: "user" } }],
  ];
  for (const [what, there, own] of mine)
    await taken(household(there, (r) => void Object.assign(of(r.P0020!, "CENS"), own)), async (x, r) => {
      assert.deepEqual(copies(x), HOME.map((id) => [id === "P0020" ? (own.date ?? "1880") : "1880", undefined, ["S0001"]]), what);
      const open = now(x).list<Conflict>("conflict");
      assert.deepEqual(open.map((c) => [c.id, c.fact, c.proposal?.kind, c.edit?.date, c.edit?.place, c.edit?.cites?.length]), [[r.conflicts[0], "CENS", "user", there.date ?? "1880", there.place, 1]], what);
      assert.equal(r.noted, 0, what);
      assert.deepEqual([short(x.plan({ seq: 2 })), filled(x.plan({ seq: 2 }))], [[], []], what);
      if (what !== mine[0]![0]) return;
      await x.w.ok(["conflict", "resolve", r.conflicts[0]!, "--take", "research", "--reasoning", "zápis"], { tty: true });
      assert.deepEqual(copies(x).map((c) => (c as unknown[])[0]), HOME.map(() => "1881"));
    });
});

// --------------------------------------------------------------------------------------------------------- a story

const story = (text: string, waits?: string): Offer => ({
  before: (r) => {
    r.T0001!.level = "narrate";
    Object.assign(r.P0001!.story as Raw, { status: "final", ...(waits ? { draft: { text: waits, facts: [], at: AT, by: "agent" } } : {}) });
  },
  there: (r) => void ((r.P0001!.story as Raw).text = text),
});

test("an approved story stays as it is: another version waits beside it, never over one that waits there already", opts, async () => {
  const told = (x: Offered) => {
    const s = now(x).get<Person>("P0001")!.story!;
    return [s.status, s.text, s.draft?.text];
  };
  await taken(story("Jiné vyprávění."), (x, r) => {
    assert.deepEqual([told(x), r.left], [["final", "Vyprávění o Vojtěchovi.", "Jiné vyprávění."], 0]);
    // it waits for the person: a later result does not offer it again, another version it does
    assert.deepEqual(short(x.plan({ seq: 2 })), []);
    const third: Partial<Offer> = { seq: 2, there: story("Třetí vyprávění.").there };
    assert.equal(x.plan(third).items.length, 1);
    assert.equal(x.accept(third, { take: "all" }).left, 1);
    assert.equal(told(x)[2], "Jiné vyprávění.");
  });
  await taken(story("Jiné vyprávění.", "Čeká."), (x, r) => {
    assert.deepEqual([told(x), r.left], [["final", "Vyprávění o Vojtěchovi.", "Čeká."], 1]);
    assert.deepEqual(x.plan().items.map((i) => [i.sort, i.id, i.field]), [["change", "P0001", "story"]]);
  });
});

// ------------------------------------------------------------------------------------------------ names, links, letters

test("another name of the person's own is no question of who somebody is: a note, the name stays", opts, async () => {
  await taken(
    {
      before: (r) => void list(r.P0002!, "names").push({ given: "Matyáš", surname: "Lhoták", kind: "alias", origin: { by: "user" } }),
      there: (r) => void (list(r.P0002!, "names")[1]!.given = "Matouš"),
    },
    (x, r) => {
      const p = now(x).get<Person>("P0002")!;
      assert.deepEqual(p.names.map((n) => n.given), ["Matěj", "Matyáš"]);
      assert.deepEqual([r.conflicts, r.noted, p.notes.filter((n) => n.text.includes("Matouš")).length], [[], 1, 1]);
      assert.deepEqual(short(x.plan({ seq: 2 })), []);
    },
  );
});

test("a place that would be a part of itself: not written, changed or filled in; it stays to be decided", opts, async () => {
  const parents = (x: Offered) => ["L0001", "L0002"].map((id) => now(x).get<Place>(id)!.parent);
  // the district has none here: filled in, through a new place
  await taken(
    {
      there: (r) => {
        r.L900001 = { names: [{ name: "Nová Lhota" }], parent: "L0001", jurisdictions: [], notes: [] };
        r.L0002!.parent = "L900001";
      },
    },
    (x, r) => {
      assert.deepEqual([parents(x), r.filled, r.left], [["L0002", undefined], 0, 1]);
      assert.equal(now(x).get<Place>(results(now(x))[0]!.ids!.L900001!)!.parent, "L0001");
      assert.equal(x.plan().added.length, 1);
    },
  );
  // it has one: a change
  await taken(
    {
      before: (r) => {
        r.L0004 = { names: [{ name: "Zkušební kraj" }], jurisdictions: [], notes: [] };
        r.L0002!.parent = "L0004";
      },
      there: (r) => void (r.L0002!.parent = "L0001"),
    },
    (x, r) => {
      assert.deepEqual([parents(x), r.changes, r.left], [["L0002", "L0004"], 0, 1]);
      assert.deepEqual(short(x.plan()), ["1 change L0002 parent L0004 → L0001"]);
    },
  );
});

test("a child of another couple by birth, a parent who is a descendant: not written, they stay to be decided", opts, async () => {
  await taken(
    {
      before: (r) => void list(r.F0001!, "children").push({ person: "P0013", relation: "foster" }),
      there: (r) => {
        list(r.F0001!, "children")[1]!.relation = "birth";
        r.F0002!.partners = ["P0001", "P0005"];
      },
    },
    (x, r) => {
      const t = now(x);
      assert.deepEqual(t.get<Family>("F0001")!.children[1], { person: "P0013", relation: "foster" });
      assert.deepEqual(t.get<Family>("F0002")!.partners, ["P0004", "P0005"]);
      assert.deepEqual([r.changes, r.left, x.plan().items.map((i) => [i.sort, i.id])], [0, 2, [["change", "F0001"], ["change", "F0002"]]]);
    },
  );
});

test("letters in parts and another script: the same word is no change, what is written is composed", opts, async () => {
  const place = "Долний Лготёв";
  await taken(
    {
      before: (r) => void (of(r.P0004!, "BIRT").place = "Dolní Lhota"),
      there: (r) => {
        list(r.P0004!, "names")[0]!.given = "Šimon".normalize("NFD");
        of(r.P0004!, "BIRT").place = "Dolní Lhota".normalize("NFD");
        of(r.P0001!, "BIRT").place = place.normalize("NFD");
        of(r.P0002!, "BIRT").place = "Lhůtěčná Lhota".normalize("NFD");
        list(r.P0003!, "names")[0]!.given = "Доротея";
        r.T900001 = { ...structuredClone(r.T0001!), subject: ["P0003"], what: `Крещение: ${place}, viz P0003`.normalize("NFD"), handed: undefined, handovers: undefined, state: "open" };
      },
    },
    (x, r) => {
      const t = now(x);
      assert.deepEqual([r.changes, r.filled, r.left], [2, 1, 0]);
      assert.deepEqual([fact(t, "P0001").place, fact(t, "P0002").place, t.get<Person>("P0003")!.names[0]!.given], [place, "Lhůtěčná Lhota".normalize("NFC"), "Доротея"]);
      assert.equal(t.get<Person>("P0004")!.updated, AT, "nothing of the one written in another form alone");
      assert.equal((t.get(results(t)[0]!.ids!.T900001!) as { what?: string }).what, `Крещение: ${place}, viz P0003`.normalize("NFC"));
      assert.deepEqual(short(x.plan({ seq: 2 })), []);
    },
  );
});
