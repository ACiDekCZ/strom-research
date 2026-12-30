// The person's own sources of a region (spec 210 K2.1–K2.4): one they added is set right whole and deleted, a shipped one
// and one the research found have their address and years set right and are left out, never deleted; at once, with no task;
// the person's alone, an agent never writes over it. Made-up names only.

import { test } from "node:test";
import assert from "node:assert/strict";
import { World, hasGit } from "../helpers.ts";
import { Tree } from "../../src/core/tree.ts";
import { sourcesFor } from "../../src/core/housesources.ts";
import { addRegionSource, editRegionSource, findRegion, regionLists, regionRows, removeRegionSource, type RegionList } from "../../src/core/regionsources.ts";
import type { Place, Task } from "../../src/core/model.ts";

const opts = { skip: !hasGit, timeout: 240_000 };
const AGENT = { env: { CLAUDECODE: "1" } };
const USER = { tty: true };
const open = (w: World) => Tree.open(w.cwd, w.env);

test("a source the person added is set right and deleted by them alone; a shipped and a found one only their address and years", opts, async () => {
  const w = new World();
  try {
    await w.withTree("Lhotákovi");
    await w.ok(["place", "add", "Lhota", "--kind", "village"]);
    await w.ok(["place", "identify", "L0001", "--lat", "40", "--lon", "-3.7", "--jurisdiction", "district:Vyškov", "--why", "podle matriky"], AGENT);
    await w.ok(["person", "add", "Ozubec /Lhoták/"]);
    await w.ok(["event", "add", "P0001", "RESI", "--date", "1870", "--place", "Lhota", "--house", "9"]);
    await w.ok(["house", "add", "L0001", "9"], USER);
    const run = (what: string, args: string[], how: object = USER) => w.run(["house", "sources", what, ...args, "--region", "cz-moravia"], how);
    const list = () => regionLists(open(w)).find((l) => l.key === "cz-moravia") as RegionList;
    const row = (id: string) => regionRows("cz-moravia", list()).rows.find((r) => r.id === id);
    const briefed = (part: "town" | "house") => sourcesFor(open(w).get<Place>("L0001"), part, undefined, open(w)).flatMap((g) => g.items);
    const tasks = () => open(w).list<Task>("task").length;
    const had = tasks();

    // the person's own, without an address (K2.1): by hand; it is in the next brief at once, no task of it (K2.4)
    assert.equal((await run("add", ["--kind", "numbering", "--what", "Přečíslování Lhoty"])).code, 0);
    assert.deepEqual([row("s1")!.by, row("s1")!.own, row("s1")!.origin], ["hand", true, "user"]);
    // found by the research
    assert.equal((await run("add", ["--kind", "pictures", "--what", "Sbírka pohlednic", "--by", "hand", "--url", "https://example.org/pohledy"], AGENT)).code, 0);
    assert.equal(row("s2")!.own, undefined);

    // an agent: refused, nothing changed
    for (const [what, args] of [["edit", ["s1", "--what", "Jinak"]], ["edit", ["schaller", "--years", "1785"]], ["remove", ["s1"]]] as const) {
      const no = await run(what, [...args], AGENT);
      assert.equal(no.code, 4, `${what}: ${no.err}`);
    }
    assert.equal(row("s1")!.what, "Přečíslování Lhoty");
    assert.throws(() => editRegionSource(open(w), findRegion(open(w), "cz-moravia"), "s1", { what: "x" }, "research"), { code: "house.sources.person" });
    assert.throws(() => removeRegionSource(open(w), findRegion(open(w), "cz-moravia"), "s1", "research"), { code: "house.sources.person" });

    // tried without writing: nothing written (the research opened by a command's own refusals was once written to)
    const before = JSON.stringify(list());
    assert.equal((await run("edit", ["s1", "--what", "Jinak", "--dry-run"])).code, 0);
    assert.equal((await run("remove", ["s1", "--dry-run"])).code, 0);
    const tried = await w.run(["house", "request", "A0001", "--yes", "--dry-run"], USER);
    assert.equal(tried.code, 0, tried.err);
    assert.deepEqual([JSON.stringify(list()), tasks()], [before, had]);

    // theirs whole, decomposed input kept composed
    const set = await run("edit", ["s1", "--what", "Přečíslování Lhoty a okolí".normalize("NFD"), "--kind", "topography", "--url", "https://example.org/cisla", "--years", "1771-1805", "--by", "agent", "--json"]);
    assert.equal(set.code, 0, set.err);
    assert.deepEqual([set.json.id, set.json.source.what, set.json.source.kind, set.json.source.years, set.json.source.by], ["s1", "Přečíslování Lhoty a okolí", "topography", "1771-1805", "agent"]);
    assert.ok(briefed("town").some((x) => x.id === "s1" && x.where === "https://example.org/cisla"));
    // no address left: nobody but the person opens it
    assert.equal((await run("edit", ["s1", "--no-url", "--no-years"])).code, 0);
    assert.deepEqual([row("s1")!.url, row("s1")!.years, row("s1")!.by], [undefined, undefined, "hand"]);
    assert.equal((await run("edit", ["s1", "--by", "agent"])).code, 2);
    assert.equal((await run("edit", ["s1"])).code, 2);

    // found by the research: the address and the years; what was said of the old address goes; still not deleted
    assert.equal((await run("mark", ["s2", "--gone", "neodpovídá"])).code, 0);
    assert.match((await run("edit", ["s2", "--what", "Jiná sbírka"])).err, /the research found.*address and its years/su);
    assert.equal((await run("edit", ["s2", "--url", "https://example.org/nove", "--years", "1900–1938"])).code, 0);
    assert.deepEqual([row("s2")!.url, row("s2")!.years, row("s2")!.gone, row("s2")!.origin, row("s2")!.own], ["https://example.org/nove", "1900–1938", undefined, "user", undefined]);
    const kept = await run("remove", ["s2"]);
    assert.equal(kept.code, 2);
    assert.match(kept.err, /left out, not deleted/u);
    // an agent writes over neither
    assert.match((await run("add", ["--kind", "pictures", "--what", "Sbírka znovu", "--by", "hand", "--url", "https://example.org/nove"], AGENT)).err, /the person's word/u);
    assert.equal((await run("mark", ["s2", "--gone", "x"], AGENT)).code, 2);

    // shipped: the years go into the brief, its words stay; taken off again, it is as it ships
    const words = briefed("town").find((x) => x.id === "wolny")!.what;
    assert.equal((await run("edit", ["wolny", "--by", "hand"])).code, 2);
    assert.equal((await run("edit", ["wolny", "--years", "1835-1842", "--url", "https://example.org/wolny"])).code, 0);
    assert.deepEqual(briefed("town").filter((x) => x.id === "wolny").map((x) => [x.what, x.where]), [[`${words} (1835-1842)`, "https://example.org/wolny"]]);
    assert.match((await run("remove", ["wolny"])).err, /left out, not deleted/u);
    assert.equal((await run("edit", ["wolny", "--no-years", "--no-url"])).code, 0);
    assert.equal(list().sources.some((s) => s.of === "wolny"), false);
    assert.equal(briefed("town").find((x) => x.id === "wolny")!.what, words);
    assert.equal((await run("edit", ["neznamy", "--years", "1800"])).code, 2);

    // two that would be one source: refused, both stay
    assert.equal((await run("add", ["--kind", "aerial", "--what", "Snímky Lhoty"])).code, 0);
    assert.match((await run("edit", ["s1", "--kind", "aerial", "--what", "Snímky Lhoty"])).err, /has this source already/u);

    // deleted: gone from the list and the brief, its ID never given to another
    const last = list().sources.at(-1)!.id;
    assert.equal((await run("remove", [last])).code, 0);
    assert.equal((await run("remove", ["s1"])).code, 0);
    assert.ok(!briefed("town").some((x) => x.id === "s1") && !row("s1"));
    assert.equal((await run("remove", ["s1"])).code, 2);
    assert.equal((await run("add", ["--kind", "numbering", "--what", "Nový seznam čísel"])).code, 0);
    assert.equal(list().sources.at(-1)!.id, `s${Number(last.slice(1)) + 1}`);

    // the person writes one the research found: theirs from then on, still left out rather than deleted
    const t = open(w);
    const r = findRegion(t, "cz-moravia");
    const { id } = addRegionSource(t, r, { origin: "research", kind: "cadastre", what: "Katastr Lhoty", by: "hand" });
    addRegionSource(t, r, { origin: "user", kind: "cadastre", what: "Katastr Lhoty", by: "hand" });
    assert.throws(() => removeRegionSource(open(w), r, id, "user"), { code: "house.sources.fixed" });

    assert.equal(tasks(), had);
    assert.doesNotMatch((await w.ok(["doctor"], USER)).out, /house\.regions|is required|unknown field/u);
  } finally {
    w.cleanup();
  }
});
