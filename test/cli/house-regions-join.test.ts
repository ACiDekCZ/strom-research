// One region under more keys — an older strom, or a record in another language, gave it another — joined by itself (spec
// 209 K4.4): its lists one, its tasks one, nothing lost and nothing looked for again; what is not sure stays apart and is
// shown with the command that joins it. On a fixed clock; made-up data only.

import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { World, hasGit } from "../helpers.ts";
import { fixedClock } from "../fixed-clock.ts";
import { printOf, regionLists, shippedSources } from "../../src/core/regionsources.ts";
import { sameRegions, type KnownRegion } from "../../src/core/sourceregion.ts";
import type { House } from "../../src/core/model.ts";
import { AGENT, list, lists, on, open, raise, records, regionTasks, seeded, src, tasks, towns, USER } from "./house-regions-join.helpers.ts";

let clock: ReturnType<typeof fixedClock>;
before(() => void (clock = fixedClock()));
after(() => clock.stop());
const opts = { skip: !hasGit, timeout: 240_000 };

test("which keys are one region: one country, one of its names or those strom knows; a name of two, a country not known or a whole country never surely", () => {
  const k = (key: string, name: string, country?: string, names?: string[]): KnownRegion => ({ key, name, ...(country ? { country } : {}), ...(names ? { names } : {}) });
  const of = (...known: KnownRegion[]) => {
    const { sure, maybe } = sameRegions(known);
    return `${sure.map((g) => g.map((x) => x.key).sort().join("=")).sort().join(" ")}|${[...maybe].map(([a, b]) => `${a}?${b.join()}`).sort().join(" ")}`;
  };
  // the three forms of one region, in any script and form of its letters
  assert.equal(of(k("pl-podkarpackie", "Podkarpackie", "PL"), k("pl-podkarpatske", "Podkarpatské".normalize("NFD"), "PL"), k("pl-karpatenvorland", "Karpatenvorland", "PL")), "pl-karpatenvorland=pl-podkarpackie=pl-podkarpatske|");
  assert.equal(of(k("pl-malopolsko", "Malopolsko", "PL"), k("pl-malopolskie", "Małopolskie", "PL")), "pl-malopolskie=pl-malopolsko|");
  assert.equal(of(k("pl-woiwodschaft-lhota", "Woiwodschaft Lhota", "PL"), k("pl-lhota", "Lhota", "PL")), "pl-lhota=pl-woiwodschaft-lhota|");
  assert.equal(of(k("ua-львівська", "Львівська область", "UA"), k("ua-lvov", "Lvovská oblast", "UA", ["Львівська"])), "ua-lvov=ua-львівська|");
  // two countries, two regions, a whole country
  assert.equal(of(k("pl-lhota", "Lhota", "PL"), k("sk-lhota", "Lhota", "SK")), "|");
  assert.equal(of(k("pl-lhota", "Lhota", "PL"), k("pl-podlachien", "Podlachien", "PL"), k("pl", "Polsko", "PL")), "|");
  // its country not known, or a name of two regions strom ships
  assert.equal(of(k("podkarpackie", "Podkarpackie"), k("pl-podkarpackie", "Podkarpackie", "PL")), "|pl-podkarpackie?podkarpackie podkarpackie?pl-podkarpackie");
  assert.equal(of(k("pl-polske-slezsko", "Polské Slezsko", "PL"), k("pl-lower-silesia", "Dolní Slezsko", "PL")), "|pl-lower-silesia?pl-polske-slezsko pl-polske-slezsko?pl-lower-silesia");
  // two strom tells apart, a third with the names of both
  assert.match(of(k("pl-lower-silesia", "Dolní Slezsko", "PL"), k("pl-malopolskie", "Malopolsko", "PL"), k("pl-lhota", "Lhota", "PL", ["Kleinpolen", "Niederschlesien"])), /^\|/u);
});

