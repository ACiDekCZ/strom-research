// The numbers of a result (from 900001) written as the ones of this research (core/tasknumbers.ts, spec 201 U5b): in
// fields, keys and notes, none of there left; somebody merged since is named by who they are now; what does not come is
// linked by nothing; whose word it is. Made-up names only.

import { test } from "node:test";
import assert from "node:assert/strict";
import type { AnyRecord, Conflict, Event, Family, Person, Search, Source } from "../../src/core/model.ts";
import { factHere, numbered, recordHere, theirsIn, valueHere, type Taking } from "../../src/core/tasknumbers.ts";
import { validateRecord } from "../../src/core/validate.ts";

const AT = "2026-12-20T10:00:00.000Z";
const NOW = "2026-12-26T10:00:00.000Z";
const rec = <T extends AnyRecord>(x: object): T => ({ created: AT, updated: AT, ...x }) as unknown as T;
const cite = (source: string) => ({ source, locator: "řádek 3" });
const fact = (id: string, more: object = {}): Event => ({ id, kind: "RESI", status: "lead", citations: [], ...more }) as unknown as Event;

/** Numbers from 0101 on; P0005 was merged into P0002 since. */
function numbers() {
  const last = new Map<string, number>();
  return {
    next: (p: string) => {
      last.set(p, (last.get(p) ?? 100) + 1);
      return `${p}0${last.get(p)}`;
    },
    now: (id: string) => (id === "P0005" ? "P0002" : id),
  };
}
const taking = (ids: Map<string, string>, more: Partial<Taking> = {}): Taking => ({ ids, now: numbers().now, audience: "other", by: "N0007", at: NOW, ...more });

const person = (id: string, more: object = {}) => rec<Person>({ id, type: "person", names: [{ given: "Jan", surname: "Lhoták", kind: "birth" }], sex: "M", events: [], notes: [], ...more });

test("the numbers are given in order: what is known keeps its own, by the person's word the one of here, a merged one the one it is in", () => {
  const fresh = [person("P900001", { events: [fact("E900001"), fact("E900002")] }), person("P900002", { events: [fact("E900003")] }), rec<Source>({ id: "S900001", type: "source", kind: "parish", title: "Matrika", notes: [] })];
  const facts = [{ key: "k", id: "P0001", fact: fact("E900004") }];
  const w = { ids: new Map([["M900001", "M0003"], ["P900009", "P0005"], ["E900009", "E0002"]]), plan: { fresh, facts } };
  assert.deepEqual(Object.fromEntries(numbered(w, numbers())), {
    M900001: "M0003", P900009: "P0002", E900009: "E0002", P900001: "P0101", P900002: "P0102", S900001: "S0101", E900001: "E0101", E900002: "E0102", E900003: "E0103", E900004: "E0104",
  });
  const same = numbered(w, { ...numbers(), same: new Map([["P900002", "P0005"]]) });
  assert.equal(same.get("P900002"), "P0002");
  assert.equal(same.get("P900001"), "P0101");
  assert.equal(same.has("E900003"), false, "the facts of one who is here are no new ones by themselves");
});

