// strom sync: a fact the Strom app has no field for is a line of the person's note there ("Retirement: what · when ·
// where"), joined by " · " — and a fact's own words may have that join in them ("vysoký · modré oči"), or the colon of a
// detail ("Cause: vysoký: modré oči"). Sent back with no edit it changes nothing (1.49.0-beta.6 took the line for a note
// the user wrote); what the user does write behind such a line, or under it, comes in, once. Through the app's own
// sources where they are (test/JEN-MAC.md), and with its lines made by hand everywhere.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { givenTo, headOf, open } from "../all-facts.ts";
import { World, hasGit } from "../helpers.ts";
import { appModule, appSrc } from "../strom-app-src.ts";
import { planSync, readGedcom } from "../../src/core/sync.ts";
import type { Event, Family, Person } from "../../src/core/model.ts";
import { validateRecord } from "../../src/core/validate.ts";

const opts = { skip: !hasGit, timeout: 600_000 };
const SEPARATORS = [" · ", ": ", ", ", "; ", " – ", " | ", " / ", "\n", ". ", " (", "·", " ·"];
const FIELDS = ["value", "label", "place", "house", "cause", "note"] as const;
const KINDS = ["RETI", "MILI", "BIRT", "DEAT", "MARR", "EVEN", "OCCU", "RESI"];

/** A made-up research: each fact with an owner of its own, a person or (a wedding) a couple; whose is which. */
async function research(facts: Partial<Event>[]): Promise<{ w: World; of: Map<string, Partial<Event>> }> {
  const w = new World();
  await w.withTree("Lhotákovi");
  await w.ok(["lang", "cs"]);
  await w.ok(["source", "add", "Kniha", "--kind", "other", "--transcript", "x"]); // S0001
  const of = new Map<string, Partial<Event>>();
  const tree = open(w);
  tree.withTreeLock(() => {
    const now = "2026-12-01T10:00:00.000Z";
    const proven = { status: "proven", citations: [{ source: "S0001" }] } as const;
    const put = (o: object, type: "person" | "family"): string => {
      const id = tree.allocate(type === "person" ? "P" : "F");
      const record = { id, type, created: now, updated: now, notes: [], ...o } as unknown as Person;
      assert.deepEqual(validateRecord(record), [], JSON.stringify(o));
      tree.put(record, { op: `${type}.add`, targets: [id], summary: `+ ${id}` });
      return id;
    };
    const person = (events: object[], sex = "M") => put({ names: [{ given: `Osoba${of.size + 1}`, surname: "Lhoták", ...proven }], sex, events }, "person");
    for (const f of facts) {
      const events = [{ id: tree.allocate("E"), ...f, ...proven }];
      of.set(f.kind === "MARR" ? put({ partners: [person([]), person([], "F")], children: [], events }, "family") : person(events), f);
    }
    tree.commit("facts with separators");
  });
  return { w, of };
}

/** Each kind with each separator in each field, alone and with the others; and in all of them. */
const all = (): Partial<Event>[] =>
  KINDS.flatMap((kind) =>
    SEPARATORS.flatMap((s) => {
      const words = `vysoký${s}modré oči`.trim();
      return [
        ...FIELDS.flatMap((f) => [
          { kind, value: "mlynář", date: "1840", place: "Lhota", note: "Dle matriky.", [f]: words },
          { kind, ...(f === "value" ? {} : { value: "mlynář" }), [f]: words },
        ]),
        { kind, date: "1840", ...Object.fromEntries(FIELDS.map((f) => [f, words])) },
      ];
    }),
  );

/** A person's note made of a retirement alone, as the app writes it, with the lines it goes on. */
const LINE = /^1 NOTE Retirement: .*(?:\n2 CON[CT] .*)*/gmu;

const changes = (w: World, text: string) => planSync(open(w), readGedcom(text, "cs"), "conflict", { sent: true }).changes;

/** Sent as the app's bridge does it and written; sent again, nothing. */
async function send(w: World, text: string): Promise<void> {
  for (const [n, name] of ["jednou.ged", "znovu.ged"].entries()) {
    const file = path.join(w.dir, name);
    fs.writeFileSync(file, text);
    const r = (await w.ok(["sync", file, "--apply", "--json"], { env: { STROM_FOR_APP: "1" } })).json as { changes: unknown[] };
    if (n) assert.deepEqual(r.changes, [], "sent again: nothing");
  }
}
const notes = (w: World, id: string): string[] => open(w).get<Person>(id as never)!.notes.map((n) => n.text);

