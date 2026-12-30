// A step by hand of a house: gone once its page was read, wherever its archive moved meanwhile; the agent's own once
// the person opens its site; and none at all where only the person's decision about the archive is missing. Made-up
// names only, no network.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { AGENT, browserHere, file, hook, open, opts, shared, stored } from "../signed-world.ts";
import { World } from "../helpers.ts";
import { archivesView } from "../../src/core/archivesview.ts";
import { findHouse, houseView } from "../../src/core/houses.ts";
import { archiveName, pageAddress } from "../../src/core/knownterms.ts";
import { knownTerms } from "../../src/core/terms.ts";
import type { House, Task } from "../../src/core/model.ts";

const USER = { tty: true };
const OLD = "https://ags.cuzk.cz/archiv/openmap.html?typ=skicic&idrastru=LHO000010000";
const NEW = "https://ags.cuzk.gov.cz/archiv/openmap.html?typ=skicic&idrastru=LHO000010000";
const SITE = "https://ags.cuzk.gov.cz/archiv/";
const HOSTS = ["archivnimapy.cuzk.cz", "ags.cuzk.cz"];

async function house(): Promise<{ w: World; task: string }> {
  const w = new World();
  await w.withTree("Lhotákovi");
  browserHere(w);
  await w.ok(["place", "add", "Lhota", "--kind", "village"]);
  await w.ok(["place", "identify", "L0001", "--lat", "49.3", "--lon", "17.0", "--jurisdiction", "district:Vyškov", "--why", "podle matriky"], { env: AGENT });
  await w.ok(["person", "add", "Ozubec /Lhoták/"]);
  await w.ok(["event", "add", "P0001", "RESI", "--date", "1870", "--place", "Lhota", "--house", "9"]);
  await w.ok(["house", "add", "L0001", "9"], USER);
  await w.ok(["house", "request", "A0001", "--yes"], USER);
  const task = open(w).list<Task>("task").find((t) => t.origin.startsWith("house:A"))!.id;
  await w.ok(["session", "start", task], { env: AGENT });
  return { w, task };
}
/** The person's decision about the archive of the maps, as strom writes it: at its address and the one before. */
const decide = (w: World, way: string, at: string) => {
  const s = stored(w);
  for (const h of HOSTS) s.archives[h] = { way, by: "app", at };
  fs.writeFileSync(file(w), JSON.stringify({ version: 1, ...s }));
};
/** What was written of the house on some day (the record's own days). */
const written = (w: World, change: (h: House) => House) => {
  const tree = open(w);
  tree.withTreeLock(() => tree.put(change(tree.get<House>("A0001")!), { op: "test", targets: ["A0001"], summary: "days" }));
};
const steps = (w: World) => {
  const tree = open(w);
  return (houseView(tree, findHouse(tree, "A0001")).manual as { id: string }[]).map((m) => m.id);
};
const maps = (w: World) => archivesView({ env: { ...w.env, ...AGENT }, tree: open(w), shared: shared(w) }).rows.find((r) => r.item.key === "cuzk-mapy")!.item;

test("a page is the same at the address its archive moved from, and any other stays its own", () => {
  assert.equal(pageAddress(OLD), pageAddress(NEW));
  assert.equal(pageAddress("https://archivnimapy.cuzk.cz/openmap.html?typ=skicic&idrastru=LHO000010000"), pageAddress(NEW));
  assert.notEqual(pageAddress(OLD.replace("LHO", "LHA")), pageAddress(NEW));
  assert.notEqual(pageAddress("https://ags.cuzk.gov.cz/arcgis/openmap.html?typ=skicic&idrastru=LHO000010000"), pageAddress(NEW));
  assert.equal(pageAddress("https://www.lhota.example/kniha/?a=1#page=2"), "lhota.example/kniha?a=1#page=2");
  assert.equal(pageAddress("kniha v čítárně"), undefined);
});

test("a step by hand goes once its page was read on a later day, at the archive's new address too", opts, async () => {
  const { w, task } = await house();
  try {
    await w.ok(["house", "add", "manual", "A0001", "--what", "Indikační skica Lhoty", "--url", OLD, "--why", "mapy ručně"], USER);
    await w.ok(["house", "add", "manual", "A0001", "--what", "Kronika Lhoty", "--url", "https://lhota.example/kronika"], USER);
    written(w, (h) => ({ ...h, manual: h.manual.map((m) => ({ ...m, at: "2026-11-02" })) }));
    const passed = (p: Record<string, unknown>) => written(w, (h) => ({ ...h, passed: [{ id: "p1", at: "2026-11-05", what: "Skica", found: true, origin: "research", url: NEW, range: { extent: "targeted" }, ...p } as House["passed"][number]] }));
    // not read, read in part, only named in the list, or read the same day the step was written (another thing of the page)
    for (const p of [{ unavailable: true, range: undefined }, { range: { extent: "part" } }, { checklist: true, range: undefined }, { at: "2026-11-02" }, { url: NEW.replace("LHO", "LHA") }]) {
      passed(p);
      assert.deepEqual(steps(w), ["o1", "o2"], JSON.stringify(p));
    }
    passed({});
    assert.deepEqual(steps(w), ["o2"]);
    // by the page of its source
    await w.ok(["source", "add", "Indikační skica Lhota", "--url", NEW]);
    const source = open(w).list("source").at(-1)!.id;
    passed({ url: undefined, source });
    assert.deepEqual(steps(w), ["o2"]);
    // nowhere among what is left: the terminal, the task; the record keeps it
    const show = (await w.ok(["house", "show", "A0001"], USER)).out;
    assert.ok(!show.includes(OLD), show);
    assert.ok(show.includes("lhota.example/kronika"));
    const brief = (await w.ok(["brief", task], { env: AGENT })).out;
    assert.doesNotMatch(brief, /by hand only[^\n]*Indikační/u);
    assert.match(brief, /by hand only[^\n]*Kronika Lhoty/u);
    assert.equal(open(w).get<House>("A0001")!.manual.length, 2);
  } finally {
    w.cleanup();
  }
});