test("three forms of one region, each with its list and task: one list with every source, one task, on whichever key — a second start adds nothing", opts, async () => {
  const w = new World();
  try {
    await towns(w, ["Podkarpackie", "Podkarpatské", "Karpatenvorland"]);
    const map = { kind: "cadastre" as const, what: "Katastrální mapy", url: "https://mapy.example.org/kat", by: "agent" as const };
    lists(w, {
      L0001: [list("pl-podkarpackie", "Podkarpackie", { sources: [src("s1", { ...map, opened: "2026-11-02" })] })],
      L0002: [list("pl-podkarpatske", "Podkarpatské", { done: "2026-11-05", sources: [src("s1", { ...map, url: "http://www.mapy.example.org/kat/", opened: "2026-11-05" }), src("s2", { ...map, what: "Katastrální mapy, jen přehled" }), src("s3", { kind: "pictures", none: true, what: "nic volného" })] })],
      L0003: [list("pl-karpatenvorland", "Karpatenvorland", { done: "2026-11-04", sources: [src("s1", { kind: "pictures", what: "Pohlednice", by: "hand", origin: "user", off: { at: "2026-11-04", by: "user" } }), src("s2", { kind: "pictures", none: true, what: "archiv neodpověděl" })], gaps: [{ id: "e1", origin: "research", at: "2026-11-04", place: "L0003", why: "starší než mapy", seen: "2026-11-04" }] })],
    });
    seeded(w, [{ key: "pl-podkarpackie" }, { key: "pl-podkarpatske", state: "done" }, { key: "pl-karpatenvorland" }]);
    await on(w);
    const all = regionLists(open(w));
    assert.deepEqual(all.map((l) => [l.key, l.done, l.was?.toSorted(), l.names?.toSorted()]), [["pl-podkarpackie", "2026-11-05", ["pl-karpatenvorland", "pl-podkarpatske"], ["Karpatenvorland", "Podkarpatské"]]]);
    // the same source once, opened the last day of both; one said otherwise, two kinds of nothing: both
    assert.deepEqual(all[0]!.sources.map((s) => s.what).toSorted(), ["Katastrální mapy", "Katastrální mapy, jen přehled", "Pohlednice", "archiv neodpověděl", "nic volného"].toSorted());
    assert.equal(new Set(all[0]!.sources.map((s) => s.id)).size, 5);
    assert.equal(all[0]!.sources.find((s) => s.what === "Katastrální mapy")!.opened, "2026-11-05");
    // the person's word with its origin
    const cards = all[0]!.sources.find((s) => s.what === "Pohlednice")!;
    assert.deepEqual([cards.origin, cards.off?.by], ["user", "user"]);
    assert.deepEqual(all[0]!.gaps?.map((g) => [g.place, g.seen]), [["L0003", "2026-11-04"]]);
    // made for one of them: made; nothing is looked for again
    assert.deepEqual(tasks(w), ["pl-karpatenvorland dropped", "pl-podkarpackie dropped", "pl-podkarpatske done"]);
    const once = records(w);
    raise(w);
    raise(w);
    assert.equal(records(w), once);
    // no list is left behind under the old keys, and nothing to join is shown
    assert.equal(open(w).list<House>("house").flatMap((h) => h.regions ?? []).length, 1);
    assert.equal((await w.ok(["house", "sources", "--json"], AGENT)).json.apart, undefined);
  } finally {
    w.cleanup();
  }
});

test("joined into a region strom ships (its key stays): what the research says of its sources goes to them, what it was made over holds, no task to renew it", opts, async () => {
  const w = new World();
  try {
    await towns(w, ["Malopolsko", "Małopolskie"]);
    const shipped = shippedSources("pl-malopolskie").map((x) => x.item);
    const site = shipped.find((x) => /^https?:/u.test(x.where ?? ""));
    lists(w, {
      L0001: [list("pl-malopolsko", "Malopolsko", { done: "2026-11-05", sources: [src("s1", { kind: "pictures", what: "Pohlednice", url: "https://lhota.example.org/", opened: "2026-11-05" }), ...(site ? [src("s2", { kind: site.kind!, what: "x", url: site.where!, opened: "2026-11-05" })] : [])] })],
    });
    seeded(w, [{ key: "pl-malopolsko", state: "done" }, { key: "pl-malopolskie" }]);
    await on(w);
    const [l, more] = regionLists(open(w));
    assert.equal(more, undefined);
    assert.deepEqual([l!.key, l!.done, l!.was], ["pl-malopolskie", "2026-11-05", ["pl-malopolsko"]]);
    assert.deepEqual(l!.base?.toSorted(), shipped.map(printOf).toSorted());
    if (site) assert.equal(l!.sources.find((s) => s.of === site.id)?.opened, "2026-11-05");
    assert.deepEqual(tasks(w), ["pl-malopolskie dropped", "pl-malopolsko done"]);
    const once = records(w);
    raise(w);
    assert.equal(records(w), once);
  } finally {
    w.cleanup();
  }
});