test("fields, notes and lists name the numbers of here; what does not come is linked by nothing", () => {
  const ids = new Map([["P900001", "P0101"], ["P900002", "P0002"], ["S900001", "S0101"], ["E900001", "E0101"], ["F900001", "F0101"], ["X900001", "X0101"]]);
  const p = recordHere(
    person("P900001", {
      events: [fact("E900001", { citations: [cite("S900001"), cite("S900077")], participants: [{ role: "witness", person: "P0005" }], note: "viz S900001 a P900077" })],
      notes: [{ at: AT, by: "user", text: "Bratr P900002 (P0005), v matrice S900001; zahozeno P900077; odkaz x/S900001, AS900001." }],
    }),
    taking(ids),
  );
  assert.deepEqual(validateRecord(p), []);
  assert.equal(p.id, "P0101");
  assert.deepEqual([p.created, p.updated], [NOW, NOW]);
  assert.deepEqual(p.events[0]!.citations, [{ source: "S0101", locator: "řádek 3" }]);
  assert.equal(p.events[0]!.participants![0]!.person, "P0002", "merged since");
  assert.equal(p.events[0]!.note, "viz S0101 a P-900077");
  assert.equal(p.notes![0]!.text, "Bratr P0002 (P0005), v matrice S0101; zahozeno P-900077; odkaz x/S900001, AS900001.");
  assert.deepEqual(theirsIn(p), []);

  const f = recordHere(rec<Family>({ id: "F900001", type: "family", partners: ["P900001", "P0001"], children: [{ person: "P900002" }, { person: "P0005" }, { person: "P900077" }], events: [], notes: [] }), taking(ids));
  assert.deepEqual(f.partners, ["P0101", "P0001"]);
  assert.deepEqual(f.children, [{ person: "P0002" }], "two who are one now are named once");

  const x = recordHere(rec<Conflict>({ id: "X900001", type: "conflict", title: "Narození", subject: ["P900001"], fact: "E900077", claims: [{ source: "S900001", value: "1812" }, { value: "1813" }], state: "open", notes: [] }), taking(ids));
  assert.equal("fact" in x, false, "a fact that did not come");
  assert.equal(recordHere({ ...x, fact: "E900001" } as Conflict, taking(ids)).fact, "E0101");
  assert.deepEqual(validateRecord(x), []);

  // the words of a record are its own; numbers of an archive too
  const s = recordHere(rec<Source>({ id: "S900001", type: "source", kind: "parish", title: "Matrika", callNumber: "P900077", url: "https://a.example/P900001", transcript: "číslo S900077", notes: [] }), taking(ids));
  assert.deepEqual([s.callNumber, s.url, s.transcript], ["P900077", "https://a.example/P900001", "číslo S900077"]);
  assert.deepEqual(theirsIn(s), []);
  // decomposed letters and another script around a number
  const n = recordHere(person("P900001", { notes: [{ at: AT, by: "agent", text: "Z\u030Ce S900001, הS900001, Анна S900001." }] }), taking(ids));
  assert.equal(n.notes![0]!.text, "Z\u030Ce S0101, הS900001, Анна S0101.");
});

test("whose word it is: of another person's computer nothing is the user's", () => {
  const ids = new Map([["P900001", "P0101"], ["E900001", "E0101"], ["Q900001", "Q0101"]]);
  const said = person("P900001", {
    sexOrigin: { by: "user" },
    events: [fact("E900001", { citations: [{ ...cite("S0001"), main: { by: "user", at: AT } }] })],
    notes: [{ at: AT, by: "user", text: "a" }, { at: AT, by: "research", text: "b" }],
  });
  const other = recordHere(said, taking(ids));
  assert.deepEqual(other.notes!.map((n) => n.by), ["N0007", "N0007"]);
  assert.equal("sexOrigin" in other, false);
  assert.equal("main" in other.events[0]!.citations[0]!, false);
  assert.doesNotMatch(JSON.stringify(other), /"user"/u);
  const own = recordHere(said, taking(ids, { audience: "own" }));
  assert.deepEqual(own.notes!.map((n) => n.by), ["user", "N0007"]);
  assert.deepEqual(own.sexOrigin, { by: "user" });
  const q = rec<Search>({ id: "Q900001", type: "search", question: "Kde?", result: "negative", by: "user", notes: [] });
  assert.equal(recordHere(q, taking(ids)).by, "main");
  assert.equal(recordHere(q, taking(ids)).created, AT, "a search was made when it was made");
});

test("one value of a record of here: by the rule of its own place", () => {
  const ids = new Map([["S900001", "S0101"], ["P900001", "P0101"], ["E900001", "E0101"]]);
  const t = taking(ids);
  assert.deepEqual(valueHere("person", ["events", 3, "citations", -1], cite("S900001"), t), { source: "S0101", locator: "řádek 3" });
  assert.equal(valueHere("person", ["events", 3, "citations", -1], cite("S900077"), t), undefined, "a citation of nothing");
  assert.deepEqual(valueHere("person", ["notes", -1], { at: AT, by: "user", text: "P900001" }, t), { at: AT, by: "N0007", text: "P0101" });
  assert.equal(valueHere("person", ["sex"], "M", t), "M");
  assert.deepEqual(valueHere("family", ["children", -1], { person: "P900001" }, t), { person: "P0101" });
  assert.equal(valueHere("family", ["children", -1], { person: "P900077" }, t), undefined);
  assert.equal(valueHere("source", ["recordset"], "B900001", t), undefined);
  assert.deepEqual(factHere("person", fact("E900001", { note: "P900001" }), t), { id: "E0101", kind: "RESI", status: "lead", citations: [], note: "P0101" });
});

test("a number of there still named is said, whatever names it", () => {
  assert.deepEqual(theirsIn(person("P0001", { events: [fact("E900001", { citations: [cite("S900002")], note: "podle P900003" })] })), ["E900001", "P900003", "S900002"]);
  assert.deepEqual(theirsIn(person("P900001")), ["P900001"]);
  assert.deepEqual(theirsIn(person("P0001", { refs: [{ system: "jiný", id: "P900001" }] })), []);
});
