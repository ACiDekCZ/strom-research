// An event of the research's named as the Strom app names its own entry of a birth or a death ("Birth record", the event
// it adds only to carry the people of the entry): the research's, told by its number — edited and deleted in the app as
// any other. The app's entries are still nobody's event: their people are the birth's, the death's.

import { test } from "node:test";
import assert from "node:assert/strict";
import { givenTo, open } from "../all-facts.ts";
import { hasGit, World } from "../helpers.ts";
import { appModule, appSrc } from "../strom-app-src.ts";
import { planSync, readGedcom, receiveTree } from "../../src/core/sync.ts";
import type { Conflict, Person } from "../../src/core/model.ts";

const opts = { skip: !hasGit, timeout: 600_000 };
const NAMES = [["Birth record", "Death record"], ["Zápis o narození", "Zápis o úmrtí"]] as const;

/** Josef: born with a midwife named at it, died, and two events of the research's named as the app's entries. */
async function research(names: readonly [string, string]): Promise<World> {
  const w = new World();
  await w.withTree("Lhotákovi");
  await w.ok(["lang", "cs"]);
  await w.ok(["person", "add", "Josef /Lhoták/", "--sex", "M"]); // P0001
  await w.ok(["event", "add", "P0001", "BIRT", "--date", "1812", "--place", "Lhota", "--with", "other:Marta Lhotová"]); // E0001
  await w.ok(["event", "add", "P0001", "DEAT", "--date", "1880", "--place", "Lhota"]); // E0002
  await w.ok(["event", "add", "P0001", "EVEN", "--label", names[0], "--date", "1813", "--place", "Lhotka"]); // E0003
  await w.ok(["event", "add", "P0001", "EVEN", "--label", names[1], "--date", "1881"]); // E0004
  return w;
}
const byHand = (w: World): string =>
  givenTo(w)
    .replace(/^1 SOUR STROM_RESEARCH\n(?:2 .*\n)*/mu, "1 SOUR STROM\n2 VERS 3.41.0\n")
    .replace(/^(1 _STROM_HEAD .*\n)/mu, "$11 _STROM_APP_TREE treeA\n");
const inFact = (text: string, id: string, edit: (fact: string) => string): string => text.split(/\n(?=[01] )/u).flatMap((r) => (r.includes(`\n2 _STROM_EID ${id}`) ? [edit(r)].filter(Boolean) : [r])).join("\n");
const changes = (w: World, text: string): string[] => planSync(open(w), readGedcom(text, "cs"), "conflict", { sent: true }).changes.map((c) => `${c.kind} ${c.action}`);
const events = (w: World) => open(w).get<Person>("P0001")!.events.filter((e) => !e.retracted).map((e) => [e.kind, e.label, e.date, e.place, (e.participants ?? []).map((p) => p.name).join()]);
const waits = (w: World) => open(w).list<Conflict>("conflict").filter((c) => c.state === "open" && !c.retracted);
async function send(w: World, text: string): Promise<void> {
  const r = receiveTree(w.cwd, w.env, text, { plan: false });
  await w.ok(["sync", r.file, "--apply", "--json"], { env: { STROM_FOR_APP: "1" } });
}
const born = ["BIRT", undefined, "1812", "Lhota", "Marta Lhotová"];
const died = ["DEAT", undefined, "1880", "Lhota", ""];

for (const names of NAMES)
  test(`events of the research's named "${names[0]}", "${names[1]}": edited and deleted in the app; the app's own entry beside them is no event`, opts, async () => {
    const w = await research(names);
    try {
      // the app's entry as it writes it: no number, the birth's day and place, the people of the entry
      const entry = `1 EVEN\n2 TYPE ${names[0]}\n2 DATE 1812\n2 PLAC Lhota\n2 _WITN Marta Lhotová\n3 RELA Participant\n`;
      const withEntry = (t: string) => t.replace(/^(1 DEAT\n)/mu, `${entry}$1`);
      assert.deepEqual(changes(w, byHand(w)), []);
      assert.deepEqual(changes(w, withEntry(byHand(w))), [], "the app's entry is none of the person's");
      await send(w, withEntry(inFact(inFact(byHand(w), "E0003", (f) => f.replace("2 DATE 1813", "2 DATE 1814")), "E0004", (f) => f.replace("2 DATE 1881", "2 DATE 1882\n2 PLAC Lhotka"))));
      assert.deepEqual(events(w), [born, died, ["EVEN", names[0], "1814", "Lhotka", ""], ["EVEN", names[1], "1882", "Lhotka", ""]]);
      assert.deepEqual(waits(w), []);
      // deleted: gone as any other event is
      const off = (t: string) => inFact(inFact(t, "E0003", () => ""), "E0004", () => "");
      const kinds = changes(w, off(byHand(w)));
      assert.equal(kinds.length, 2, JSON.stringify(kinds));
      assert.ok(kinds.every((k) => k.startsWith("fact.gone")), JSON.stringify(kinds));
      // a file that numbers no fact (an older app): nothing told apart, nothing changed
      assert.deepEqual(changes(w, byHand(w).replace(/^2 _STROM_EID .*\n/gmu, "")), []);
    } finally {
      w.cleanup();
    }
  });

test("through the app itself: such an event edited, the app's own entry of the birth beside it", { ...opts, skip: opts.skip || !appSrc() }, async () => {
  const w = await research(NAMES[0]);
  try {
    const parser: any = await appModule("ged-parser.ts");
    const exporter: any = await appModule("ged-exporter.ts");
    const given = givenTo(w);
    const data = parser.convertToStrom(parser.parseGedcom(given)).data;
    const link = { id: /^1 _STROM_TREE (.+)$/mu.exec(given)![1]!.trim(), head: /^1 _STROM_HEAD (.+)$/mu.exec(given)![1]!.trim(), appTree: "treeA" };
    const out = (d: any): string => exporter.exportToGedcom(d, "Lhotákovi", { research: link, titles: "tags", readings: true, sourceFields: true, citationMain: true }).content;
    assert.deepEqual(changes(w, out(data)), []);
    const all = (Object.values(data.persons) as any[]).flatMap((p) => p.events ?? []);
    const mine = all.filter((e) => e.date === "1813");
    assert.equal(mine.length, 1);
    mine[0].date = "1814";
    await send(w, out(data));
    assert.deepEqual(events(w), [born, died, ["EVEN", "Birth record", "1814", "Lhotka", ""], ["EVEN", "Death record", "1881", undefined, ""]]);
    assert.deepEqual(waits(w), []);
  } finally {
    w.cleanup();
  }
});