test("through the app itself: words of a fact with a separator in them, sent with no edit, change nothing; a note written behind them comes in", { ...opts, skip: opts.skip || !appSrc() }, async () => {
  const { w, of } = await research(all());
  try {
    const parser = (await appModule("ged-parser.ts")) as any;
    const exporter = (await appModule("ged-exporter.ts")) as any;
    const data = parser.convertToStrom(parser.parseGedcom(givenTo(w))).data;
    const from = { id: JSON.parse(fs.readFileSync(path.join(w.cwd, "strom.json"), "utf8")).id, head: headOf(w), appTree: "treeA" };
    const back: string = exporter.exportToGedcom(data, "Lhotákovi", { research: from, titles: "tags", readings: true, sourceFields: true, citationMain: true }).content;
    assert.deepEqual(changes(w, back).map((c) => [c.kind, of.get(c.person ?? c.family ?? ""), c.text]), []);
    // every line the app made of a fact, written behind, and under
    for (const add of [" Dožil ve Lhotě.", "\n2 CONT Dožil ve Lhotě."]) {
      const lines = [...back.matchAll(LINE)].length;
      assert.ok(lines > 60, `${lines} lines`);
      const found = changes(w, back.replace(LINE, `$&${add}`));
      // (a fact of words in two lines goes on in a line with no name: what is written behind that one comes with it)
      const broken = (c: (typeof found)[number]) => of.get(c.person ?? "")?.place?.includes("\n") && c.text?.endsWith(" Dožil ve Lhotě.");
      assert.deepEqual(found.filter((c) => c.kind !== "note.new" || (c.text !== "Dožil ve Lhotě." && !broken(c))).map((c) => [c.kind, of.get(c.person ?? ""), c.text]), [], add);
      assert.equal(found.length, lines, add);
    }
    await send(w, back.replace(LINE, "$& Dožil ve Lhotě."));
    for (const [id, f] of of) if (f.kind === "RETI" && !f.place?.includes("\n")) assert.deepEqual(notes(w, id), ["Dožil ve Lhotě."], JSON.stringify(f));
  } finally {
    w.cleanup();
  }
});

test("by hand: the app's line of a fact with a separator in its words is no note of the user's; what is written behind it or under it is", opts, async () => {
  const facts: [Partial<Event>, string][] = [
    [{ kind: "RETI", value: "vysoký · modré oči", date: "1840", place: "Lhota" }, "Retirement: vysoký · modré oči · 1840 · Lhota"],
    [{ kind: "RETI", value: "vysoký · modré oči", note: "Psáno · německy." }, "Retirement: vysoký · modré oči · Psáno · německy."],
    [{ kind: "RETI", value: "mlynář", date: "1840", place: "Lhota · Čechy" }, "Retirement: mlynář · 1840 · Lhota · Čechy"],
    [{ kind: "RETI", value: "Лгота · мельник · 𠮷田", date: "1840" }, "Retirement: Лгота · мельник · 𠮷田 · 1840"],
  ];
  const { w, of } = await research(facts.map(([f]) => f));
  try {
    const ids = [...of.keys()];
    /** The file as the app sends it back: each fact the line of the person's note, with `more` behind it. */
    const back = (more: (n: number) => string, nfd = false): string => {
      let n = 0;
      const text = givenTo(w)
        .replace(/^1 SOUR STROM_RESEARCH\n(?:2 .*\n)*/mu, "1 SOUR STROM\n2 VERS 3.43.0\n")
        .replace(/^1 RETI.*\n(?:[2-9] .*\n)*/gmu, () => `1 NOTE ${nfd ? facts[n]![1].normalize("NFD") : facts[n]![1]}${more(n++)}\n`);
      assert.equal(n, facts.length);
      return text;
    };
    const said = (text: string) => changes(w, text).map((c) => [c.kind, c.person, c.text]);
    assert.deepEqual(said(back(() => "")), []);
    assert.deepEqual(said(back(() => "", true)), [], "decomposed");
    const written = back((n) => (n % 2 ? "\n2 CONT Dožil · ve Lhotě." : " Dožil · ve Lhotě."));
    assert.deepEqual(said(written), ids.map((id) => ["note.new", id, "Dožil · ve Lhotě."]));
    await send(w, written);
    for (const id of ids) assert.deepEqual(notes(w, id), ["Dožil · ve Lhotě."]);
  } finally {
    w.cleanup();
  }
});
