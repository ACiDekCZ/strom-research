// A tree nobody touched, sent by the Strom app, asks nothing and changes nothing: every kind of fact of a person and of
// a couple × every field it may have alone, in the shape the app gives it back (asApp, compared with its 3.41.0 record by
// record). The app has no field for some of them — a retirement is a line of the note, a birth's cause too, an adult's
// christening a baptism —: what it never held was never taken off there (1223 D1). Made-up names only.

import assert from "node:assert/strict";
import { test } from "node:test";
import { World, hasGit } from "../helpers.ts";
import { EVENT_KINDS, FAMILY_EVENT_KINDS, type Event, type Family, type Person } from "../../src/core/model.ts";
import { given, inRecord, off, open, send, waits } from "./sync-delete-matrix.helpers.ts";

const opts = { skip: !hasGit };
const at = "2026-11-18T11:00:00.000Z";
const COUPLE_ONLY = ["MARR", "MARB", "MARC", "MARL", "MARS", "DIV", "DIVF", "ANUL", "ENGA"];
/** Kinds that are nothing without their value. */
const NEED_VALUE = ["OCCU", "RELI", "TITL", "NATI"];
/** A field alone, and all of them. */
const FIELDS: Record<string, Partial<Event>> = {
  nothing: {},
  date: { date: "1850" },
  "a day before": { date: "BEF 29 JUN 1852" },
  place: { place: "Lhota" },
  value: { value: "slovo navíc" },
  age: { age: "61y" },
  cause: { cause: "souchotiny" },
  house: { house: "14" },
  note: { note: "Podle zápisu." },
  source: { date: "1850", status: "probable", citations: [{ source: "S0001" }] as Event["citations"] },
  witness: { date: "1850", participants: [{ role: "witness", name: "Matouš Hluchavka" }] as Event["participants"] },
  all: { date: "1850", place: "Lhota", value: "slovo navíc", age: "61y", cause: "souchotiny", house: "14", note: "Podle zápisu.\nDruhý řádek." },
};

/** A research with a person (a couple) for every row, written in one commit; what each of them is. */
async function rows(w: World, of: "person" | "family", kinds: string[]): Promise<Map<string, string>> {
  await w.ok(["source", "add", "Zápis ve Lhotě", "--kind", "death", "--transcript", "Zapsáno."], { tty: true });
  const tree = open(w);
  tree.actor = "user";
  const what = new Map<string, string>();
  tree.withTreeLock(() => {
    let n = 0;
    const person = (sex: "M" | "F", events: Event[]): string => {
      const id = tree.allocate("P");
      const letters = [n % 26, Math.floor(n++ / 26) % 26].map((i) => String.fromCharCode(97 + i)).join("");
      tree.put({ id, type: "person", names: [{ given: `Osoba${letters}`, surname: "Lhoták", type: "birth", citations: [] }], sex, events, notes: [], refs: [], created: at, updated: at } as unknown as Person, { op: "person.add", targets: [id], summary: `+${id}` });
      return id;
    };
    for (const kind of kinds)
      for (const [field, given] of Object.entries(FIELDS)) {
        const e = { id: tree.allocate("E"), kind, status: "lead", citations: [], ...(kind === "EVEN" ? { label: "Požár statku" } : {}), ...(NEED_VALUE.includes(kind) ? { value: "kovář" } : {}), ...given } as Event;
        if (of === "person") {
          what.set(person("M", [e]), `${kind} × ${field}`);
          continue;
        }
        const partners = [person("M", []), person("F", [])];
        if (e.age) {
          delete e.age;
          e.ages = { [partners[0]!]: "25y" };
        }
        const id = tree.allocate("F");
        tree.put({ id, type: "family", partners, children: [], events: [e], notes: [], created: at, updated: at } as unknown as Family, { op: "family.add", targets: [id], summary: `+${id}` });
        what.set(id, `${kind} × ${field}`);
      }
    tree.commit("rows");
  });
  return what;
}

const said = (changes: any[], what: Map<string, string>) => changes.map((c) => `${what.get(c.family ?? c.person) ?? c.person ?? c.family ?? c.sourceId}: ${c.kind} ${c.action} ${c.text ?? ""}`.trim());

const PERSON_KINDS = Object.keys(EVENT_KINDS).filter((k) => !COUPLE_ONLY.includes(k));
const parts = (all: string[], n: number) => Array.from({ length: n }, (_, i) => all.filter((_k, j) => j % n === i));
for (const [of, kinds] of [...parts(PERSON_KINDS, 2).map((k) => ["person", k] as const), ["family", [...FAMILY_EVENT_KINDS]] as const])
  test(`a tree nobody touched, every kind × field of a ${of} (${kinds[0]}, ${kinds[1]} …): no change, no question, twice`, opts, async () => {
    const w = new World();
    try {
      await w.withTree("Lhotákovi");
      const what = await rows(w, of, [...kinds]);
      const file = given(w);
      for (const round of [1, 2]) assert.deepEqual(said((await send(w, file)).changes, what), [], `send ${round}`);
      assert.deepEqual(waits(w).map((x) => x.id), []);
    } finally {
      w.cleanup();
    }
  });

test("what the app does hold of such a fact, taken off there, still asks", opts, async () => {
  const w = new World();
  try {
    await w.withTree("Lhotákovi");
    const what = await rows(w, "person", ["BIRT", "DEAT", "CHRA", "RETI"]);
    const id = (row: string) => [...what].find(([, r]) => r === row)![0];
    let file = given(w);
    file = off(id("BIRT × house"), /^2 ADDR/u)(file);
    file = off(id("BIRT × date"), /^1 BIRT/u)(file);
    file = off(id("DEAT × all"), /^2 CAUS/u)(file);
    file = off(id("DEAT × value"), /^1 DEAT/u)(file);
    file = off(id("CHRA × place"), /^1 CHRA/u)(file);
    file = inRecord(file, id("RETI × date"), (r) => r.replace("2 DATE 1850", "2 DATE 1851"));
    const { changes } = await send(w, file);
    const kinds = new Map(changes.map((c: any) => [what.get(c.person)!, c.kind]));
    assert.deepEqual([...kinds].sort(), [
      ["BIRT × date", "fact.gone"],
      ["BIRT × house", "fact.gone"],
      ["CHRA × place", "fact.gone"],
      ["DEAT × all", "fact.detail"],
      ["DEAT × value", "fact.gone"],
      ["RETI × date", "note.new"],
    ]);
  } finally {
    w.cleanup();
  }
});