test("a step by hand at a site the person opened since is the agent's in the house's task; one opened before is not", opts, async () => {
  const { w, task } = await house();
  try {
    w.asks();
    await w.ok(["house", "add", "manual", "A0001", "--what", "Indikační skica Lhoty", "--url", SITE], USER);
    written(w, (h) => ({ ...h, manual: h.manual.map((m) => ({ ...m, at: "2026-11-02" })) }));
    const said = async () => (await w.ok(["brief", task], { env: AGENT })).out.split("\n").filter((l) => l.includes("Indikační skica Lhoty")).join("\n");
    assert.match(await said(), /by hand only \(the person's, never opened\)/u);
    decide(w, "browser", "2026-11-03T10:00:00.000Z");
    assert.match(await said(), /by hand before, yours now — the person opened its site to you on 2026-11-03/u);
    assert.doesNotMatch(await said(), /never opened/u);
    // read the day the step was written, the site opened the same day: which came first nobody knows, it stays; a later day: gone
    const passed = (at: string) => written(w, (h) => ({ ...h, passed: [{ id: "p1", at, what: "Skica", found: true, origin: "research", url: SITE, range: { extent: "targeted" } } as House["passed"][number]] }));
    passed("2026-11-02");
    assert.deepEqual(steps(w), ["o1"]);
    decide(w, "browser", "2026-11-02T10:00:00.000Z");
    assert.deepEqual(steps(w), ["o1"]);
    passed("2026-11-03");
    assert.deepEqual(steps(w), []);
    written(w, (h) => ({ ...h, passed: [] }));
    decide(w, "browser", "2026-10-03T10:00:00.000Z");
    assert.match(await said(), /by hand only/u);
    decide(w, "manual", "2026-11-03T10:00:00.000Z");
    assert.match(await said(), /by hand only/u);
  } finally {
    w.cleanup();
  }
});

test("where only the decision about the archive is missing: said at the source, by the hook, and no step by hand is taken from the agent", opts, async () => {
  const { w, task } = await house();
  try {
    const sketch = async () => (await w.ok(["brief", task], { env: AGENT })).out;
    const add = ["house", "add", "manual", "A0001", "--what", "Indikační skica Lhoty", "--url", SITE];
    assert.match(await sketch(), /\[sketch\] through your browser: /u);
    w.asks();
    const brief = await sketch();
    assert.match(brief, /\[sketch\] waits for the person's decision at its archive: /u);
    assert.match(brief, /is not by hand: only the decision is missing[^\n]*--left/u);
    const nav = await hook(w, "navigate", { url: SITE });
    assert.equal(nav.ok, false);
    assert.match(nav.reason, /Nobody decided about it yet[^\n]*not by hand for good[^\n]*--left/u);
    assert.doesNotMatch(nav.reason, /saves what is needed by hand|task wait/u);
    const no = await w.run(add, { env: AGENT });
    assert.notEqual(no.code, 0);
    assert.match(no.err, /--left/u);
    assert.deepEqual(steps(w), []);
    // left by its ID, the person decides, the next task takes it
    await w.ok(["house", "add", "passed", "A0001", "--checklist", "--left", "sketch", "--what", "prošlé seznamy"], { env: AGENT });
    // the person's own step, and one at an archive they keep by hand, are written as ever
    await w.ok(add, USER);
    decide(w, "manual", "2026-11-03T10:00:00.000Z");
    assert.match(await sketch(), /\[sketch\] by hand: /u);
    await w.ok(add, { env: AGENT });
    assert.equal(steps(w).length, 2);
  } finally {
    w.cleanup();
  }
});

test("an archive that moved is named by its new address, whoever decided and wherever; no English note of the list in a name", opts, async () => {
  const { w } = await house();
  try {
    const name = "Ústřední archiv zeměměřictví a katastru (archivní mapy)";
    assert.equal(maps(w).name, name);
    decide(w, "browser", "2026-11-03T10:00:00.000Z");
    assert.equal(maps(w).name, name);
    assert.equal(maps(w).route, "browser");
    const known = knownTerms(w.env);
    for (const k of known) assert.doesNotMatch(archiveName(k, known) ?? "", /\b(?:old|former)\b/u, k.host);
    for (const r of archivesView({ env: { ...w.env, ...AGENT }, tree: open(w), shared: shared(w) }).rows) assert.doesNotMatch(r.item.name, /\b(?:old|former)\b.*address/u);
  } finally {
    w.cleanup();
  }
});
