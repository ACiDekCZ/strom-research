// The houses in the research's diary (spec 145 T11): a session's houses (its task's, those it wrote to) and the items
// of a house it wrote, the day's houses in its counts, about and sentences, the list a person reads, the search by a
// house's number, name and municipality — and an older strom's logs that named only the list of an item. On a fixed
// clock away from midnight (ZAKLAD §10), with made-up data only: diacritics, decomposed input, a municipality in Cyrillic.

import { test } from "node:test";
import assert from "node:assert/strict";
import { World, hasGit } from "../helpers.ts";
import { fixedClock } from "../fixed-clock.ts";
import { diaryAsked } from "../../src/core/diary.ts";
import { houseItemsOfOps } from "../../src/core/diaryhouses.ts";
import { BRIDGE_FEATURES } from "../../src/core/live.ts";
import type { House, Task } from "../../src/core/model.ts";
import { Tree } from "../../src/core/tree.ts";

const opts = { skip: !hasGit, timeout: 180_000 };
const AGENT = { env: { CLAUDECODE: "1" } };

async function at<T>(day: number, hour: number, minute: number, fn: () => Promise<T>): Promise<T> {
  const c = fixedClock(new Date(2026, 10, day, hour, minute, 0).getTime());
  try {
    return await fn();
  } finally {
    c.stop();
  }
}

type Fact = { house: string; name: string; kind: string; item?: string; text: string; date?: string; where?: { source: string; folio?: string; book?: string }; url?: string };