test("tasks of one region under two keys: the one at work stays, a hand-over too; else what the person asked for; what a part was to renew goes with it", opts, async () => {
  const w = new World();
  try {
    await towns(w, ["Podkarpackie", "Karpatenvorland"]);
    seeded(w, [{ key: "pl-podkarpackie" }, { key: "pl-karpatenvorland", state: "doing" }]);
    await on(w);
    assert.deepEqual(tasks(w), ["pl-karpatenvorland doing", "pl-podkarpackie dropped"]);
    assert.match(regionTasks(w).find((t) => t.state === "dropped")!.result ?? "", /^Totéž území jako /u);
    raise(w);
    assert.equal(regionTasks(w).length, 2, "none is made again");
  } finally {
    w.cleanup();
  }
  const v = new World();
  try {
    await towns(v, ["Podkarpackie", "Karpatenvorland"]);
    const gap = (id: string, place: string) => ({ id, origin: "research" as const, at: "2026-11-04", place, why: `chybí ${place}` });
    lists(v, {
      L0001: [list("pl-podkarpackie", "Podkarpackie", { done: "2026-11-04", gaps: [gap("e1", "L0001")] })],
      L0002: [list("pl-karpatenvorland", "Karpatenvorland", { done: "2026-11-04", gaps: [gap("e1", "L0002")] })],
    });
    seeded(v, [{ key: "pl-podkarpackie", refresh: { gaps: ["e1"] } }, { key: "pl-karpatenvorland", refresh: { gaps: ["e1"] }, asked: "2026-11-06" } as never]);
    raise(v); // the houses are off: joined all the same
    const left = regionTasks(v).filter((t) => t.state === "open");
    assert.equal(left.length, 1);
    assert.equal(left[0]!.origin, "house-region:pl-karpatenvorland");
    const l = regionLists(open(v))[0]!;
    assert.deepEqual(l.gaps!.map((g) => g.place).toSorted(), ["L0001", "L0002"]);
    assert.deepEqual(left[0]!.refresh!.gaps!.toSorted(), l.gaps!.map((g) => g.id).toSorted());
  } finally {
    v.cleanup();
  }
});

test("what is not surely one region stays apart, shown with the command that joins it; a list no municipality lies in is shown too", opts, async () => {
  const w = new World();
  try {
    await towns(w, ["Dolní Slezsko", "Podlachien"]);
    lists(w, {
      L0001: [list("pl-polske-slezsko", "Polské Slezsko", { done: "2026-11-05", sources: [src("s1", { kind: "pictures", what: "Pohlednice", by: "hand" })] }), list("pl-lower-silesia", "Dolní Slezsko", { id: "g2", done: "2026-11-05" })],
      L0002: [list("pl-lhotecko", "Lhotecko", { done: "2026-11-05" }), list("pl-podlachien", "Podlachien", { id: "g2", done: "2026-11-05" })],
    });
    await on(w);
    assert.equal(regionLists(open(w)).length, 4);
    const shown = await w.ok(["house", "sources", "--json"], AGENT);
    const apart = Object.fromEntries((shown.json.apart as { key: string; used: boolean; join: string[]; sources: number }[]).map((a) => [a.key, a]));
    assert.deepEqual(apart["pl-polske-slezsko"]!.join, ["pl-polske-slezsko --same-as pl-lower-silesia"]);
    assert.deepEqual([apart["pl-lhotecko"]!.used, apart["pl-lhotecko"]!.join], [false, []]);
    assert.equal(apart["pl-podlachien"], undefined, "in use, one of its own");
    const text = (await w.ok(["house", "sources"], AGENT)).out;
    assert.match(text, /pl-polske-slezsko Polské Slezsko: its list made 2026-11-05, 1 own source — no municipality .*strom house sources region pl-polske-slezsko --same-as pl-lower-silesia/u);
    assert.match(text, /pl-lhotecko Lhotecko: .*--same-as <key>/u);
    // the command as shown joins them
    await w.ok(["house", "sources", "region", ...apart["pl-polske-slezsko"]!.join[0]!.split(" ")], AGENT);
    const l = regionLists(open(w)).find((x) => x.key === "pl-lower-silesia")!;
    assert.deepEqual([l.was, l.sources.map((s) => s.what)], [["pl-polske-slezsko"], ["Pohlednice"]]);
  } finally {
    w.cleanup();
  }
});