test("a session's houses and what of them it wrote: in its entry, the day's counts, about and sentences, the list a person reads; the search by number, name and municipality; an older strom's logs", opts, async () => {
  const w = new World();
  try {
    const { task, lhota9 } = await at(2, 9, 0, async () => {
      await w.withTree("Lhotákovi");
      await w.ok(["place", "add", "Lhota", "--kind", "village"]);
      await w.ok(["place", "add", "Лхотка", "--kind", "village"]);
      await w.ok(["repo", "add", "Archiv ze Lhoty"]);
      await w.ok(["recordset", "add", "Lhota, pozemková kniha 1850–1900", "--repo", "R0001", "--kinds", "land", "--places", "Lhota", "--years", "1850-1900", "--access", "online-free"]);
      const p = (await w.ok(["person", "add", "Bohumil /Lhoták/", "--json"])).json.person.id as string;
      await w.ok(["event", "add", p, "BIRT", "--date", "1830", "--place", "Lhota", "--house", "9"]);
      await w.ok(["event", "add", p, "DEAT", "--date", "1890", "--place", "Lhota", "--house", "9"]);
      await w.ok(["event", "add", p, "RESI", "--date", "1850", "--place", "Лхотка", "--house", "2"]);
      const asked = (await w.ok(["house", "request", "L0001", "9", "--yes", "--json"])).json;
      return { task: asked.task as string, lhota9: asked.house as string };
    });
    await at(3, 10, 0, async () => {
      await w.ok(["session", "start", task], AGENT);
      await w.ok(["source", "add", "Zápis domu Lhota 9", "--kind", "land", "--recordset", "B0001", "--folio", "fol. 7", "--information", "primary"], AGENT);
      await w.ok(["house", "add", "holder", lhota9, "--name", "Bohumil Lhoták", "--since", "1858", "--until", "1890", "--how", "marriage", "--source", "S0001", "--certainty", "high"], AGENT);
      await w.ok(["house", "add", "event", lhota9, "--kind", "fire", "--date", "1868-05", "--text", "Vyhořela stodola.".normalize("NFD"), "--certainty", "medium", "--url", "https://example.org/kronika"], AGENT);
      await w.ok(["house", "add", "look", lhota9, "--text", "přízemní chalupa", "--certainty", "guess"], AGENT);
      await w.ok(["house", "add", "passed", lhota9, "--checklist", "--what", "prošlo: adresní místo, ortofoto"], AGENT);
      await w.ok(["house", "add", "name", lhota9, "--name", "U Lhotáků"], AGENT);
      // another house the session wrote to, in Cyrillic
      await w.ok(["house", "add", "resident", "Лхотка", "2", "--name", "Богумил Лхотак", "--role", "lodger", "--since", "1850", "--until", "1851"], AGENT);
      await w.ok(["session", "close", "--continue", "--summary", "Držitel a požár domu.", "--next", "mapa"], AGENT);
    });
    const tree = Tree.open(w.cwd, w.env);
    const lhotka2 = tree.list<House>("house").find((h) => !h.town && h.house === "2")!.id;
    const json = (await at(3, 18, 0, () => w.ok(["diary", "--day", "2026-11-03", "--json"]))).json;
    const d = json.days[0];
    const e = d.entries[0];
    // the houses: its task's first, then the other it wrote to — its own name first, else its municipality and number
    assert.deepEqual(e.houses, [{ id: lhota9, name: "U Lhotáků" }, { id: lhotka2, name: "Лхотка 2" }]);
    assert.equal(e.task.id, task);
    const facts = e.houseFacts as Fact[];
    assert.deepEqual(facts.map((f) => [f.house, f.kind, f.item]), [
      [lhota9, "holder", "h1"],
      [lhota9, "event", "e1"],
      [lhota9, "look", undefined],
      [lhota9, "passed", "p1"],
      [lhotka2, "resident", "r1"],
    ]);
    const holder = facts[0]!;
    assert.equal(holder.name, "U Lhotáků");
    assert.equal(holder.text, "Bohumil Lhoták 1858–1890");
    assert.deepEqual(holder.where, { source: "S0001", book: "Lhota, pozemková kniha 1850–1900", bookId: "B0001", archive: "Archiv ze Lhoty", archiveId: "R0001", folio: "fol. 7" });
    const fire = facts[1]!;
    assert.equal(fire.text, "Vyhořela stodola.", "NFC");
    assert.equal(fire.text, fire.text.normalize("NFC"));
    assert.equal(fire.date, "1868-05");
    assert.equal(fire.url, "https://example.org/kronika");
    assert.equal(facts[2]!.text, "přízemní chalupa");
    assert.equal(e.result, "found");
    // the day: its houses counted, in about after its people, in its sentences
    assert.equal(d.houses, 2);
    assert.equal(d.houseFacts, 5);
    assert.deepEqual(d.about.filter((x: { id: string }) => x.id.startsWith("A")), [{ id: lhota9, name: "U Lhotáků", years: "" }, { id: lhotka2, name: "Лхотка 2", years: "" }]);
    assert.match(d.summary[0], /U Lhotáků/u);
    assert.match(d.summary.join(" "), /u domů \(4\): U Lhotáků, Лхотка 2/u);
    // the bridge's GET diary: the same
    const asked = await at(3, 18, 0, async () => diaryAsked(Tree.open(w.cwd, w.env), new URLSearchParams("day=2026-11-03&lang=cs"), false));
    assert.deepEqual(JSON.parse(JSON.stringify(asked.body)).days[0].entries[0].houseFacts, facts);
    assert.ok((BRIDGE_FEATURES as readonly string[]).includes("diary.houses"));

    // the list a person reads: the houses and what of them was written, as of a person
    const text = (await at(3, 18, 0, () => w.ok(["diary", "--day", "2026-11-03"]))).out;
    assert.match(text, new RegExp(`Domy: U Lhotáků \\[${lhota9}\\], Лхотка 2 \\[${lhotka2}\\]`, "u"), text);
    assert.match(text, /U domů:\n {6}U Lhotáků – držitel: Bohumil Lhoták 1858–1890 · Lhota, pozemková kniha 1850–1900, fol\. 7\n {6}U Lhotáků – událost: 1868-05 Vyhořela stodola\./u, text);
    assert.match(text, /domy: 2/u);

    // the search: the house by its municipality and number, by its name without accents, in Cyrillic, by an item's words
    const search = async (q: string) => (await at(3, 18, 0, () => w.ok(["diary", "--search", q, "--json"]))).json.matches.filter((m: { kind: string }) => m.kind === "house");
    const byNumber = await search("Lhota 9");
    assert.equal(byNumber.length, 1);
    assert.equal(byNumber[0].id, lhota9);
    assert.equal(byNumber[0].day, "2026-11-03");
    assert.equal(byNumber[0].text, "U Lhotáků – Lhota 9");
    assert.deepEqual(byNumber[0].house, { id: lhota9, name: "U Lhotáků" });
    assert.equal((await search("u lhotaku"))[0]?.id, lhota9);
    assert.equal((await search("Лхотка"))[0]?.id, lhotka2);
    assert.equal((await search("stodola".normalize("NFD")))[0]?.id, lhota9);
    assert.deepEqual(await search("Kapradina"), []);
    const human = (await at(3, 18, 0, () => w.ok(["diary", "--search", "Lhota 9"]))).out;
    assert.match(human, new RegExp(`dům: U Lhotáků – Lhota 9 \\[${lhota9}\\]`, "u"), human);

    // an older strom's logs named only the list ("A0001 +holder"): the day's items of the list, in their order
    const ops = tree.readOps().filter((o) => o.op === "house.item");
    const now = houseItemsOfOps(tree, ops);
    const older = houseItemsOfOps(tree, ops.map((o) => ({ ...o, targets: o.targets.slice(0, 1) })));
    assert.equal(now.size, 4, "the look is house.set");
    assert.deepEqual([...older.values()], [...now.values()]);
    // a house's task: about its house even before anything is written to it
    const t = tree.get<Task>(task)!;
    assert.ok(t.subject.includes(lhota9));
  } finally {
    w.cleanup();
  }
});
